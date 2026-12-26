// One manually reviewed operation. No automatic submission retries or public checkout changes.
import { isDeepStrictEqual } from 'node:util'
import { createCipheriv, createHmac, randomBytes } from 'node:crypto'
import { open, rename } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { setTimeout as pause } from 'node:timers/promises'
import { createPublicClient, http, parseAbi } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { base } from 'viem/chains'
import { validateDiscoveryExtension, validateDiscoveryExtensionSpec } from '@x402/extensions/bazaar'
import { x402Client } from '@x402/core/client'
import { encodePaymentSignatureHeader, decodePaymentRequiredHeader, decodePaymentResponseHeader } from '@x402/core/http'
import { ExactEvmScheme } from '@x402/evm/exact/client'
import { demandDigest } from '../lib/x402/demand6/digest.ts'
import { receiptMatchesAuthorization } from '../lib/api-v1/base-proof.ts'
import { MAHA_PAYEE } from '../lib/x402/merchant-identity.ts'
import { usdcNetwork } from '../lib/x402/networks.ts'

export const CAP = 557697n
export const REF = 'refs/heads/codex/workflow-standard-pilot-20261226'
export const APPROVAL = 'PUBLISHER_FUNDED_STANDARD_THREE_ONCE_MAX_557697'
const SCOPE = 'maha-standard-three/2026-12-26'
const ORIGIN = 'https://www.mahastrategies.com'
const CDP = 'https://api.cdp.coinbase.com/platform/v2/x402'
const WALLET = '0x7b7ff44288fade4a1829aba2584dfceb952146f2'
const NETWORK = 'eip155:8453'
const usdc = usdcNetwork(NETWORK)
const frozen = [
  ["workflow-market-purchase-policy","/api/v1/intel/workflows/market-purchase-policy","155950","sha256:aa588aa1739244ac14f170873d90c681868c8b60e21abb0d3bffe524e99af606","sha256:ace829c0744653f9d8878349b28d49289e507f7b6e7fb18b2261c865e33a268f"],
  ["workflow-policy-change-handoff","/api/v1/context/workflows/policy-change-handoff","185750","sha256:3d51a814142d5233ec2aeb47e2f5f5b173d10a06e7c056d713d477d2f35e2ea0","sha256:488462b04b40c8c989f99b1d229ff450317086a8e3ce2a174e8f4a1db26a4ac7"],
  ["workflow-artifact-provenance-handoff-v1","/api/v1/verify/workflows/artifact-provenance-handoff-v1","215997","sha256:a2a10d297dba511cd04e6a526e8a0fe80204439b132f7026da24289cb498244a","sha256:1788f2df60e1f7389f1adaac5c75d1e4d1964683c844c4295fbd4fd68984958b"],
]
export const TARGETS = Object.freeze(frozen.map(([id,path,amount,planHash,inputHash]) =>
  Object.freeze({id,path,amount,planHash,inputHash})))
if (TARGETS.length!==3 || new Set(TARGETS.map(e=>e.id)).size!==3
  || new Set(TARGETS.map(e=>e.path)).size!==3 || TARGETS.reduce((n,e)=>n+BigInt(e.amount),0n)!==CAP) throw Error('incorrect_batch_or_cap')
