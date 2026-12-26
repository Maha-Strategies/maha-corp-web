// Receipt history for a single approved manifest. No private RPC key or signer here.
import { createHash } from 'node:crypto'
import { MAHA_PAYEE } from '../lib/x402/merchant-identity.ts'
import { usdcNetwork } from '../lib/x402/networks.ts'
import { WALLET, HISTORY_TARGETS as TARGETS, SETTLED, GROUPS, CAP, THROUGH_BATCH2, REPO, REF, FILE } from './workflow-standard-46-targets.mjs'

// Preflight reconciliation: 1,271 prior operator transfers through Base 74120650,
// then 29 bounded ranges through 75424894 (only the 3 pilot receipts). No matching
// amount for these 46 unique, frozen standard products. Re-audit on ANY change.
export const CHECKPOINT = Object.freeze({
  block:75424894, hash:'0xe4cc188e9e68988e0ffad90feb0f5ae4a47cf9d10f7a3df3c02a52374469630d', balance:8286568n,
  manifest:'a5fdf5de062326c243f3becf0b3356fddef79165dafb59d03f411f14a999d796',
  pilotBlock:75353399, pilotTx:'0x223d0ab04b90692e295d49beb9af1337f76adf51807f4b18576cfb5ea418b140', pilotAmount:215997n,
})
const requireTrue=(v,code)=>{ if(!v)throw Error(code) }
requireTrue(createHash('sha256').update(JSON.stringify(TARGETS)).digest('hex')===CHECKPOINT.manifest,'unreconciled_manifest')

// Match the eight verified [workflow ID, Base transaction] pairs in manifest
// order, including both the initial run and its separate two-item completion.
// Later matching transfers can only reduce the set eligible for this batch.
export function validateContinuation(h) {
  const previous=SETTLED.map(t=>[t.id,h.paid.get(t.id)])
  const digest=createHash('sha256').update(JSON.stringify(previous)).digest('hex')
  requireTrue(digest==='3d162e26b410071ddefa8484f70b7bfd62c7e169751746414292eee7a2804258',
    'previous_receipts_unconfirmed_do_not_repay')
  const batch=TARGETS.slice(0,16).filter(t=>h.paid.has(t.id))
  const sum=batch.reduce((n,t)=>n+BigInt(t.amount),0n)
  requireTrue(h.paid.size===batch.length&&h.spent===sum&&sum<=THROUGH_BATCH2&&h.available===CHECKPOINT.balance-sum,
    'unexpected_continuation_history_do_not_repay')
  return h
}
const lower=v=>typeof v==='string'?v.toLowerCase():''
const token=usdcNetwork('eip155:8453').asset.toLowerCase()
const addr=v=>'0x'+v.slice(2).padStart(64,'0')
const topics=['0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',addr(WALLET),addr(MAHA_PAYEE)]
const hex=n=>'0x'+n.toString(16)
const word=x=>/^0x[0-9a-f]{64}$/.test(x)
const number=v=>{
  requireTrue(/^0x(?:0|[1-9a-f][0-9a-f]*)$/.test(v)&&Number.isSafeInteger(Number(v)),'invalid_chain_value')
  return Number(v)
}
export async function publicRpc(method,params){
  if(!['eth_chainId','eth_getBlockByNumber','eth_getLogs','eth_call'].includes(method))throw Error('read_only_method_required')
  const r=await fetch('https://base-rpc.publicnode.com',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(18000),redirect:'error',cache:'no-store'})
  requireTrue(r.ok,'history_http_'+r.status)
  const data=await r.json()
  requireTrue(data.jsonrpc==='2.0'&&data.id===1&&!data.error&&data.result!=null,'history_incomplete')
  return data.result
}

// Start before a known positive control. Recheck the last block on incremental
// reads. Fail closed on omissions, reorgs, stale heads and out-of-band spending.
export function history(rpc=publicRpc, clock=Date.now) {
  let through=null, confirmed=new Map(), anchorChecked=false
  const at=b=>rpc('eth_getBlockByNumber',[hex(b),false])
  const balance=async tag=>{
    const value=await rpc('eth_call',[{to:token,data:'0x70a08231'+addr(WALLET).slice(2)},tag])
    requireTrue(word(value),'invalid_wallet_balance')
    return BigInt(value)
  }
  return async function refresh(){
    if(!anchorChecked){
      requireTrue(await rpc('eth_chainId',[])==='0x2105','history_wrong_network')
      const anchor=await at(CHECKPOINT.block)
      requireTrue(number(anchor.number)===CHECKPOINT.block&&anchor.hash===CHECKPOINT.hash,'history_anchor_changed')
      anchorChecked=true
    }
    if(through)requireTrue((await at(through.block)).hash===through.hash,'history_reorg')
    const head=await rpc('eth_getBlockByNumber',['latest',false])
    const end=number(head.number), blockTime=number(head.timestamp)
    const fresh=()=>{const age=clock()/1000-blockTime;requireTrue(age>=-15&&age<=90,'history_stale')}
    fresh()
    requireTrue(word(head.hash)&&end>=(through?.block??CHECKPOINT.block)
      &&end-CHECKPOINT.block<=45000*100,'history_out_of_bounds')
    let pilot=!!through
    const next=new Map(confirmed)
    for(let from=through?through.block+1:CHECKPOINT.pilotBlock;from<=end;from+=45000){
      const to=Math.min(from+44999,end)
      const logs=await rpc('eth_getLogs',[{address:token,topics,fromBlock:hex(from),toBlock:hex(to)}])
      requireTrue(Array.isArray(logs)&&logs.length<=TARGETS.length+1,'history_invalid_logs')
      for(const log of logs){
        const n=number(log.blockNumber)
        requireTrue(n>=from&&n<=to&&lower(log.address)===token&&log.removed===false
          &&word(log.blockHash)&&word(log.transactionHash)&&word(log.data)
          &&Array.isArray(log.topics)&&log.topics.length===3&&topics.every((v,i)=>v===lower(log.topics[i])),
          'history_bad_event')
        const amount=BigInt(log.data)
        if(n<=CHECKPOINT.block){
          requireTrue(!pilot&&n===CHECKPOINT.pilotBlock&&log.transactionHash===CHECKPOINT.pilotTx
            &&amount===CHECKPOINT.pilotAmount,'history_baseline_changed')
          pilot=true
          continue
        }
        const item=TARGETS.find(t=>BigInt(t.amount)===amount)
        requireTrue(item&&!next.has(item.id)&&![...next.values()].includes(log.transactionHash),
          'unknown_or_duplicate_transfer_do_not_repay')
        next.set(item.id,log.transactionHash)
      }
    }
    requireTrue(pilot,'history_positive_control_missing')
    const spent=TARGETS.reduce((sum,t)=>sum+(next.has(t.id)?BigInt(t.amount):0n),0n)
    const available=await balance(hex(end))
    requireTrue(spent<=CAP&&available===CHECKPOINT.balance-spent,'unexplained_wallet_change_do_not_repay')
    requireTrue((await at(end)).hash===head.hash,'history_reorg')
    fresh()
    through={block:end,hash:head.hash}
    confirmed=next
    return {through:end,paid:new Map(next),spent,available}
  }
}

