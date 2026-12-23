import { randomBytes } from 'node:crypto'
import { BUYER_BRIEF_ID, BUYER_BRIEF_AMOUNT, BUYER_BRIEF_RESOURCE, briefHash } from './buyer-brief-contract.ts'
import { decodeChallenge } from './client.ts'
import { USDC_NETWORKS, DECLARED_PAYMENT_NETWORKS } from './networks.ts'
import { MAHA_PAYEE } from './discovery-payment-recipe.ts'

// The deployed brief is v3, not the older v2 implementation in the main checkout.
// Build an unsigned order from the public contract. Never persist the recovery secret.
export async function checkBriefDiscoveryContract(subject: string, request: typeof fetch = fetch) {
  if (subject !== BUYER_BRIEF_RESOURCE) throw Error('Invalid brief destination')
  const options = { redirect: 'error', credentials: 'omit', cache: 'no-store' } as const
  const response = await request(subject, { ...options, signal: AbortSignal.timeout(20000) })
  if (response.status !== 200) throw Error('Brief unavailable')
  const meta = await response.json()
  const sample = meta.offer?.discovery?.input
  if (meta.purchaseEnabled !== true || meta.artifactReady !== true || meta.offer?.id !== BUYER_BRIEF_ID
    || meta.offer.amount !== BUYER_BRIEF_AMOUNT || meta.bundle?.version !== '3.0.0'
    || sample?.version !== meta.bundle.version || !/^sha256:[a-f0-9]{64}$/.test(meta.bundle.sha256)
    || typeof meta.terms !== 'string' || briefHash(meta.terms) !== meta.termsHash || sample.termsHash !== meta.termsHash)
    throw Error('Brief contract mismatch')
  const clientRequestId = 'monitor_' + randomBytes(12).toString('hex')
  const body = JSON.stringify({ clientRequestId, version: meta.bundle.version, bundleHash: meta.bundle.sha256,
    termsHash: meta.termsHash, recoverySecret: randomBytes(32).toString('hex') })
  const quote = await request(subject, { ...options, signal: AbortSignal.timeout(20000), method: 'POST', body,
    headers: { 'content-type': 'application/json', 'x-maha-idempotency-key': clientRequestId, 'x-maha-input-hash': briefHash(body) } })
  if (quote.status !== 402) throw Error('Brief quote status ' + quote.status)
  const challenge = decodeChallenge(quote.headers.get('payment-required'))
  const term = challenge.accepts.find(t => t.network === 'eip155:8453')
  if (!term || challenge.resource.url !== subject || challenge.accepts.length !== DECLARED_PAYMENT_NETWORKS.length
    || !DECLARED_PAYMENT_NETWORKS.every(network => challenge.accepts.some(t =>
      t.network === network && t.scheme === 'exact' && t.amount === BUYER_BRIEF_AMOUNT
      && t.payTo.toLowerCase() === MAHA_PAYEE && t.asset.toLowerCase() === USDC_NETWORKS[network].asset.toLowerCase())))
    throw Error('Brief quote mismatch')
  return { classification: 'book_contract_only' as const, bookId: BUYER_BRIEF_ID, version: meta.bundle.version,
    amount: term.amount, network: term.network, quoteStatus: 402, listingChecked: false, paidDeliveryChecked: false, paidCalls: 0 }
}
