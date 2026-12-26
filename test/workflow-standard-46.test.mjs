import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CAP,TARGETS,SETTLED,HISTORY_TARGETS,BATCH1_CAP,BATCH2_CAP,THROUGH_BATCH2,GROUPS,APPROVALS,selectGroup,REF,FILE,REPO,amountOf,WALLET} from '../scripts/workflow-standard-46-targets.mjs'
import {CHECKPOINT,PREVIOUS,verifyPrevious,history,verifyOrder,verifyApproval,checkDispatch,publicRpc,validateContinuation} from '../scripts/workflow-standard-46-history.mjs'
const savedRuns=[
  {
    "total_count": 1,
    "workflow_runs": [
      {
        "conclusion": "failure",
        "display_title": "Standard 46 - 1 of 6 - 1.425536 USDC max - once",
        "event": "workflow_dispatch",
        "head_branch": "codex/workflow-standard-46-20261226",
        "head_sha": "152c9435e9497c9ce4eeb6552b9e9cec4afd2830",
        "id": 51926790775,
        "run_attempt": 1,
        "status": "completed"
      }
    ]
  },
  {
    "total_count": 1,
    "workflow_runs": [
      {
        "conclusion": "success",
        "display_title": "Batch 1 final two - 0.319947 USDC max - once",
        "event": "workflow_dispatch",
        "head_branch": "codex/workflow-standard-b1-final-two-20261226",
        "head_sha": "29200b5263ebed054d879546305c0c038b7b8924",
        "id": 51938399558,
        "run_attempt": 1,
        "status": "completed"
      }
    ]
  }
]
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
        return Response.json([...savedRuns,runsFor(first),reviews][calls.length-1])
      }
      const test=checkDispatch(first,{...ctx,GH_TOKEN:'offline-test-only'})
      if(reviews.length)await test
      else await assert.rejects(test,/human_approval_missing/)
      assert.equal(calls.length,4)
      for(const [i,branch] of [...PREVIOUS.map(x=>x.branch),REF.slice(11)].entries())assert.equal(new URL(calls[i]).searchParams.get('branch'),branch)
      assert.equal(calls[3],'https://api.github.com/repos/'+REPO+'/actions/runs/'+ctx.GITHUB_RUN_ID+'/approvals')
    }
  }finally{globalThis.fetch=f}
})
import {budget,contract,listingMatches,findExact,eligibleFromPlan,exactFromSurfaces,sequence,requirePrior,requirePassingDelivery,guard,checkResponse,validateChallenge,snapshot,waitListing,readTarget} from '../scripts/run-workflow-standard-46.mjs'
const first=GROUPS[0], t=first.rows[0]
const ledger=(ids=[])=>({spent:1425536n,available:6861032n,paid:new Map(ids.map(id=>[id,'confirmed']))})
test('46-item history, only eight Batch 2 IDs in order, no substitutions or movable budget',()=>{
  assert.equal(HISTORY_TARGETS.length,46)
  assert.equal(amountOf(HISTORY_TARGETS),8284442n)
  assert.deepEqual(GROUPS.map(g=>g.rows.length),[8])
  assert.deepEqual(GROUPS.map(g=>g.cap),[1451870n])
  assert.equal(first.number,2)
  assert.equal(BATCH2_CAP,1451870n)
  assert.equal(THROUGH_BATCH2,2877406n)
  assert.equal(amountOf(SETTLED),BATCH1_CAP)
  assert.equal(amountOf(TARGETS)+amountOf(SETTLED),THROUGH_BATCH2)
  assert.equal(BATCH1_CAP,1425536n)
  assert.deepEqual(TARGETS.map(e=>[e.id,e.amount]),[
  [
    "workflow-public-amendment-decision-handoff-v1",
    "174960"
  ],
  [
    "workflow-committee-ledger-filing-handoff-v1",
    "194960"
  ],
  [
    "workflow-study-note-handoff-v1",
    "185997"
  ],
  [
    "workflow-neural-quality-record-review-v1",
    "194992"
  ],
  [
    "workflow-neural-synthetic-fixture-review-v1",
    "154992"
  ],
  [
    "workflow-neural-evaluation-handoff",
    "205985"
  ],
  [
    "workflow-neural-score-replay-review-v1",
    "174992"
  ],
  [
    "workflow-neural-command-event-review-v1",
    "164992"
  ]
])
  assert.throws(()=>selectGroup('Standard 46 - 1 of 6 - 1.425536 USDC max - once'))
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
    for(const other of HISTORY_TARGETS.filter(e=>!TARGETS.includes(e)))assert.throws(()=>cap.reserve(other,ledger()))
    assert.throws(()=>cap.reserve(item,{...ledger(),spent:THROUGH_BATCH2-BigInt(item.amount)+1n}))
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
    callbacks:{state:async()=>ledger(),eligible:new Set(TARGETS.map(e=>e.id)),
      listed:async e=>SETTLED.includes(e)||stages.some(([id,s])=>id===e.id&&['listed_verified','prior_listing_verified_no_payment','already_listed_no_payment'].includes(s)),prepare:async e=>({id:e.id}),
      purchase:async e=>{calls.push(e.id);return {data:{overallStatus:'REQUIREMENTS_SATISFIED'}}},
      confirm:async()=>true,event:async(e,s)=>{stages.push([e.id,s])},after:async()=>{},...change}
  }
}
// Public transaction pins from #51926790775 and #51938399558.
const previousTx=[
  "0x0c1b48458c7b7cd0dab413d3abaa7646c13b39eccb9d10951c3927fc51f9e55f",
  "0xc9f21445454a2f3908397778be91abd8c58ebcf2f01ce5d17b2b3f7d5cff868d",
  "0xc78dbe10ae95d18e04d1e8fa65de2209fd370379b33a921f8faf6c9b8dedd41e",
  "0xe7b41c9eee8199fd5413aeb63701fa796f6c59b58140395600b247acd912d08e",
  "0x08b2720fcabc8089333453078b15fe2bde510bf0d73e70db81033b1f108f6b05",
  "0x2929799aeac49727af2a42c84e9d8f62e855e8514c697fedf4a956ad60aa76f9",
  "0xa1b9636f2f8c8038445ec55be5ec3b2668fce2673c03694071745d324fa56b77",
  "0x929cedd2f5bdc521b6c17e5a2259c55c38138f22496f0b0b53771ae04ccb1618"
]
const previous=()=>({paid:new Map(SETTLED.map((e,i)=>[e.id,previousTx[i]])),spent:1425536n,available:6861032n})
test('all 256 combinations of Batch 2 receipts require exactly the eight pinned Batch 1 transfers',()=>{
  for(let mask=0;mask<256;mask++){
    const h=previous()
    for(const [i,row] of TARGETS.entries())if(mask&(1<<i)){
      h.paid.set(row.id,word(100+i))
      h.spent+=BigInt(row.amount)
      h.available-=BigInt(row.amount)
    }
    assert.strictEqual(validateContinuation(h),h)
  }
  for(const edit of [h=>h.paid.delete(SETTLED[0].id),h=>h.paid.set(SETTLED[4].id,previousTx[1]),
    h=>h.paid.set(HISTORY_TARGETS[16].id,word(1)),h=>h.available++,h=>h.spent++]){
    const h=previous();edit(h)
    assert.throws(()=>validateContinuation(h),/do_not_repay/)
  }
})
test('require all eight earlier listings and serialize purchase, listing and post-settlement verification',async()=>{
  const approved=new Set()
  let waiting=null
  for(const group of GROUPS){
    const state=previous()
    const seen=[]
    await requirePrior(group,state,e=>{seen.push(e);return true})
    assert.deepEqual(seen,SETTLED)
    const {callbacks}=fake({
      purchase:async e=>{
        assert.equal(waiting,null);assert(!approved.has(e.id));waiting=e
        return {data:{overallStatus:'REQUIREMENTS_SATISFIED'}}
      },
      confirm:async e=>{assert.equal(waiting,e);approved.add(e.id);waiting=null;return true}
    })
    assert.equal(await sequence(group,callbacks),group.cap)
  }
  assert.equal(approved.size,8)
  for(const row of SETTLED)await assert.rejects(requirePrior(first,previous(),e=>e!==row),/prior_listing_missing/)
})
test('all paid and listed subsets skip before signing; no payment may precede the last listing',async()=>{
  for(let mask=0;mask<256;mask++)for(const mode of ['paid','listed','mixed']){
    const subset=TARGETS.filter((_,i)=>mask&(1<<i))
    const paid=new Set(subset.filter((_,i)=>mode==='paid'||mode==='mixed'&&i%2))
    const visible=new Set(subset.filter((_,i)=>mode==='listed'||mode==='mixed'&&!(i%2)))
    const expected=TARGETS.filter(e=>!paid.has(e)&&!visible.has(e))
    const signed=[]
    const f=fake({
      state:async()=>ledger([...paid].map(e=>e.id)),
      listed:async e=>SETTLED.includes(e)||visible.has(e),
      prepare:async e=>{assert(!paid.has(e)&&!visible.has(e))},
      purchase:async e=>{
        assert(!paid.has(e)&&!visible.has(e))
        assert(TARGETS.slice(0,TARGETS.indexOf(e)).every(prev=>visible.has(prev)))
        signed.push(e);paid.add(e)
        return {data:{overallStatus:'REQUIREMENTS_SATISFIED'}}
      },
      confirm:async e=>{assert(paid.has(e));visible.add(e);return true},
    })
    assert.equal(await sequence(first,f.callbacks),amountOf(expected))
    assert.deepEqual(signed,expected)
    assert.equal(new Set(signed).size,signed.length)
    assert.equal(visible.size,8)
  }
})
test('an item that appears on Base or Bazaar during preflight is not signed',async()=>{
  for(const item of TARGETS)for(const mode of ['paid','listed']){
    const visible=new Set(),paid=new Set()
    const f=fake({
      state:async()=>ledger([...paid]),
      listed:async e=>SETTLED.includes(e)||visible.has(e),
      prepare:async e=>{if(e===item)(mode==='paid'?paid:visible).add(mode==='paid'?e.id:e)},
      confirm:async e=>{visible.add(e);return true}
    })
    assert.equal(await sequence(first,f.callbacks),first.cap-BigInt(item.amount))
    assert.deepEqual(f.calls,TARGETS.filter(x=>x!==item).map(x=>x.id))
  }
})
test('Material Order must still be visible at the first new authorization, including after skips',async()=>{
  for(let i=0;i<TARGETS.length;i++){
    const visible=new Set([...SETTLED,...TARGETS.slice(0,i)])
    const f=fake({listed:async e=>visible.has(e),prepare:async()=>{visible.delete(SETTLED.at(-1))}})
    await requirePrior(first,previous(),f.callbacks.listed)
    await assert.rejects(sequence(first,f.callbacks),/prior_listing_missing_do_not_repay/)
    assert.deepEqual(f.calls,[])
    assert(!f.stages.some(([,s])=>s==='authorization_reserved'))
  }
})
test('a disappearing prior listing blocks every adjacent authorization, even after a skip',async()=>{
  for(let i=0;i<TARGETS.length-1;i++)for(const skipped of [true,false]){
    const visible=new Set(skipped?[TARGETS[i]]:[])
    const f=fake({
      listed:async e=>SETTLED.includes(e)||visible.has(e),confirm:async e=>{visible.add(e);return true},
      prepare:async e=>{if(e===TARGETS[i+1])visible.delete(TARGETS[i])}
    })
    await assert.rejects(sequence(first,f.callbacks),/previous_listing_missing_do_not_pay_next/)
    assert.deepEqual(f.calls,TARGETS.slice(0,i+(skipped?0:1)).map(e=>e.id))
    assert(!f.stages.some(([id,state])=>id===TARGETS[i+1].id&&state==='authorization_reserved'))
  }
})
test('a lost response, missing listing or paid-but-unlisted workflow halts at any of eight positions',async()=>{
  for(const [i,item] of TARGETS.entries())for(const phase of ['uncertain','unlisted','paid_unlisted']){
    const signed=[]
    const f=fake({
      state:async()=>ledger(phase==='paid_unlisted'?[item.id]:[]),
      purchase:async e=>{
        signed.push(e)
        if(phase==='uncertain'&&e===item)throw Error('uncertain')
        return {data:{overallStatus:'REQUIREMENTS_SATISFIED'}}
      },confirm:async e=>e!==item
    })
    await assert.rejects(sequence(first,f.callbacks),/uncertain|prior_payment_not_listed|settled_listing_unconfirmed/)
    assert.deepEqual(signed,TARGETS.slice(0,i+(phase==='paid_unlisted'?0:1)))
  }
})
test('unsigned plan binds this run, commit, label and eight exact rows; skips never become payments',async()=>{
  for(const status of ['previously_paid_no_payment','already_listed_no_payment']){
    const plan={approval:first.approval,sha:ctx.GITHUB_SHA,run:ctx.GITHUB_RUN_ID,
      rows:TARGETS.map(({id,amount},i)=>({id,amount,status:i?'unsigned_valid':status}))}
    const eligible=eligibleFromPlan(plan,ctx)
    assert.deepEqual([...eligible],TARGETS.slice(1).map(e=>e.id))
    const f=fake({eligible,confirm:async()=>false})
    await assert.rejects(sequence(first,f.callbacks),/prior_payment_not_listed_do_not_repay/)
    assert.deepEqual(f.calls,[])
    for(const change of [{sha:'other'},{run:'999'},{approval:'different'},{rows:[]},{rows:[...plan.rows].reverse()},
      ...[{id:SETTLED[1].id},{amount:'1'},{status:'eligible'}].map(delta=>({rows:[{...plan.rows[0],...delta},...plan.rows.slice(1)]}))]){
      assert.throws(()=>eligibleFromPlan({...plan,...change},ctx),/invalid_unsigned_plan/)
    }
  }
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
test('short merchant search recovers an exact listing without accepting a near match, wrong terms, or partial results',async()=>{
  const original=globalThis.fetch, payTo='0xec84c1cd6602bbe387bc8e6f0d3c062f2762de28'
  try{
    for(const [e,query] of [[SETTLED[5],'maintenance-evidence'],[SETTLED[7],'material-order'],[t,'public-amendment'],[TARGETS[1],'committee-ledger']]){
      const row={resource:'https://www.mahastrategies.com'+e.path,extensions:{bazaar:{info:{input:{method:'POST'}}}},
        accepts:[{amount:e.amount,scheme:'exact',network:'eip155:8453',asset:'0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',payTo}]}
      const probe=async (resources,partialResults=false)=>{
        const seen=[]
        globalThis.fetch=async (url,init)=>{
          const u=new URL(url)
          assert.equal(u.origin,'https://api.cdp.coinbase.com')
          assert.equal(u.pathname,'/platform/v2/x402/discovery/search')
          assert(!init.body&&!init.headers)
          if(u.searchParams.get('urlSubstring')!==query)return Response.json({resources:[]})
          assert.equal(u.searchParams.get('payTo'),payTo)
          assert.equal(u.searchParams.get('network'),'eip155:8453')
          seen.push(query)
          return Response.json({resources,partialResults})
        }
        const found=await findExact(e,new Map())
        assert.deepEqual(seen,[query])
        return found
      }
      assert(await probe([row]))
      assert(!await probe([{...row,resource:row.resource+'-v2'}]))
      await assert.rejects(probe([row],true),/invalid_bazaar_search/)
      for(const change of [{scheme:'upto'},{network:'eip155:1'},{amount:'1'},{asset:payTo},{payTo:WALLET}]){
        await assert.rejects(probe([{...row,accepts:[{...row.accepts[0],...change}]}]),/terms_conflict/)
      }
      await assert.rejects(probe([row,{...row,extensions:{}}]),/terms_conflict/)
    }
  }finally{globalThis.fetch=original}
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
  MAHA_BATCH_EVIDENCE:'/tmp/fake/standard-46.json',MAHA_PLAN_FILE:'/tmp/fake/batch2-plan.json'}
const runsFor=g=>({total_count:1,workflow_runs:[{
  event:'workflow_dispatch',head_branch:REF.slice(11),head_sha:ctx.GITHUB_SHA,run_attempt:1,run_number:10,id:100,
  display_title:g.approval,status:'in_progress',conclusion:null
}]})
test('only both exact, single-attempt historical GitHub records clear the Batch 1 gate',()=>{
  assert.equal(PREVIOUS.length,2)
  for(const [i,prior] of PREVIOUS.entries()){
    const runs=savedRuns[i]
    verifyPrevious(prior,runs)
    for(const bad of [null,savedRuns[1-i],{...runs,total_count:0},{...runs,workflow_runs:[]},
      {...runs,workflow_runs:[...runs.workflow_runs,...runs.workflow_runs]}])assert.throws(()=>verifyPrevious(prior,bad))
    for(const change of [{event:'push'},{head_branch:'main'},{head_sha:'a'.repeat(40)},
      {run_attempt:2},{display_title:'changed'},{conclusion:'cancelled'},{status:'queued'},{id:500}]){
      const r=structuredClone(runs)
      Object.assign(r.workflow_runs[0],change)
      assert.throws(()=>verifyPrevious(prior,r),/unreconciled_previous_run/)
    }
  }
})
test('exact file, environment, run attempt, repository, branch, signer path and group confirmation required',()=>{
  for(const g of GROUPS){
    const c={...ctx,MAHA_BATCH_APPROVAL:g.approval}
    assert.doesNotThrow(()=>guard(g,c))
    for(const k of Object.keys(c))assert.throws(()=>guard(g,{...c,[k]:'wrong'}),/protected_exact_branch/)
    assert.throws(()=>guard(g,{...c,GITHUB_RUN_ATTEMPT:'2'}))
    assert.throws(()=>guard(g,{...c,MAHA_BATCH_APPROVAL:'Batch 1 final two - 0.319947 USDC max - once'}))
  }
})
test('one manual run per group in order, pinned SHA; gaps, failed, cancelled or duplicate runs stop',()=>{
  for(const g of GROUPS){
    const c=ctx
    verifyOrder(g,runsFor(g),c)
    const invalid=runsFor(g);invalid.total_count++
    assert.throws(()=>verifyOrder(g,invalid,c))
    invalid.workflow_runs.push(invalid.workflow_runs[0])
    assert.throws(()=>verifyOrder(g,invalid,c))
    for(const change of [{event:'push'},{head_branch:'main'},{head_sha:'a'.repeat(40)},
      {run_attempt:2},{display_title:'renamed'},{status:'completed'},{conclusion:'failure'},{id:500}]){
      const r=runsFor(g)
      Object.assign(r.workflow_runs[0],change)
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
  assert.equal(steps[pay].env.MAHA_PLAN_FILE,steps[pay-2].env.MAHA_PLAN_FILE)
  assert.equal(steps[pay].env.MAHA_PLAN_FILE,'${{ runner.temp }}/batch2-plan.json')
  assert.equal(wf.on.workflow_dispatch.inputs.confirmation.options.length,1)
  assert(!job.if.includes('workflow-standard-46-20261226'))
  assert(!job.if.includes('Standard 46 - 1 of 6'))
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