// Only the two reconciled historical records are accepted. The original job
// stopped during a listing wait and was NOT rerun. Both histories are checked
// here, and their eight transfer pins and listings are required separately.
export const PREVIOUS=Object.freeze([
  Object.freeze({id:51926790775,branch:'codex/workflow-standard-46-20261226',sha:'152c9435e9497c9ce4eeb6552b9e9cec4afd2830',
    title:'Standard 46 - 1 of 6 - 1.425536 USDC max - once',conclusion:'failure'}),
  Object.freeze({id:51938399558,branch:'codex/workflow-standard-b1-final-two-20261226',sha:'29200b5263ebed054d879546305c0c038b7b8924',
    title:'Batch 1 final two - 0.319947 USDC max - once',conclusion:'success'}),
])
export function verifyPrevious(expected,runs) {
  const r=runs?.workflow_runs?.[0]
  requireTrue(PREVIOUS.includes(expected)&&runs?.total_count===1&&Array.isArray(runs.workflow_runs)
    &&runs.workflow_runs.length===1&&r?.id===expected.id&&r.event==='workflow_dispatch'
    &&r.head_branch===expected.branch&&r.head_sha===expected.sha&&r.display_title===expected.title
    &&r.run_attempt===1&&r.status==='completed'&&r.conclusion===expected.conclusion,
    'unreconciled_previous_run')
}

export function verifyOrder(batch,runs,ctx) {
  requireTrue(batch===GROUPS[0]&&runs?.total_count===1&&Array.isArray(runs.workflow_runs)
    &&runs.workflow_runs.length===1,'unexpected_dispatch_count')
  const r=runs.workflow_runs[0]
  requireTrue(r?.event==='workflow_dispatch'&&r.head_branch===REF.slice(11)&&r.head_sha===ctx.GITHUB_SHA
    &&r.run_attempt===1&&r.display_title===batch.approval&&Number.isSafeInteger(r.run_number)
    &&String(r.id)===ctx.GITHUB_RUN_ID&&r.status==='in_progress'&&r.conclusion===null,'unexpected_dispatch_identity')
}
// Account and environment IDs, not credentials. A different reviewer, a
// bypass, or an approval recorded on a different run does not count.
export function verifyApproval(reviews) {
  const row=reviews?.[0], env=row?.environments?.[0]
  requireTrue(Array.isArray(reviews)&&reviews.length===1&&row?.state==='approved'
    &&row.user?.id===243726721&&row.environments?.length===1
    &&env?.name==='production-x402-canary'&&env.id===19514682783,'required_human_approval_missing')
}
export async function checkDispatch(batch,ctx=process.env) {
  requireTrue(ctx.GH_TOKEN&&ctx.GITHUB_REPOSITORY===REPO&&ctx.GITHUB_REF===REF&&ctx.GITHUB_RUN_ATTEMPT==='1'
    &&/^\d+$/.test(ctx.GITHUB_RUN_ID)&&/^[0-9a-f]{40}$/.test(ctx.GITHUB_SHA),'unapproved_dispatch')
  const get=async path=>{
    const r=await fetch('https://api.github.com/repos/'+REPO+'/actions/'+path,
      {redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{authorization:'Bearer '+ctx.GH_TOKEN,accept:'application/vnd.github+json'}})
    requireTrue(r.ok,'dispatch_lookup_failed')
    return r.json()
  }
  const runs=branch=>get('workflows/'+FILE+'/runs?'+new URLSearchParams({branch,event:'workflow_dispatch',per_page:'10'}))
  for(const expected of PREVIOUS) verifyPrevious(expected,await runs(expected.branch))
  verifyOrder(batch,await runs(REF.slice(11)),ctx)
  verifyApproval(await get('runs/'+ctx.GITHUB_RUN_ID+'/approvals'))
}
