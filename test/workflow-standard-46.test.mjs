import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CAP,TARGETS,GROUPS,APPROVALS,selectGroup,REF,FILE,REPO,amountOf,WALLET} from '../scripts/workflow-standard-46-targets.mjs'
import {CHECKPOINT,history,verifyOrder,verifyApproval,checkDispatch,publicRpc} from '../scripts/workflow-standard-46-history.mjs'
const approvalSample=[{"environments":[{"id":19514682783,"name":"production-x402-canary"}],"state":"approved","user":{"id":243726721}}]
test('no bypass, wrong account, wrong environment, absent review or superseded decision accepted',()=>{
  const row=approvalSample[0]
  verifyApproval(approvalSample)
  for(const bad of [null,[],[row,row],[{...row,state:'rejected'}],[{...row,user:{id:0}}],
      [{...row,environments:[{...row.environments[0],name:'preview'}]}],
      [{...row,environments:[{...row.environments[0],id:0}]}]]){
    assert.throws(()=>verifyApproval(bad),/human_approval_missing/)
  }
})
test('review is requested for this exact run only and only before the key step',async()=>{
  const f=globalThis.fetch
  try{
    for(const reviews of [approvalSample,[]]){
      const calls=[]
      globalThis.fetch=async (url,init)=>{
        calls.push(url)
        assert.equal(init.redirect,'error')
        assert(!init.headers['payment-signature'])
        return Response.json(calls.length===1?runsFor(first):reviews)
      }
      const test=checkDispatch(first,{...ctx,GH_TOKEN:'offline-test-only'})
      if(reviews.length)await test
      else await assert.rejects(test,/human_approval_missing/)
      assert.equal(calls.length,2)
      assert.equal(calls[1],'https://api.github.com/repos/'+REPO+'/actions/runs/'+ctx.GITHUB_RUN_ID+'/approvals')
    }
  }finally{globalThis.fetch=f}
})
import {budget,contract,listingMatches,exactFromSurfaces,sequence,requirePrior,requirePassingDelivery,guard,checkResponse,validateChallenge,snapshot,waitListing,readTarget} from '../scripts/run-workflow-standard-46.mjs'
const first=GROUPS[0], t=first.rows[0]
const ledger=(ids=[])=>({spent:0n,available:8286568n,paid:new Map(ids.map(id=>[id,'confirmed']))})
test('46 approved unique IDs partitioned once, with no substitutions or movable budget',()=>{
  assert.deepEqual(GROUPS.map(g=>g.rows.length),[8,8,8,8,7,7])
  assert.deepEqual(GROUPS.map(g=>g.cap),[1425536n,1451870n,1462121n,1380922n,1277187n,1286806n])
  assert.equal(amountOf(TARGETS),8284442n)
  assert.equal(CAP,8284442n)
  assert.deepEqual(GROUPS.flatMap(g=>g.rows),TARGETS)
  assert(!TARGETS.some(e=>e.id.includes('quote-history')))
  assert.throws(()=>selectGroup(''),/not_recognized/)
  assert.throws(()=>selectGroup(first.approval+' '),/not_recognized/)
  for(const g of GROUPS){
    assert.strictEqual(g,selectGroup(g.approval))
    const cap=budget(g)
    const item=g.rows[0]
    assert.throws(()=>cap.reserve({...item},ledger()))
    assert.throws(()=>cap.reserve(GROUPS[g.number%6].rows[0],ledger()))
    assert.throws(()=>cap.reserve(item,ledger([item.id])))
    assert.throws(()=>cap.reserve(item,{...ledger(),spent:CAP-1n}))
    assert.throws(()=>cap.reserve(item,{...ledger(),available:1n}))
    for(const e of g.rows)cap.reserve(e,ledger())
    assert.equal(cap.authorized,g.cap)
    assert.throws(()=>cap.reserve(item,ledger()))
    assert.throws(()=>contract(item).validateInput({planHash:item.planHash,nonpersonalMetadata:true,dataClass:'synthetic'}))
  }
})
function fake(change={}) {
  const calls=[], stages=[]
  return {
    calls,stages,
    callbacks:{state:async()=>ledger(),listed:async()=>false,prepare:async e=>({id:e.id}),
      purchase:async e=>{calls.push(e.id);return {data:{overallStatus:'REQUIREMENTS_SATISFIED'}}},
      confirm:async()=>true,event:async(e,s)=>{stages.push([e.id,s])},after:async()=>{},...change}
  }
}
test('no authorization until prior exact listing, including batch boundaries',async()=>{
  const approved=new Set()
  let waiting=null
  for(const group of GROUPS){
    const state=ledger()
    await requirePrior(group,state,e=>approved.has(e.id))
    const {callbacks}=fake({
      purchase:async e=>{
        assert.equal(waiting,null);assert(!approved.has(e.id));waiting=e
        return {data:{overallStatus:'REQUIREMENTS_SATISFIED'}}
      },
      confirm:async e=>{assert.equal(waiting,e);approved.add(e.id);waiting=null;return true}
    })
    assert.equal(await sequence(group,callbacks),group.cap)
  }
  assert.equal(approved.size,46)
  await assert.rejects(requirePrior(GROUPS[1],ledger(),e=>e!==t),/prior_listing_missing/)
})
test('already listed, paid, listed during preflight or newly settled each skip without signing',async()=>{
  let visits=0
  const {calls,callbacks}=fake({state:async()=>ledger([first.rows[1].id]),
    listed:async e=>e===t||e===first.rows[2]&&++visits===2})
  assert.equal(await sequence(first,callbacks),amountOf(first.rows.slice(3)))
  assert.deepEqual(calls,first.rows.slice(3).map(x=>x.id))
  const all=fake({listed:async()=>true})
  assert.equal(await sequence(first,all.callbacks),0n)
  assert.deepEqual(all.calls,[])
  let count=0
  const late=fake({state:async()=>ledger(++count>=2?[t.id]:[])})
  await sequence(first,late.callbacks)
  assert(!late.calls.includes(t.id))
})
test('stop on failed listing, paid hold, uncertain send, history error or previous unpaid gap; never retry',async()=>{
  for(const phase of ['unlisted','paid_unlisted','uncertain','hold','validation','history','after','offline']){
    const paid=[],checks=[]
    const {callbacks}=fake({
      state:async()=>{if(phase==='history')throw Error('history');return ledger(phase==='paid_unlisted'?[t.id]:[])},
      prepare:async()=>{if(phase==='validation')throw Error('changed price')},
      purchase:async e=>{
        paid.push(e.id)
        if(phase==='uncertain')throw Error('uncertain')
        return {data:{overallStatus:phase==='hold'?'INCONCLUSIVE':'REQUIREMENTS_SATISFIED'}}
      },
      confirm:async e=>{checks.push(e.id);if(phase==='offline')throw Error('read error');return !phase.endsWith('unlisted')},
      after:async()=>{if(phase==='after')throw Error('receipt mismatch')}
    })
    await assert.rejects(sequence(first,callbacks))
    assert.deepEqual(paid,['paid_unlisted','validation','history'].includes(phase)?[]:[t.id])
    assert(checks.length<=1)
    if(phase==='hold')assert.equal(checks.length,1)
  }
})
test('bounded directory observations never call the signer',async()=>{
  let n=0;const skip=async()=>{}
  assert(await waitListing(t,async()=>++n===16,skip))
  n=0;assert.equal(await waitListing(t,async()=>{n++;return false},skip),false)
  assert.equal(n,31)
})
test('listing must agree on exact URL, method, chain, asset, amount, and payee',()=>{
  const e=TARGETS[0],row={resource:'https://www.mahastrategies.com'+e.path,extensions:{bazaar:{info:{input:{method:'POST'}}}},accepts:[{
    amount:e.amount,scheme:'exact',network:'eip155:8453',asset:'0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',payTo:'0xec84c1cd6602bbe387bc8e6f0d3c062f2762de28'}]}
  assert.equal(listingMatches(row,e),true)
  assert.equal(exactFromSurfaces(e,undefined,[row]),true)
  assert.equal(exactFromSurfaces(e,row,[]),true)
  assert.equal(exactFromSurfaces(e,undefined,[{...row,resource:row.resource+'-other'}]),false)
  assert.throws(()=>exactFromSurfaces(e,undefined,[{...row,accepts:[{...row.accepts[0],amount:'1'}]}]),/existing_listing_terms_conflict/)
  assert.equal(listingMatches({...row,resource:row.resource+'-other'},e),false)
  assert.equal(listingMatches({...row,accepts:[{...row.accepts[0],amount:'1'}]},e),false)
  assert.equal(listingMatches({...row,extensions:{}},e),false)
})
test('a paid hold cannot be counted as a successful workflow or trigger another purchase',()=>{
  assert.doesNotThrow(()=>requirePassingDelivery({overallStatus:'REQUIREMENTS_SATISFIED'}))
  assert.throws(()=>requirePassingDelivery({overallStatus:'HELD'}),/paid_nonpassing_workflow_do_not_repay/)
  assert.throws(()=>requirePassingDelivery(null),/paid_nonpassing_workflow_do_not_repay/)
})

