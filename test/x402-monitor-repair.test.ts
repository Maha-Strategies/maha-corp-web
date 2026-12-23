import assert from 'node:assert/strict'
import { test } from 'node:test'
import { monitoredWorkflows } from '../lib/x402/monitor-workflows.ts'
import { checkBriefDiscoveryContract } from '../lib/x402/brief-discovery-monitor.ts'
import { BUYER_BRIEF_RESOURCE as url, BUYER_BRIEF_AMOUNT, BUYER_BRIEF_ID, briefHash } from '../lib/x402/buyer-brief-contract.ts'
import { DECLARED_PAYMENT_NETWORKS, USDC_NETWORKS } from '../lib/x402/networks.ts'
import { MAHA_PAYEE } from '../lib/x402/discovery-payment-recipe.ts'
import { assessOfferInactivity } from '../lib/x402/bazaar-inactivity.ts'

test('monitor projection pins all verified workflow ids, paths, methods and prices', async () => {
  assert.equal(monitoredWorkflows.length, 155)
  const {createHash} = await import('node:crypto')
  // Release projection verified against the private full registry; check exact contents in public CI.
  assert.equal(createHash('sha256').update(JSON.stringify(monitoredWorkflows)).digest('hex'), '2d0ecfa0bcd6bcf890edb59a5aec4830a537a659fb9f223236e490fce609856c')
})

test('past the review window does not mean removed', () => {
  const report = assessOfferInactivity({offerId: 'demo', resource: url, coveredByCanary: false},
    {resource: url, quality: {lastCalledAt:'2026-11-01T00:00:00Z'}}, Date.parse('2026-12-23T00:00:00Z'))
  assert.equal(report.reason, 'listed_past_review_window')
  assert.equal(report.daysRemaining, 0)
})

test('brief monitor uses current unsigned order and checks every offered asset', async () => {
  const version = '3.0.0', terms = 'test', termsHash = briefHash(terms)
  const accepts = DECLARED_PAYMENT_NETWORKS.map(network => ({network, scheme:'exact', amount: BUYER_BRIEF_AMOUNT,
    payTo: MAHA_PAYEE, asset: String(USDC_NETWORKS[network].asset)}))
  const request: typeof fetch = async (target, init) => {
    assert.equal(target, url)
    if (!init?.body) return Response.json({purchaseEnabled:true, artifactReady:true, terms, termsHash,
      bundle:{version,sha256:briefHash('file')},offer:{id:BUYER_BRIEF_ID,amount:BUYER_BRIEF_AMOUNT,discovery:{input:{version,termsHash}}}})
    const headers = new Headers(init.headers)
    assert.equal(headers.get('x-maha-input-hash'), briefHash(String(init.body)))
    assert.equal(headers.has('payment-signature'), false)
    const challenge = {x402Version:2, resource:{url}, accepts}
    return new Response(null, {status:402,headers:{'payment-required':Buffer.from(JSON.stringify(challenge)).toString('base64')}})
  }
  const result = await checkBriefDiscoveryContract(url,request)
  assert.equal(result.paidCalls,0)
  assert.ok(!JSON.stringify(result).includes('recoverySecret'))
  accepts[2].asset = accepts[0].asset
  await assert.rejects(checkBriefDiscoveryContract(url,request), /quote mismatch/)
  await assert.rejects(checkBriefDiscoveryContract(url+'?bad',request), /destination/)
})