const fail = (code) => { throw Error(code) }
const post = (body) => ({method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
const merchantTransport = (url, init={}) => {
  if(new URL(url).origin !== ORIGIN) fail('unexpected_merchant_origin')
  return fetch(url, {...init,redirect:'error',signal:AbortSignal.timeout(20000),
    headers:{...Object.fromEntries(new Headers(init.headers)), 'user-agent':'maha-operator-standard-pilot/1','x-maha-discovery-source':'maha_canary'}})
}
async function read(url, init, requester=fetch) {
  const response=await requester(url, {...init,redirect:'error',signal:AbortSignal.timeout(16000),cache:'no-store'})
  if (!response.ok) fail('public_read_failed_'+response.status)
  const reader=response.body?.getReader()
  if(!reader) fail('public_body_missing')
  let count=0; const chunks=[]
  try { for(;;){const x=await reader.read();if(x.done)break;count+=x.value.length;if(count>8388608)fail('public_body_limit');chunks.push(x.value)}
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))
  } finally { await reader.cancel().catch(()=>{}) }
}
function sameTerms(a,e) {
  return a?.scheme==='exact' && a.network===NETWORK && a.amount===e.amount
    && a.asset?.toLowerCase()===usdc.asset.toLowerCase() && a.payTo?.toLowerCase()===MAHA_PAYEE
}
export function listingMatches(row,e) {
  return row?.resource===ORIGIN+e.path && row.extensions?.bazaar?.info?.input?.method==='POST'
    && row.accepts?.some(a=>sameTerms(a,e))
}
export async function snapshot() {
  const seen=new Map();let total
  for(let offset=0;offset<2000;offset+=100){
    const u=new URL(CDP+'/discovery/merchant');u.search=new URLSearchParams({payTo:MAHA_PAYEE,limit:'100',offset:String(offset)})
    const p=await read(u)
    if(p.partialResults===true||p.payTo?.toLowerCase()!==MAHA_PAYEE||p.pagination?.offset!==offset||!Number.isSafeInteger(p.pagination?.total)
      ||p.pagination.total<1||p.pagination.total>2000||total!==undefined&&total!==p.pagination.total
      ||!Array.isArray(p.resources)||p.resources.length!==Math.min(100,p.pagination.total-offset)) fail('incomplete_merchant_snapshot')
    total=p.pagination.total
    for(const row of p.resources){if(typeof row.resource!=='string'||new URL(row.resource).origin!==ORIGIN||seen.has(row.resource))fail('invalid_merchant_resource');seen.set(row.resource,row)}
    if(seen.size===total) return seen
  }
  fail('incomplete_merchant_snapshot')
}
export function exactFromSurfaces(e, merchantRow, searchRows) {
  if(!Array.isArray(searchRows)) fail('invalid_bazaar_search')
  const exact=searchRows.filter(row=>row.resource===ORIGIN+e.path)
  if(merchantRow)exact.push(merchantRow)
  if(exact.some(row=>!listingMatches(row,e)))fail('existing_listing_terms_conflict_no_payment')
  return exact.length>0
}
export async function findExact(e, merchantIndex) {
  // Separate public query variants can have different cache ages. Both are
  // checked against the same strict URL, method, chain, asset, amount and payee.
  const rows=await Promise.all([
    {urlSubstring:ORIGIN+e.path,payTo:MAHA_PAYEE,network:NETWORK,limit:'10'},
    {urlSubstring:e.path,network:NETWORK,limit:'10'},
    {urlSubstring:e.path.split('/').at(-1),limit:'10'},
  ].map(async params=>{
    const s=await read(CDP+'/discovery/search?'+new URLSearchParams(params))
    if(s.partialResults===true||!Array.isArray(s.resources)||s.resources.length>=10)fail('invalid_bazaar_search')
    return s.resources
  }))
  return exactFromSurfaces(e,merchantIndex?.get(ORIGIN+e.path),rows.flat())
}
export function budget() {
  const seen=new Set(); let authorized=0n
  return { get authorized(){return authorized}, reserve(e) {
    if(!TARGETS.includes(e)||seen.has(e.id)||authorized+BigInt(e.amount)>CAP)fail('duplicate_or_unapproved_authorization')
    seen.add(e.id);authorized+=BigInt(e.amount)
  }}
}
export function requirePassingDelivery(data) {
  if(data?.overallStatus!=='REQUIREMENTS_SATISFIED')fail('paid_nonpassing_workflow_do_not_repay')
}
export function contract(e) {
  return {id:e.id,path:e.path,amount:e.amount,recoverySeconds:86400,
    validateInput(input) {
      if(input?.planHash!==e.planHash||demandDigest(input)!==e.inputHash||input.nonpersonalMetadata!==true)fail('unpinned_input')
      return input
    },
    validateOutput(data) {
      const {resultHash,receiptDigest,...payload}=data
      if(data.version!=='maha-task-workflow/1'||data.workflowId!==e.id||data.planHash!==e.planHash||data.inputHash!==e.inputHash
        ||data.componentPayments!==0||data.liveModelCalls!==0||demandDigest(payload)!==resultHash
        ||demandDigest({version:data.version,workflowId:e.id,inputHash:e.inputHash,planHash:e.planHash,resultHash})!==receiptDigest)
        fail('workflow_receipt_binding_mismatch')
      return data
    }}
}
function checkPolicy(row) {
  const c=row?.checkout
  if(c?.default!=='x402-v2-exact-evm'||c.standardRandomNonceSupported!==true||c.requiresInputBoundAuthorization!==false||
    c.automaticRepayment!==false)fail('standard_checkout_not_offered')
}
export function validateChallenge(e, c) {
  const a=c?.accepts?.[0], b=c?.extensions?.bazaar
  if(!TARGETS.includes(e)||c?.x402Version!==2||c.resource?.url!==ORIGIN+e.path||c.accepts?.length!==1||
    !sameTerms(a,e)||a.maxTimeoutSeconds!==60||!isDeepStrictEqual(a.extra,{name:'USD Coin',version:'2'})||
    b?.info?.input?.method!=='POST'||!validateDiscoveryExtensionSpec(b).valid||!validateDiscoveryExtension(b).valid)
    fail('workflow_quote_or_discovery_changed')
  const recovery=c.extensions?.['maha-input-bound-recovery']?.info
  if(recovery?.standardRandomNonceSupported!==true||recovery.automaticRepayment!==false||recovery.retentionSeconds!==86400||
    !/^[0-9]{10}\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}$/.test(recovery.ticket))fail('invalid_recovery_ticket')
  const w=c.extensions?.['maha-task-workflow-contract']?.info
  const contractUrl=ORIGIN+'/api/v1/discovery/describe?productId='+e.id
  // A compact quote may omit its plan pin. The independent describe and
  // preflight checks below still enforce the pinned plan and input.
  if(w?.workflowId!==e.id||w.contractUrl!==contractUrl||(w.planHash!==undefined&&w.planHash!==e.planHash))fail('workflow_contract_pin_changed')
}