test('a partial, empty, duplicated or inconsistent merchant inventory never clears a purchase',async()=>{
  const row={resource:'https://www.mahastrategies.com'+TARGETS[0].path}
  const data={payTo:'0xec84c1cd6602bbe387bc8e6f0d3c062f2762de28',pagination:{offset:0,total:1},resources:[row]}
  const original=global.fetch
  try{
    for(const change of [{partialResults:true},{resources:[]},{pagination:{offset:0,total:0},resources:[]},
        {pagination:{offset:0,total:2},resources:[row,row]},{payTo:'other'},{pagination:{offset:20,total:1}}]){
      global.fetch=async()=>Response.json({...data,...change})
      await assert.rejects(snapshot(),/incomplete_merchant|invalid_merchant/)
    }
  }finally{global.fetch=original}
})

test('ambiguous HTTP status, missing receipt, wrong payer, chain, amount, replay or transaction fails closed',async()=>{
  const transaction='0x'+'b'.repeat(64),payer='0x'+'a'.repeat(40),e=TARGETS[0]
  const receipt={transaction,network:'eip155:8453',success:true,payer}
  const response=(d={},status=200,flag='false')=>Response.json({success:true,proof:{settlement_id:transaction}},{status,headers:{
    'payment-response':Buffer.from(JSON.stringify({...receipt,...d})).toString('base64'),'x-maha-payment-replayed':flag}})
  for(const delta of [{transaction:'0x'+'9'.repeat(64)},{transaction:'bad'},{network:'eip155:1'},{payer:'other'},{success:false},{amount:'1'}])
    await assert.rejects(checkResponse(e,response(delta),payer),/mismatch/)
  await assert.rejects(checkResponse(e,response({},502),payer),/unexpected_payment_status/)
  await assert.rejects(checkResponse(e,response({},200,'true'),payer),/unexpected_payment_status/)
  await assert.rejects(checkResponse(e,Response.json({},{headers:{'x-maha-payment-replayed':'false'}}),payer),/receipt_missing/)
})
test('changed standard payment terms refused before any signing',()=>{
  const e=TARGETS[0],terms={amount:e.amount,scheme:'exact',network:'eip155:8453',
    asset:'0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',payTo:'0xec84c1cd6602bbe387bc8e6f0d3c062f2762de28',
    extra:{name:'USD Coin',version:'2'},maxTimeoutSeconds:60}
  const q={x402Version:2,resource:{url:'https://www.mahastrategies.com'+e.path}}
  for(const diff of [{amount:'156000'},{scheme:'upto'},{payTo:terms.asset},{asset:terms.payTo},{network:'eip155:1'},{maxTimeoutSeconds:3600},{extra:{name:'USDC',version:'1'}}]){
    assert.throws(()=>validateChallenge(e,{...q,accepts:[{...terms,...diff}]}),/workflow_quote_or_discovery_changed/)
  }
  assert.throws(()=>validateChallenge(e,{...q,accepts:[terms,terms]}))
})

