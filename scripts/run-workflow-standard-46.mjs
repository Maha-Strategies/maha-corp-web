// One manual Batch 2 dispatch. The eight previous workflows are never payable.
import { isDeepStrictEqual } from 'node:util'
import { createCipheriv, createHmac, randomBytes } from 'node:crypto'
import { open, readFile, rename } from 'node:fs/promises'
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

import { TARGETS, SETTLED, GROUPS, CAP, THROUGH_BATCH2, REPO, FILE, REF, SCOPE, WALLET, selectGroup } from './workflow-standard-46-targets.mjs'
import { history, checkDispatch, validateContinuation } from './workflow-standard-46-history.mjs'

const ORIGIN = 'https://www.mahastrategies.com'
const CDP = 'https://api.cdp.coinbase.com/platform/v2/x402'
const NETWORK = 'eip155:8453'
const usdc = usdcNetwork(NETWORK)
const fail = (code) => { throw Error(code) }
const post = (body) => ({method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
const merchantTransport = (url, init={}) => {
  if(new URL(url).origin !== ORIGIN) fail('unexpected_merchant_origin')
  return fetch(url, {...init,redirect:'error',signal:AbortSignal.timeout(20000),
    headers:{...Object.fromEntries(new Headers(init.headers)), 'user-agent':'maha-operator-standard-46/1','x-maha-discovery-source':'maha_canary'}})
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
  // The sixth settlement was visible under the short merchant-scoped query
  // while exact-slug discovery lagged. Never use a substring as proof.
  const slug=e.path.split('/').at(-1)
  const rows=await Promise.all([
    {urlSubstring:ORIGIN+e.path,payTo:MAHA_PAYEE,network:NETWORK,limit:'10'},
    {urlSubstring:e.path,network:NETWORK,limit:'10'},
    {urlSubstring:slug,limit:'10'},
    {urlSubstring:slug.split('-').slice(0,2).join('-'),payTo:MAHA_PAYEE,network:NETWORK,limit:'10'},
  ].map(async params=>{
    const s=await read(CDP+'/discovery/search?'+new URLSearchParams(params))
    if(s.partialResults===true||!Array.isArray(s.resources)||s.resources.length>=10||s.pagination?.total>s.resources.length||s.resources.some(x=>typeof x.resource!=='string'))fail('invalid_bazaar_search')
    return s.resources
  }))
  return exactFromSurfaces(e,merchantIndex?.get(ORIGIN+e.path),rows.flat())
}

export function budget(group) {
  if(!GROUPS.includes(group))fail('unapproved_group')
  const seen=new Set();let authorized=0n
  return {get authorized(){return authorized},reserve(e,history) {
    if(!group.rows.includes(e)||seen.has(e.id)||history.paid.has(e.id)
      ||authorized+BigInt(e.amount)>group.cap || history.spent+BigInt(e.amount)>CAP
      ||history.spent+BigInt(e.amount)>THROUGH_BATCH2
      ||history.available<BigInt(e.amount))fail('duplicate_or_unapproved_authorization')
    seen.add(e.id)
    authorized+=BigInt(e.amount)
  }}
}
export function requirePassingDelivery(data) {
  if(data?.overallStatus!=='REQUIREMENTS_SATISFIED')fail('paid_nonpassing_workflow_do_not_repay')
}
export function contract(e) {
  return {id:e.id,path:e.path,amount:e.amount,recoverySeconds:86400,
    validateInput(input) {
      if(input?.planHash!==e.planHash||demandDigest(input)!==e.inputHash||input.nonpersonalMetadata!==true||input.dataClass!=='synthetic')fail('unpinned_input')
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
  if(v.valid!==true||v.simulation?.outcome!=='accepted'||v.statusCode!==402 ||v.paymentRequirements?.resource?.url!==ORIGIN+e.path
    ||v.paymentRequirements.accepts?.length!==1 || !sameTerms(v.paymentRequirements.accepts[0],e)
    ||v.paymentRequirements.extensions?.['maha-task-workflow-contract']?.info?.workflowId!==e.id)fail('coinbase_validation_refused')
  return input
}


// Only listing observations may be repeated; an ambiguous receipt never issues another request.
export async function waitListing(e, probe=async t=>findExact(t,await snapshot()), delay=pause){
  const stop=Date.now()+30*60*1000
  for(let i=0;i<31&&Date.now()<stop;i++){
    if(await probe(e))return true
    if(i<30)await delay(60000)
  }
  return false
}

export async function requirePrior(group, ledger, isListed){
  if(group!==GROUPS[0])fail('unapproved_group')
  validateContinuation(ledger)
  for(const e of SETTLED){
    if(!await isListed(e))fail('prior_listing_missing_do_not_repay')
  }
}
export async function sequence(group,{state,listed,prepare,purchase,confirm,event,after,eligible}) {
  const cap=budget(group)
  for(const [i,e] of group.rows.entries()){
    const first=await state()
    if(await listed(e)){await event(e,'already_listed_no_payment');continue}
    if(first.paid.has(e.id)||!eligible.has(e.id)){
      await event(e,first.paid.has(e.id)?'previously_paid_no_payment':'excluded_by_preflight_no_payment')
      if(!await confirm(e))fail('prior_payment_not_listed_do_not_repay')
      await event(e,'prior_listing_verified_no_payment')
      continue
    }
    const prepared=await prepare(e)
    // Every completed or skipped row needs a verified exact listing. Check
    // the immediately preceding listing again before any new authorization.
    if(cap.authorized===0n&&!await listed(SETTLED.at(-1)))fail('prior_listing_missing_do_not_repay')
    if(i>0&&!await listed(group.rows[i-1]))fail('previous_listing_missing_do_not_pay_next')
    if(await listed(e)){await event(e,'already_listed_no_payment');continue}
    const last=await state()
    if(last.paid.has(e.id)){
      await event(e,'previously_paid_no_payment')
      if(!await confirm(e))fail('prior_payment_not_listed_do_not_repay')
      await event(e,'prior_listing_verified_no_payment')
      continue
    }
    cap.reserve(e,last)
    await event(e,'authorization_reserved',cap.authorized)
    const result=await purchase(e,prepared,last)
    if(!await confirm(e))fail('settled_listing_unconfirmed_do_not_repay')
    await event(e,'listed_verified')
    requirePassingDelivery(result.data)
    await after(e,result,last)
  }
  return cap.authorized
}
export function guard(group,e=process.env){
  if(!GROUPS.includes(group)||e.GITHUB_ACTIONS!=='true'||e.GITHUB_EVENT_NAME!=='workflow_dispatch'
    ||!/^\d+$/.test(e.GITHUB_RUN_ID)||!/^[0-9a-f]{40}$/.test(e.GITHUB_SHA)
    ||e.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/'+FILE+'@'+REF||e.GITHUB_REPOSITORY!==REPO||e.GITHUB_REF!==REF
    ||e.GITHUB_RUN_ATTEMPT!=='1'||e.MAHA_BATCH_APPROVAL!==group.approval||!e.RUNNER_TEMP
    ||e.MAHA_PLAN_FILE!==e.RUNNER_TEMP+'/batch2-plan.json'
    ||e.MAHA_BATCH_EVIDENCE!==e.RUNNER_TEMP+'/standard-46.json') fail('protected_exact_branch_and_confirmation_required')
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


// Retain negative decisions across steps. A disappearing listing must never
// turn an excluded product back into a payable one after the human review.
export function eligibleFromPlan(plan,ctx) {
  if(plan?.sha!==ctx.GITHUB_SHA||plan?.run!==ctx.GITHUB_RUN_ID||plan?.approval!==GROUPS[0].approval
    ||!Array.isArray(plan.rows)||plan.rows.length!==TARGETS.length)fail('invalid_unsigned_plan')
  const allowed=new Set()
  for(const [i,e] of TARGETS.entries()){
    const row=plan.rows[i]
    if(row?.id!==e.id||row.amount!==e.amount
      ||!['unsigned_valid','already_listed_no_payment','previously_paid_no_payment'].includes(row.status))
      fail('invalid_unsigned_plan')
    if(row.status==='unsigned_valid')allowed.add(e.id)
  }
  return allowed
}

async function run(mode){
  if(!['--plan','--pay','--check-order'].includes(mode)||process.argv.length!==3)fail('explicit_mode_required')
  const group=selectGroup(process.env.MAHA_BATCH_APPROVAL)
  if(mode!=='--pay'&&process.env.X402_BUYER_PRIVATE_KEY)fail('no_key_allowed_in_plan')
  if(mode==='--check-order')return checkDispatch(group)
  const refresh=history()
  if(mode==='--plan'){
    const prior=await refresh(),index=await snapshot()
    await requirePrior(group,prior,e=>findExact(e,index))
    const rows=[]
    let maximum=0n
    for(const e of group.rows){
      let status
      if(await findExact(e,index))status='already_listed_no_payment'
      else if(prior.paid.has(e.id))status='previously_paid_no_payment'
      else {await readTarget(e);status='unsigned_valid';maximum+=BigInt(e.amount)}
      rows.push({id:e.id,amount:e.amount,status})
      console.log(JSON.stringify(rows.at(-1)))
    }
    if(process.env.GITHUB_ACTIONS==='true'){
      const {RUNNER_TEMP,MAHA_PLAN_FILE,GITHUB_SHA,GITHUB_RUN_ID}=process.env
      if(!RUNNER_TEMP||MAHA_PLAN_FILE!==RUNNER_TEMP+'/batch2-plan.json')fail('invalid_plan_file')
      await saveJson(MAHA_PLAN_FILE,{sha:GITHUB_SHA,run:GITHUB_RUN_ID,approval:group.approval,rows})
    }
    console.log(JSON.stringify({batch:group.number,cap:String(group.cap),maximumPaymentAtomic:String(maximum),through:prior.through}))
    return
  }
  guard(group)
  if(process.env.GH_TOKEN||process.env.GITHUB_TOKEN) fail('no_repository_token_in_signer')
  const eligible=eligibleFromPlan(JSON.parse(await readFile(process.env.MAHA_PLAN_FILE,'utf8')),process.env)

  const k=process.env.X402_BUYER_PRIVATE_KEY?.trim(),rpc=process.env.BASE_RPC_URL?.trim()
  if(!k||!/^0x[a-f0-9]{64}$/i.test(k)||!rpc||new URL(rpc).protocol!=='https:')fail('protected_signer_or_rpc_missing')
  const account=privateKeyToAccount(k),payer=account.address.toLowerCase()
  if(payer!==WALLET)fail('unexpected_payer')
  const client=createPublicClient({chain:base,transport:http(rpc,{retryCount:0,timeout:13000})})
  const abi=parseAbi(['function balanceOf(address) view returns (uint256)','function authorizationState(address,bytes32) view returns(bool)'])
  if(await client.getChainId()!==8453)fail('wrong_payment_chain')
  const out=process.env.MAHA_BATCH_EVIDENCE, packets=[]
  const scope=SCOPE+'/group-'+group.number+'/run-'+process.env.GITHUB_RUN_ID
  const key=createHmac('sha256',k).update(scope+':encrypted-capsule-v1').digest()
  const log={scope,batch:group.number,approval:group.approval,classification:'publisher-funded-operator-activity',customerRevenue:false,
    automaticRepayment:false,state:'in_progress',approvedAtomic:String(group.cap),campaignCapAtomic:String(CAP),
    authorizedAtomic:'0',confirmedAtomic:'0',steps:[]}
  const save=()=>saveJson(out,log)
  const state=async()=>{
    const h=validateContinuation(await refresh())
    const balance=await client.readContract({address:usdc.asset,abi,functionName:'balanceOf',args:[account.address]})
    if(balance!==h.available)fail('wallet_and_payment_history_disagree')
    log.cumulativeSpentAtomic=String(h.spent)
    log.latestBlock=h.through
    return h
  }
  const event=async(e,stage,authorized)=>{
    let step=log.steps.find(x=>x.id===e.id)
    if(!step){step={id:e.id,amount:'0'};log.steps.push(step)}
    if(authorized!==undefined){
      step.amount=e.amount
      log.authorizedAtomic=String(authorized)
    }
    step.state=stage
    await save()
    console.log(JSON.stringify(step))
  }
  await save()
  try{
    const prior=await state()
    const index=await snapshot()
    await requirePrior(group,prior,e=>findExact(e,index))
    for(const e of group.rows)if(prior.paid.has(e.id)||await findExact(e,index))eligible.delete(e.id)
    log.cumulativeBeforeAtomic=String(prior.spent)
    await sequence(group,{
      state,event,eligible,listed:async e=>findExact(e,await snapshot()),prepare:readTarget,
      confirm:waitListing,
      purchase:async(e,input,previous)=>{
        const step=log.steps.at(-1)
        if(step.id!==e.id||step.state!=='authorization_reserved')fail('reservation_missing')
        let result
        try {
          result=await submitOnce(e,account,async packet=>{
            const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from(scope))
            const ct=Buffer.concat([cipher.update(JSON.stringify(packet)),cipher.final()])
            packets.push({id:e.id,iv:iv.toString('hex'),ciphertext:ct.toString('base64'),tag:cipher.getAuthTag().toString('hex')})
            await saveJson(out+'.encrypted.json',{scope:scope,packets})
            step.state='capsule_saved_submission_about_to_start';await save()
          },nonce=>client.readContract({address:usdc.asset,abi,functionName:'authorizationState',args:[account.address,nonce]}),input)
        }catch(error){
          step.state=packets.some(p=>p.id===e.id)?'unresolved_do_not_repay':'stopped_before_submission'
          await save()
          throw error
        }
        const {nonce}=result
        step.transaction=result.transaction;step.state='provider_reported_awaiting_chain';await save()
        const rc=await client.waitForTransactionReceipt({hash:result.transaction,timeout:45000,pollingInterval:2500,retryCount:0})
        if(!receiptMatchesAuthorization(rc,{transaction:result.transaction,payer,payee:MAHA_PAYEE,amount:e.amount,nonce}))fail('receipt_not_bound_do_not_repay')
        log.confirmedAtomic=String(BigInt(log.confirmedAtomic)+BigInt(e.amount))
        step.overallStatus=result.data.overallStatus
        step.state='settled_delivery_confirmed_awaiting_listing';await save();console.log(JSON.stringify(step))
        return result
      },
      after:async(e,result,previous)=>{
        const current=await state()
        if(current.paid.get(e.id)!==result.transaction||current.spent!==previous.spent+BigInt(e.amount))
          fail('post_settlement_history_disagrees_do_not_repay')
      }
    })
    const finalIndex=await snapshot()
    for(const e of group.rows)if(!await findExact(e,finalIndex))fail('final_snapshot_incomplete_do_not_repay')
    const final=await state()
    if(BigInt(log.authorizedAtomic)!==BigInt(log.confirmedAtomic)||BigInt(log.confirmedAtomic)>group.cap
      ||final.spent>CAP||final.spent>THROUGH_BATCH2)
      fail('batch_reconciliation_mismatch_do_not_repay')
    log.state='batch_verified';await save()
    console.log(JSON.stringify({state:log.state,batch:group.number,confirmedAtomic:log.confirmedAtomic,
      cumulativeSpentAtomic:log.cumulativeSpentAtomic,remainingWalletAtomic:String(final.available)}))
  }catch(err){log.state='stopped_no_repayment';await save();throw err}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)run(process.argv[2]).catch(e=>{
  console.error(/^[a-z0-9_]+(?::[0-9]+)?$/i.test(e?.message||'')?e.message:'workflow_indexing_stopped_no_repayment');process.exitCode=1
})