export async function challenge(e,input) {
  contract(e).validateInput(input)
  const r=await merchantTransport(ORIGIN+e.path,post(input))
  const encoded=r.headers.get('payment-required')
  if(r.status!==402||r.headers.has('payment-response')||!encoded||encoded.length>8192||
    !r.headers.get('cache-control')?.includes('no-store'))fail('missing_or_unsafe_challenge')
  checkPolicy(await r.json())
  const q=decodePaymentRequiredHeader(encoded)
  validateChallenge(e,q)
  return q
}
export async function readTarget(e){
  const live=await read(ORIGIN+'/api/v1/discovery/describe?id='+e.id,{},merchantTransport)
  checkPolicy(live)
  if(live.id!==e.id||live.path!==e.path||live.amount!==e.amount||live.method!=='POST'||live.planHash!==e.planHash||live.paymentEnabled!==true)
    fail('live_contract_changed')
  const input=contract(e).validateInput(live.examples?.input)
  const prepared=await read(ORIGIN+'/api/v1/discovery/preflight',post({productId:e.id,input}),merchantTransport)
  checkPolicy(prepared)
  if(!prepared.standardRequest||prepared.status!=='authorizer_required'||prepared.readyToSign!==false||prepared.productId!==e.id
    ||prepared.inputHash!==e.inputHash||prepared.priceAtomicUSDC!==e.amount||prepared.recovery?.retentionSeconds!==86400
    ||prepared.recovery?.automaticRepayment!==false)fail('live_preflight_changed')
  contract(e).validateInput(prepared.normalizedInput)
  await challenge(e,input)
  const v=await read(CDP+'/validate',post({resource:ORIGIN+e.path,method:'POST'}))
  if(v.valid!==true||v.simulation?.outcome!=='accepted')fail('coinbase_validation_refused')
  return input
}
export async function sequence(targets, isListed, buy, confirmListing, event=async()=>{}) {
  for(const target of targets){
    if(await isListed(target)){ await event(target,'already_listed_no_payment'); continue }
    const delivery=await buy(target)
    requirePassingDelivery(delivery)
    if(!await confirmListing(target))fail('settled_listing_unconfirmed_do_not_repay')
    await event(target,'listed_verified')
  }
}
export function guard(e=process.env){
  if(e.GITHUB_ACTIONS!=='true'||e.GITHUB_EVENT_NAME!=='workflow_dispatch'||!/^\d+$/.test(e.GITHUB_RUN_ID)||e.GITHUB_WORKFLOW_REF!=='Maha-Strategies/maha-corp-web/.github/workflows/evidence-matrix-paid-refresh.yml@'+REF||e.GITHUB_REPOSITORY!=='Maha-Strategies/maha-corp-web'||e.GITHUB_REF!==REF||e.GITHUB_RUN_ATTEMPT!=='1'
    ||e.STANDARD_PILOT_CONFIRMATION!==APPROVAL||!e.STANDARD_PILOT_EVIDENCE||dirname(e.STANDARD_PILOT_EVIDENCE)!==e.RUNNER_TEMP)
    fail('protected_exact_branch_and_confirmation_required')
}
async function saveJson(path,value){
  const tmp=path+'.part-'+randomBytes(12).toString('hex')
  const f=await open(tmp,'wx',0o600)
  try{await f.writeFile(JSON.stringify(value,null,2)+'\n');await f.sync()}finally{await f.close()}
  await rename(tmp,path)
  const d=await open(dirname(path),'r');try{await d.sync()}finally{await d.close()}
}