import { receiptMatchesAuthorization } from '../lib/api-v1/base-proof.ts'
import { encodeEventTopics,encodeAbiParameters,parseAbi } from 'viem'
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
test('Base receipt must bind the exact USDC transfer to the signed nonce, recipient and payer',()=>{
  const abi=parseAbi(['event Transfer(address indexed from,address indexed to,uint256 value)',
    'event AuthorizationUsed(address indexed authorizer,bytes32 indexed nonce)'])
  const payer='0x7b7ff44288fade4a1829aba2584dfceb952146f2',payee='0xec84c1cd6602bbe387bc8e6f0d3c062f2762de28'
  const address='0x833589fcd6edb6e08f4c7c32d4f71b54bda02913',nonce='0x'+'2'.repeat(64),transaction='0x'+'3'.repeat(64)
  const terms={transaction,payer,payee,amount:TARGETS[0].amount,nonce}
  const used={address,logIndex:1,topics:encodeEventTopics({abi,eventName:'AuthorizationUsed',args:[payer,nonce]}),data:'0x'}
  const transfer={address,logIndex:2,topics:encodeEventTopics({abi,eventName:'Transfer',args:[payer,payee]}),
    data:encodeAbiParameters([{type:'uint256'}],[BigInt(terms.amount)])}
  const receipt={transactionHash:transaction,status:'success',logs:[used,transfer]}
  assert(receiptMatchesAuthorization(receipt,terms))
  for(const delta of [{amount:'1'},{payee:payer},{payer:payee},{transaction:nonce},{nonce:transaction}])
    assert(!receiptMatchesAuthorization(receipt,{...terms,...delta}))
  for(const logs of [[transfer],[used],[transfer,used],[used,{...transfer,removed:true}],[used,transfer,used,transfer]])
    assert(!receiptMatchesAuthorization({...receipt,logs},terms))
})

