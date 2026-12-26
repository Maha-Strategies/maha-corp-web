import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CAP,TARGETS,budget,contract,listingMatches,exactFromSurfaces,sequence,requirePassingDelivery,REF,APPROVAL,guard,checkResponse,validateChallenge,snapshot} from '../scripts/run-workflow-standard-pilot.mjs'
test('frozen batch cannot exceed cap or authorize any target twice',()=>{
  assert.equal(CAP,557697n)
  assert.equal(TARGETS.length,3)
  assert.deepEqual(TARGETS.map(e=>[e.id,e.amount]),[["workflow-market-purchase-policy","155950"],["workflow-policy-change-handoff","185750"],["workflow-artifact-provenance-handoff-v1","215997"]])
  assert.equal(TARGETS.some(e=>e.id==='workflow-quote-history-handoff-v1'),false)
  assert.equal(TARGETS.some(e=>e.id==='workflow-research-reference-maintenance-v1'),false)
  assert.throws(()=>budget().reserve({id:'workflow-celestial-timing-plan-review-v1',amount:'214993'}),/duplicate_or_unapproved/)
  assert.throws(()=>budget().reserve({id:'workflow-extractive-source-handoff-v1',amount:'244950'}),/duplicate_or_unapproved/)
  const cap=budget()
  for(const e of TARGETS)cap.reserve(e)
  assert.equal(cap.authorized,CAP)
  assert.throws(()=>cap.reserve(TARGETS[0]),/duplicate_or_unapproved/)
  assert.throws(()=>budget().reserve({...TARGETS[0]}),/duplicate_or_unapproved/)
  assert.throws(()=>contract(TARGETS[0]).validateInput({planHash:TARGETS[0].planHash,nonpersonalMetadata:true}),/unpinned_input/)
})
test('no next purchase until exact listing; no automatic repayment; already listed skipped',async()=>{
  const changes=[]
  await assert.rejects(sequence(TARGETS,async()=>false,async e=>{changes.push(['purchase',e.id]);return {overallStatus:'REQUIREMENTS_SATISFIED'}},
    async e=>{changes.push(['verify listing',e.id]);return false},async(e,s)=>changes.push([s,e.id])),/settled_listing_unconfirmed_do_not_repay/)
  assert.deepEqual(changes,[['purchase',TARGETS[0].id],['verify listing',TARGETS[0].id]])
  changes.length=0
  await assert.rejects(sequence(TARGETS,async()=>false,async e=>{changes.push(e.id);throw Error('unknown_payment')},async()=>true),/unknown_payment/)
  assert.deepEqual(changes,[TARGETS[0].id])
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
test('record listing separately from workflow quality without a second purchase',async()=>{
  for(const overallStatus of ['INCONCLUSIVE','REQUIREMENTS_SATISFIED']){
    const events=[]
    const run=sequence(TARGETS.slice(0,1),async()=>false,async()=>{events.push('buy');return {overallStatus}},
      async()=>{events.push('lookup');return true},async(_,state)=>events.push(state))
    if(overallStatus==='REQUIREMENTS_SATISFIED') await run
    else await assert.rejects(run,/paid_nonpassing_workflow_do_not_repay/)
    assert.deepEqual(events,overallStatus==='INCONCLUSIVE'?['buy']:['buy','lookup','listed_verified'])
  }
})
test('when every workflow is already listed there is no purchase',async()=>{
  await sequence(TARGETS,async()=>true,()=>assert.fail('unexpected payment'),()=>assert.fail('unexpected paid-listing check'))
})
test('mixed three-workflow run verifies each new listing before the next authorization',async()=>{
  const cap=budget(),seen=new Set();let awaiting=null,skips=0;
  await sequence(TARGETS,async e=>{
    assert.equal(awaiting,null)
    return e===TARGETS[0]||e===TARGETS[1]
  },async e=>{
    assert.ok(!seen.has(e.id));seen.add(e.id);cap.reserve(e);awaiting=e.id;
    return {overallStatus:'REQUIREMENTS_SATISFIED'}
  },async e=>{assert.equal(awaiting,e.id);awaiting=null;return true},
  async(_,state)=>{if(state==='already_listed_no_payment')skips++})
  assert.equal(awaiting,null);assert.equal(seen.size,1);assert.equal(skips,2)
  assert.equal(cap.authorized,CAP-BigInt(TARGETS[0].amount)-BigInt(TARGETS[1].amount))
})
test('a changed listing price on the second workflow stops before its signer or any later signer',async()=>{
  let purchases=0
  await assert.rejects(sequence(TARGETS,async e=>{
    if(e===TARGETS[1])exactFromSurfaces(e,{resource:'https://www.mahastrategies.com'+e.path,accepts:[{amount:'999999'}]},[])
    return false
  },async()=>{purchases++;return {overallStatus:'REQUIREMENTS_SATISFIED'}},async()=>true),/existing_listing_terms_conflict/)
  assert.equal(purchases,1)
})
test('a paid hold cannot be counted as a successful workflow or trigger another purchase',()=>{
  assert.doesNotThrow(()=>requirePassingDelivery({overallStatus:'REQUIREMENTS_SATISFIED'}))
  assert.throws(()=>requirePassingDelivery({overallStatus:'HELD'}),/paid_nonpassing_workflow_do_not_repay/)
  assert.throws(()=>requirePassingDelivery(null),/paid_nonpassing_workflow_do_not_repay/)
})

test('only this branch, repository, manual confirmation, first attempt and file location',()=>{
  const ctx={GITHUB_ACTIONS:'true',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_RUN_ID:'123',GITHUB_REF:REF,
    GITHUB_WORKFLOW_REF:'Maha-Strategies/maha-corp-web/.github/workflows/evidence-matrix-paid-refresh.yml@'+REF,
    GITHUB_REPOSITORY:'Maha-Strategies/maha-corp-web',GITHUB_RUN_ATTEMPT:'1',
    STANDARD_PILOT_CONFIRMATION:APPROVAL,RUNNER_TEMP:'/tmp/unit',STANDARD_PILOT_EVIDENCE:'/tmp/unit/plan.json'}
  assert.doesNotThrow(()=>guard(ctx))
  for(const k of Object.keys(ctx))assert.throws(()=>guard({...ctx,[k]:'wrong'}),/protected_exact_branch/)
  assert.throws(()=>guard({...ctx,GITHUB_RUN_ATTEMPT:'2'}))
})

test('uncertain payment cannot start the next item or re-submit',async()=>{
  const calls=[]
  await assert.rejects(sequence(TARGETS,async()=>false,async e=>{
    calls.push(e.id);throw Error('lost_response')
  },()=>assert.fail('cannot infer settlement')),/lost_response/)
  assert.deepEqual(calls,[TARGETS[0].id])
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
test('manual first attempt, shared lock, one protected key step, no credentials on plan or tests',()=>{
  const wf=parse(readFileSync(new URL('../.github/workflows/evidence-matrix-paid-refresh.yml',import.meta.url),'utf8'))
  assert.deepEqual(Object.keys(wf.on),['workflow_dispatch'])
  assert.equal(wf.on.workflow_dispatch.inputs.confirmation.description,APPROVAL)
  assert.deepEqual(wf.permissions,{contents:'read',actions:'read'})
  assert.equal(wf.concurrency.group,'production-x402-bazaar-canary')
  assert.equal(wf.concurrency['cancel-in-progress'],false)
  assert.equal(Object.keys(wf.jobs).length,1)
  const job=wf.jobs['workflow-standard-pilot']
  assert.equal(job.environment,'production-x402-canary')
  for(const r of [REF,APPROVAL,'github.run_attempt == 1'])assert.ok(job.if.includes(r))
  const steps=job.steps
  assert(steps[0].run.includes('.total_count == 1'))
  assert.equal(steps.filter(s=>JSON.stringify(s).includes('secrets.')).length,1)
  const pay=steps.findIndex(s=>s.env?.X402_BUYER_PRIVATE_KEY)
  assert(pay>0&&steps[pay].run.endsWith('run-workflow-standard-pilot.mjs --pay'))
  assert(steps[pay-1].run.endsWith('--plan'))
  assert(steps.filter(s=>s.uses).every(s=>/@[a-f0-9]{40}$/.test(s.uses)))
  assert.equal(steps.at(-1).if,'always()')
})