export async function standardPacket(e,input,q,account) {
  contract(e).validateInput(input)
  validateChallenge(e,q)
  const payer=account.address.toLowerCase()
  const issued=Number(q.extensions['maha-input-bound-recovery'].info.ticket.slice(0,10))
  const now=Math.floor(Date.now()/1000)
  if(issued>now+5||issued<now-30)fail('quote_out_of_date')
  // Only the stock EIP-3009 scheme may sign, once, within the approved USD Coin terms.
  let signed=false
  const client=new x402Client().register(NETWORK,new ExactEvmScheme({
    address:account.address, async signTypedData(t){
      const d=t.domain, m=t.message
      if(signed||t.primaryType!=='TransferWithAuthorization'||d.name!=='USD Coin'||d.version!=='2'||
        d.chainId!==8453||d.verifyingContract.toLowerCase()!==usdc.asset.toLowerCase()||
        m.from.toLowerCase()!==payer||m.to.toLowerCase()!==MAHA_PAYEE||m.value!==BigInt(e.amount)||
        m.validAfter!==0n||m.validBefore<BigInt(now+50)||m.validBefore>BigInt(now+61)||
        !/^0x[0-9a-f]{64}$/.test(m.nonce))fail('unexpected_signature_request')
      signed=true
      return account.signTypedData(t)
    }
  }))
  const payment=await client.createPaymentPayload(q)
  const a=payment.payload.authorization
  if(!signed||payment.x402Version!==2||!isDeepStrictEqual(payment.accepted,q.accepts[0])||
    !isDeepStrictEqual(payment.resource,q.resource)||!isDeepStrictEqual(payment.extensions,q.extensions)||
    a.from.toLowerCase()!==payer||a.to.toLowerCase()!==MAHA_PAYEE||a.value!==e.amount||
    a.validAfter!=='0'||!/^0x[0-9a-f]{64}$/.test(a.nonce))fail('signed_packet_changed')
  const header=encodePaymentSignatureHeader(payment)
  if(!header||header.length>16384)fail('signature_header_limit')
  return {url:ORIGIN+e.path,input,header,nonce:a.nonce,validBefore:a.validBefore}
}

export async function checkResponse(e,r,payer) {
  if(r.status!==200||r.headers.get('x-maha-payment-replayed')!=='false'||r.headers.has('payment-required'))
    fail('unexpected_payment_status_do_not_repay')
  const encoded=r.headers.get('payment-response')
  if(!encoded||encoded.length>4096)fail('receipt_missing_do_not_repay')
  const receipt=decodePaymentResponseHeader(encoded)
  if(receipt.success!==true||receipt.network!==NETWORK||receipt.payer?.toLowerCase()!==payer||
     !/^0x[0-9a-f]{64}$/.test(receipt.transaction)||
     (receipt.amount!==undefined&&receipt.amount!==e.amount))fail('payment_receipt_mismatch_do_not_repay')
  const body=await r.json()
  if(body.success!==true||receipt.transaction!==body.proof?.settlement_id)fail('proof_mismatch_do_not_repay')
  return {transaction:receipt.transaction,data:contract(e).validateOutput(body.data)}
}

export async function submitOnce(e,account,store,used,prepared) {
  const input=prepared??await readTarget(e)
  const q=await challenge(e,input)
  const packet=await standardPacket(e,input,q,account)
  if(await used(packet.nonce))fail('nonce_already_used_do_not_repay')
  await store(packet)
  if(Number(packet.validBefore)-Math.floor(Date.now()/1000)<20)fail('expired_before_submission')
  const request=post(packet.input)
  request.headers['payment-signature']=packet.header
  const res=await merchantTransport(packet.url,request)
  return {...await checkResponse(e,res,account.address.toLowerCase()),nonce:packet.nonce}
}