const ctx={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:REPO,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:REF,
  GITHUB_WORKFLOW_REF:REPO+'/.github/workflows/'+FILE+'@'+REF,GITHUB_SHA:'f'.repeat(40),
  GITHUB_RUN_ID:'100',GITHUB_RUN_ATTEMPT:'1',RUNNER_TEMP:'/tmp/fake',MAHA_BATCH_APPROVAL:first.approval,
  MAHA_BATCH_EVIDENCE:'/tmp/fake/standard-46.json'}
const runsFor=g=>({
  total_count:g.number,workflow_runs:GROUPS.slice(0,g.number).map((obj,i)=>({
    event:'workflow_dispatch',head_branch:REF.slice(11),head_sha:ctx.GITHUB_SHA,run_attempt:1,run_number:i+10,id:i+100,
    display_title:obj.approval,status:obj===g?'in_progress':'completed',conclusion:obj===g?null:'success'
  })).reverse()
})
test('exact file, environment, run attempt, repository, branch, signer path and group confirmation required',()=>{
  for(const g of GROUPS){
    const c={...ctx,MAHA_BATCH_APPROVAL:g.approval}
    assert.doesNotThrow(()=>guard(g,c))
    for(const k of Object.keys(c))assert.throws(()=>guard(g,{...c,[k]:'wrong'}),/protected_exact_branch/)
    assert.throws(()=>guard(g,{...c,GITHUB_RUN_ATTEMPT:'2'}))
    assert.throws(()=>guard(g,{...c,MAHA_BATCH_APPROVAL:GROUPS[g.number%6].approval}))
  }
})
test('one manual run per group in order, pinned SHA; gaps, failed, cancelled or duplicate runs stop',()=>{
  for(const g of GROUPS){
    const c={...ctx,GITHUB_RUN_ID:String(99+g.number)}
    verifyOrder(g,runsFor(g),c)
    const invalid=runsFor(g);invalid.total_count++
    assert.throws(()=>verifyOrder(g,invalid,c))
    invalid.workflow_runs.push(invalid.workflow_runs[0])
    assert.throws(()=>verifyOrder(g,invalid,c))
    for(const change of [{event:'push'},{head_branch:'main'},{head_sha:'a'.repeat(40)},
      {run_attempt:2},{display_title:'renamed'},{status:'completed'},{id:500}]){
      const r=runsFor(g)
      Object.assign(r.workflow_runs[0],change)
      assert.throws(()=>verifyOrder(g,r,c))
    }
    if(g.number>1)for(const change of [{conclusion:'skipped'},{conclusion:'failure'},{conclusion:'cancelled'},
      {status:'queued'},{head_sha:'a'.repeat(40)},{run_number:600},{display_title:g.approval}]){
      const r=runsFor(g)
      Object.assign(r.workflow_runs[1],change)
      assert.throws(()=>verifyOrder(g,r,c))
    }
  }
})
test('manual gated workflow uses one key step, no dispatch or repository writes and frozen action revisions',()=>{
  const wf=parse(readFileSync(new URL('../.github/workflows/evidence-matrix-paid-refresh.yml',import.meta.url),'utf8'))
  assert.deepEqual(Object.keys(wf.on),['workflow_dispatch'])
  assert.deepEqual(wf.on.workflow_dispatch.inputs.confirmation.options,APPROVALS)
  assert.equal(wf['run-name'],'${{ inputs.confirmation }}')
  assert.deepEqual(wf.permissions,{contents:'read',actions:'read'})
  assert.equal(wf.concurrency.group,'production-x402-bazaar-canary')
  assert.equal(wf.concurrency['cancel-in-progress'],false)
  assert.deepEqual(Object.keys(wf.jobs),['standard-46'])
  const job=wf.jobs['standard-46']
  assert.equal(job.environment,'production-x402-canary')
  for(const r of [REF,...APPROVALS,'github.run_attempt == 1'])assert.ok(job.if.includes(r))
  const steps=job.steps
  assert.equal(steps.filter(s=>JSON.stringify(s).includes('secrets.')).length,1)
  const pay=steps.findIndex(s=>s.env?.X402_BUYER_PRIVATE_KEY)
  assert(pay>2&&steps[pay].run.endsWith('run-workflow-standard-46.mjs --pay'))
  assert(steps[pay-1].env.GH_TOKEN&&steps[pay-1].run.endsWith('--check-order'))
  assert(steps[pay-2].run.endsWith('--plan'))
  assert.equal(steps.filter(s=>s.run?.includes('--pay')).length,1)
  assert(steps.filter(s=>s.uses).every(s=>/@[a-f0-9]{40}$/.test(s.uses)))
  assert.equal(steps.at(-1).if,'always()')
  assert(!JSON.stringify(wf).match(/vercel|git push|gh workflow|--retry|rerun/i))
})

const hex=n=>'0x'+n.toString(16)
const word=n=>'0x'+n.toString(16).padStart(64,'0')
function historyFixture(){
  const rows=[]
  const d={now:1800000000,latest:CHECKPOINT.block+7000,delta:0n,skipControl:false,chain:'0x2105',badHash:false,rows}
  const rpc=async (method,[p])=>{
    if(method==='eth_chainId')return d.chain
    if(method==='eth_call')return word(CHECKPOINT.balance-d.delta)
    if(method==='eth_getBlockByNumber'){
      const n=p==='latest'?d.latest:Number(p)
      return {number:hex(n),timestamp:hex(d.now),hash:d.badHash?word(0):n===CHECKPOINT.block?CHECKPOINT.hash:word(n)}
    }
    assert.equal(method,'eth_getLogs')
    assert.equal(p.topics[1].slice(-40),WALLET.slice(2))
    assert(+p.toBlock- +p.fromBlock<45000)
    const fixture=(block,amount,tx,extra={})=>({address:p.address,topics:p.topics,blockNumber:hex(block),
      transactionHash:tx,blockHash:word(block),removed:false,data:word(amount),...extra})
    const list=d.rows.map((r,i)=>fixture(r.block??CHECKPOINT.block+1,BigInt(r.amount),word(i+4),r.extra))
    if(!d.skipControl)list.unshift(fixture(CHECKPOINT.pilotBlock,CHECKPOINT.pilotAmount,CHECKPOINT.pilotTx))
    return list.filter(l=>Number(l.blockNumber)>=+p.fromBlock&&Number(l.blockNumber)<=+p.toBlock)
  }
  return {d,scan:history(rpc,()=>1800000000000)}
}
test('continuing public history includes new payment and never reauthorizes that item',async()=>{
  const {d,scan}=historyFixture()
  assert.equal((await scan()).paid.size,0)
  d.latest+=50
  d.rows.push({amount:t.amount,block:d.latest})
  d.delta+=BigInt(t.amount)
  const prior=await scan()
  assert.equal(prior.spent,BigInt(t.amount))
  assert.equal(prior.paid.get(t.id),word(4))
  assert.throws(()=>budget(first).reserve(t,prior))
  assert.equal((await scan()).spent,prior.spent)
  d.badHash=true
  await assert.rejects(scan(),/reorg/)
})

test('no history errors are interpreted as no payment',async()=>{
  for(const change of [{skipControl:true},{delta:1n},{chain:'0x01'},{badHash:true},{now:1799999900},
    {latest:CHECKPOINT.block-1},{rows:[{amount:'1337'}]},
    {rows:[t,t],delta:2n*BigInt(t.amount)}, {rows:[{amount:t.amount,extra:{removed:true}}]},
    {rows:[{amount:t.amount,extra:{topics:[]}}]}, {rows:[{amount:t.amount,extra:{data:'0x10'}}]}]){
    const {d,scan}=historyFixture();Object.assign(d,change)
    await assert.rejects(scan(),Error,'history mutation accepted: '+Object.keys(change).join(','))
  }
  await assert.rejects(history(async()=>{throw Error('offline')})(),/offline/)
  await assert.rejects(publicRpc('eth_sendRawTransaction',[]),/read_only_method/)
})
test('a member cannot be signed on incomplete live preflight or changed terms',async()=>{
  const f=globalThis.fetch
  try {
    for(const body of [{},{checkout:{default:'x402-v2-exact-evm',standardRandomNonceSupported:true,
      requiresInputBoundAuthorization:false,automaticRepayment:false},id:t.id,path:t.path,amount:'1'}]){
      let calls=0
      globalThis.fetch=async(_url,init)=>{calls++;assert(!init.headers?.['payment-signature']);return Response.json(body)}
      await assert.rejects(readTarget(t),/not_offered|contract_changed/)
      assert.equal(calls,1)
    }
  }finally{globalThis.fetch=f}
})