async function run(mode){
  if(!['--plan','--pay'].includes(mode)||process.argv.length!==3)fail('explicit_mode_required')
  if(mode==='--pay')guard()
  if(mode==='--plan'&&process.env.X402_BUYER_PRIVATE_KEY)fail('no_key_allowed_in_plan')
  let index=await snapshot()
  if(mode==='--plan'){const listed=[];for(const e of TARGETS){
    if(await findExact(e,index)){listed.push(e.id);continue}
    await readTarget(e);console.log(JSON.stringify({id:e.id,status:'unsigned_valid',amount:e.amount}))
  }console.log(JSON.stringify({cap:String(CAP),listed,maximumPaymentAtomic:String(TARGETS.reduce((n,e)=>listed.includes(e.id)?n:n+BigInt(e.amount),0n))}));return}
  const k=process.env.X402_BUYER_PRIVATE_KEY?.trim(),rpc=process.env.BASE_RPC_URL?.trim()
  if(!k||!/^0x[a-f0-9]{64}$/i.test(k)||!rpc||new URL(rpc).protocol!=='https:')fail('protected_signer_or_rpc_missing')
  const account=privateKeyToAccount(k),payer=account.address.toLowerCase()
  if(payer!==WALLET)fail('unexpected_payer')
  const client=createPublicClient({chain:base,transport:http(rpc,{retryCount:0,timeout:13000})})
  const abi=parseAbi(['function balanceOf(address) view returns (uint256)','function authorizationState(address,bytes32) view returns(bool)'])
  if(await client.getChainId()!==8453)fail('wrong_payment_chain')
  const balance=await client.readContract({address:usdc.asset,abi,functionName:'balanceOf',args:[account.address]})
  if(balance<CAP)fail('insufficient_balance')
  const out=process.env.STANDARD_PILOT_EVIDENCE, cap=budget(), packets=[]
  const key=createHmac('sha256',k).update(SCOPE+':encrypted-capsule-v1').digest()
  const log={scope:SCOPE,classification:'publisher-funded-operator-activity',customerRevenue:false,automaticRepayment:false,
    state:'in_progress',approvedAtomic:String(CAP),authorizedAtomic:'0',confirmedAtomic:'0',steps:[]}
  const save=()=>saveJson(out,log)
  await save()
  try{
    const prepared=new Map()
    await sequence(TARGETS,async e=>{
      if(await findExact(e,await snapshot()))return true
      prepared.set(e,await readTarget(e))
      // A listing may have appeared during validation. Only reserve when still missing.
      return findExact(e,await snapshot())
    },async e=>{
      cap.reserve(e)
      const step={id:e.id,amount:e.amount,state:'authorization_reserved'};log.steps.push(step);log.authorizedAtomic=String(cap.authorized);await save()
      let result
      try {
        result=await submitOnce(e,account,async packet=>{
          const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from(SCOPE))
          const ct=Buffer.concat([cipher.update(JSON.stringify(packet)),cipher.final()])
          packets.push({id:e.id,iv:iv.toString('hex'),ciphertext:ct.toString('base64'),tag:cipher.getAuthTag().toString('hex')})
          await saveJson(out+'.encrypted.json',{scope:SCOPE,packets})
          step.state='capsule_saved_submission_about_to_start';await save()
        },nonce=>client.readContract({address:usdc.asset,abi,functionName:'authorizationState',args:[account.address,nonce]}),prepared.get(e))
      }catch(error){
        step.state=packets.some(p=>p.id===e.id)?'unresolved_do_not_repay':'stopped_before_submission'
        await save()
        throw error
      }
      const {nonce}=result
      step.transaction=result.transaction;step.state='provider_reported_awaiting_chain';await save()
      const rc=await client.waitForTransactionReceipt({hash:result.transaction,timeout:45000,pollingInterval:2500})
      if(!receiptMatchesAuthorization(rc,{transaction:result.transaction,payer,payee:MAHA_PAYEE,amount:e.amount,nonce}))fail('receipt_not_bound_do_not_repay')
      log.confirmedAtomic=String(BigInt(log.confirmedAtomic)+BigInt(e.amount))
      step.overallStatus=result.data.overallStatus
      step.state='settled_delivery_confirmed_awaiting_listing';await save();console.log(JSON.stringify(step))
      return result.data
    },async e=>{
      for(let n=0;n<21;n++){
        // Only read-only checks repeat; never resubmit a signed request.
        index=await snapshot()
        if(await findExact(e,index))return true
        if(n<20)await pause(30000)
      }
      return false
    },async(e,state)=>{
      let step=log.steps.find(x=>x.id===e.id)
      if(!step){step={id:e.id,amount:'0'};log.steps.push(step)}
      step.state=state;await save();console.log(JSON.stringify(step))
    })
    index=await snapshot()
    for(const e of TARGETS)if(!await findExact(e,index))fail('final_snapshot_incomplete_do_not_repay')
    log.state='all_3_exact_listings_verified';await save();console.log(JSON.stringify({state:log.state,confirmedAtomic:log.confirmedAtomic}))
  }catch(err){log.state='stopped_no_repayment';await save();throw err}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)run(process.argv[2]).catch(e=>{
  console.error(/^[a-z0-9_]+(?::[0-9]+)?$/i.test(e?.message||'')?e.message:'workflow_indexing_stopped_no_repayment');process.exitCode=1
})
