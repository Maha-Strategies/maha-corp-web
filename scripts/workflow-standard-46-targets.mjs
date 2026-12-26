// Manual-only 2026-12-26 proposal. Amounts in millionths of one USDC on Base.
// No substitution or changing the example after approval. No credentials or raw inputs.
export const CAP = 8284442n
export const REF = 'refs/heads/codex/workflow-standard-46-20261226'
export const REPO = 'Maha-Strategies/maha-corp-web'
export const FILE = 'evidence-matrix-paid-refresh.yml'
export const SCOPE = 'maha-standard-46/2026-12-26'
export const WALLET = '0x7b7ff44288fade4a1829aba2584dfceb952146f2'
export const SIZES = Object.freeze([8,8,8,8,7,7])
export const LIMITS = Object.freeze([1425536n, 1451870n, 1462121n, 1380922n, 1277187n, 1286806n])
export const APPROVALS = Object.freeze([
  "Standard 46 - 1 of 6 - 1.425536 USDC max - once",
  "Standard 46 - 2 of 6 - 1.451870 USDC max - once",
  "Standard 46 - 3 of 6 - 1.462121 USDC max - once",
  "Standard 46 - 4 of 6 - 1.380922 USDC max - once",
  "Standard 46 - 5 of 6 - 1.277187 USDC max - once",
  "Standard 46 - 6 of 6 - 1.286806 USDC max - once"
])
// [product, path, atomic price, approved plan digest, RFC 8785 synthetic request digest]
const fixed = [
  // Group 1
  ["workflow-package-release-delta-v1","/api/v1/verify/workflows/package-release-delta-v1","185998","sha256:c93782414a776984c22460e72457472cbfea89dbf83b487bf4eb26373fd2c4d8","sha256:adff981c6290b955624d300a67bcf9a126a1a3f2480bc76f0d6d691ef2a1eec7"],
  ["workflow-procurement-bid-readiness","/api/v1/intel/workflows/procurement-bid-readiness","215950","sha256:0edc720f9aea22e96e6d58510ce2a61ffb8cafec2996616332858851eab9a9c8","sha256:f03969d12a2675c610436cc4c4057d0445c080f5d012b462ca616c3dc7317529"],
  ["workflow-physical-automation-scenario-review-v1","/api/v1/compute/workflows/physical-automation-scenario-review-v1","154991","sha256:7d7aa4de28540cfb621c98a3f39c143bd7010005fdbce94daa36813fe2e8bff7","sha256:c53a27f518814fd3449a5b245fa07a725c8d1734443ac5e497baf506bce55c8c"],
  ["workflow-ai-preview-revision-handoff-v1","/api/v1/library/workflows/ai-preview-revision-handoff","166950","sha256:75a76d5b136403cbd5fc6cb181b03f4e8940452c74213997ef5c1f9877b1ea83","sha256:1a2cd0ad9f01f4b02544d633c203a316edf3b9ae88c1c808fef984c05ad2144f"],
  ["workflow-grant-application-readiness","/api/v1/intel/workflows/grant-application-readiness","185950","sha256:2370e1ca2d677c9c34162ce0973f49a0cb18791b521b24bae492bff6cc33772d","sha256:e76861dd29446b5f46d08be91415b5e44ae9e8f0286943aa24e4bd665b932333"],
  ["workflow-maintenance-evidence-handoff","/api/v1/context/workflows/maintenance-evidence-handoff","195750","sha256:898b46cac8be436dafd7f378ef93a5b2e22454b7cdd19017abfff0838e0b8b2a","sha256:02f73607ca5c3aee988515b92c345e464cadea246a16911af6ef39a43544524e"],
  ["workflow-experiment-milestone-readiness-v1","/api/v1/verify/workflows/experiment-milestone-readiness-v1","154950","sha256:b9e99f0105a7fa8797672924a67c0d2ea54ccdf63f877abf8b0f9ef82bd6ffb6","sha256:56bae444aee699014bb0d4c3add2c312faebd2fd7ad80c495dc2608bd7252d1a"],
  ["workflow-material-order-readiness-v1","/api/v1/compute/workflows/material-order-readiness-v1","164997","sha256:339a5cf28098b969ae5a56df148e72f758015587214d85549c36c293e14e427e","sha256:2e6beb8d1da64eea8a3ba99bffa7280f5f415b09b704a97d2709245523fb5636"],
  // Group 2
  ["workflow-public-amendment-decision-handoff-v1","/api/v1/verify/workflows/public-amendment-decision-handoff-v1","174960","sha256:c89f67102cf5bb4d01a9477a8ed1f45728f0066d9c4d944a59aa5d0b881ca994","sha256:540b4e0543f312776b169beb10b6e02024f3342f05ad4f152e2443e8a580b7f1"],
  ["workflow-committee-ledger-filing-handoff-v1","/api/v1/verify/workflows/committee-ledger-filing-handoff-v1","194960","sha256:d49b92e13fa5c020c5185d64b309117cc1822ed700ce0872a1599c4caaf534ac","sha256:b9f64ac60e8dc6b70807c548812586af4904d2839c5aaf317977ed0256324063"],
  ["workflow-study-note-handoff-v1","/api/v1/context/workflows/study-note-handoff-v1","185997","sha256:87ea66b222e7ac2849a32a7f064ef45c83e4933c1f98e631e95ffd39360d1c8b","sha256:b1b864bab1d96e93a7d98a65b17e4e556ccede0bb3c86bd1488f0f2ba1d41142"],
  ["workflow-neural-quality-record-review-v1","/api/v1/compute/workflows/neural-quality-record-review-v1","194992","sha256:8374fc2853223e32c31f1e167f008a1701badbb4e8d18e271addc1e660bc7752","sha256:687d67919fb5caa6e028e2d22628d97627ec796251aa584c2e89b98c86de5496"],
  ["workflow-neural-synthetic-fixture-review-v1","/api/v1/compute/workflows/neural-synthetic-fixture-review-v1","154992","sha256:f5e881bd622d3f54fd634e73c4a6b0cf0bf0e490ca37b28acc72e81cfc486bed","sha256:15c2d17f96f1feb34bb2e4724989fa69e9a671b5db8628dfb58c97e9f58cd31f"],
  ["workflow-neural-evaluation-handoff","/api/v1/compute/workflows/neural-evaluation-handoff","205985","sha256:2304aa2581bfa16049be9ea5c309f7b367a5405e35648ddb51de05bb0437308a","sha256:3d1fb9a33ace72936c1c42e3652c9b9247f4fceb7599d618270a3a3331525e53"],
  ["workflow-neural-score-replay-review-v1","/api/v1/compute/workflows/neural-score-replay-review-v1","174992","sha256:e8ab6e596ee492e3fa296eec133973a722e9dcaad8f4f3d834fea3c3f9b8285d","sha256:41264e3d012b1e1e809cdf86af78750c320f6411c866d5ab7b692a5c5a7c660f"],
  ["workflow-neural-command-event-review-v1","/api/v1/compute/workflows/neural-command-event-review-v1","164992","sha256:8cd77ce5164d0e130b3dcd0dbd55f8126559ba7d5faffa5d56328e38272f4e0b","sha256:b2978cec2d5ca36f213a9de0cc4be6111d626309752b00b1a732e32333c6cd9d"],
  // Group 3
  ["workflow-material-measurement-lot-handoff-v1","/api/v1/verify/workflows/material-measurement-lot-handoff-v1","184970","sha256:fc3e759b587454f24d33b0a804b71e7f855a004f698802cd00e9e46a958aeecd","sha256:9a9c0dea66a5fd1f04f83f387fa4b11e2ebc56ce3a3ab72141cc96234dee304d"],
  ["workflow-battery-cycle-evidence","/api/v1/compute/workflows/battery-cycle-evidence","185500","sha256:0809a835568de475289ce83535bcbf00ae7e569219e7089c4f97668936bee303","sha256:56337e97ce4f10927a304fc0b0c63e2636a7260cb2f4cf859a79327a59adcede"],
  ["workflow-physical-area-adjacency-review-v1","/api/v1/compute/workflows/physical-area-adjacency-review-v1","184991","sha256:a9179bbbeaf21803072bbf705280d3927a7783e6472c1596b618b1171a52d4fa","sha256:a2b108a704ed1c78ba106a1251ae345059301d67f2b8b341080ca3799bd3236c"],
  ["workflow-physical-configuration-route-review-v1","/api/v1/compute/workflows/physical-configuration-route-review-v1","174991","sha256:4a6b803abf1e0255f7f21e7be4ca7b4b46b46b2de088a504eded101c21e78656","sha256:e673e37b8479c84cd5ecbe14ac43366825637960a9ac3bff683f78961fc79ec9"],
  ["workflow-sampled-terrain-comparison-v1","/api/v1/compute/workflows/sampled-terrain-comparison-v1","184950","sha256:7a68c58ab0ce0e6d67c6a5279ba6816b860a0e794a7597f92bcbcb11d9bfaad8","sha256:826d5e6e55c6052d9c0d71afed251b758cc236aadac06b3e1124e4dfc52b5b6f"],
  ["workflow-ecology-effort-review","/api/v1/compute/workflows/ecology-effort-review","175975","sha256:4cbc3ad59e0c90f584ee27bca5b046bfe97987a2187e5a82f74f8c5b389029f8","sha256:2aa946d4aa85c4dcedf4d201044a4e465089f3cb249685881c9c26174c4c3653"],
  ["workflow-materials-spectral-record-review-v1","/api/v1/compute/workflows/materials-spectral-record-review-v1","194994","sha256:53173f50e62c280b73d0b97311a0633f2d7a64a4745167d524420648af4a8100","sha256:da5e2e84299ad13bc18400ffd7afa78cfc731fe28abb72837675cb01e65cad61"],
  ["workflow-spectrum-comparison-evidence","/api/v1/compute/workflows/spectrum-comparison-evidence","175750","sha256:f76b0a52d49cb6e242a1d8baf247daa2cb74e44814123f4f2d4f4707ad02c377","sha256:bafd46522e6e9925f256413000aa5e86805a3ed2f8215080302e1fc28ac3d6a1"],
  // Group 4
  ["workflow-ceramic-density-reconciliation","/api/v1/compute/workflows/ceramic-density-reconciliation","195975","sha256:de9d66b2b712e3c20f6d98e54c23c90b98c4349fef91a0228e03fde7a1614b28","sha256:34c9651764e3ee3cd7d41e2b175d8250b596ab2c0bab5729b86bfeccbb59fe4a"],
  ["workflow-materials-particle-candidate-review-v1","/api/v1/compute/workflows/materials-particle-candidate-review-v1","164994","sha256:f6bbcb149082a0e28984d1872bd65434e72ad588c70aa3d0db867d9735991ba8","sha256:d2eeb5adc8a752c25aed7bf26254dbb2746ca0ff0be38524e4b78e7189c88198"],
  ["workflow-materials-film-substrate-record-review-v1","/api/v1/compute/workflows/materials-film-substrate-record-review-v1","184994","sha256:07dc22df2360b02b52576c3863c0a50217367bd167a68a4adfb44848969457f8","sha256:9211c25f2a30a2166082f15e308f0b583df25768ecab3d70b3a510ec50f89ede"],
  ["workflow-chemistry-potential-reference-handoff-v1","/api/v1/compute/workflows/chemistry-potential-reference-handoff-v1","154996","sha256:bcee980c21c37905913d6657c27537164c926bc15e59abd8f1aa681bb48cc3cc","sha256:695f7cea67b2252086baa584e7b2f75185eb15b36228451ae65396830a7a01b6"],
  ["workflow-chemistry-concentration-record-handoff-v1","/api/v1/compute/workflows/chemistry-concentration-record-handoff-v1","174996","sha256:312166f3ea5f1f839bf06158c7d62297e2766b0241d4507ccacd3fd622599716","sha256:63c6a5708e3b60f9c11a01ebaa38a016d383853e8a79be3d0b9ec12ffc146fb7"],
  ["workflow-reaction-evidence-review","/api/v1/compute/workflows/reaction-evidence-review","195000","sha256:84cf909e6ed5af52bb37dcbd2e3a8ab4b8377aa0ca0f3f8616ecc9c2ad9c4a4e","sha256:1dccef8cdda7e90de4563517759285035abb356d730e04f173614ddf879c665f"],
  ["workflow-quantum-stabilizer-acceptance-v1","/api/v1/compute/workflows/quantum-stabilizer-acceptance-v1","144997","sha256:c7da2bd70536e809e6b37147e1b5b4b3cd8de6ab9e67d4abe457c22b6113917f","sha256:65660e1a391a61c6d4d17f3832f5492f97f93685fdf428c3cdfcecccba6a2e8f"],
  ["workflow-quantum-configuration-shot-handoff-v1","/api/v1/verify/workflows/quantum-configuration-shot-handoff-v1","164970","sha256:17259204c35b3d88aeec9ced3cb646aef3b1ede700f630b80750fa8d76df9883","sha256:4ccd0ae95e586c76eb7a65f62ff9fd5b26087053d45a0e8f611f9de0221b8dd7"],
  // Group 5
  ["workflow-quantum-circuit-release","/api/v1/compute/workflows/quantum-circuit-release","195500","sha256:067ecd5011597bbae04131a878b30fb944c1f06b80b2fc22bcfc4f4350bf56e5","sha256:9f71c16400e1e8bb0e404aaa3c39f967d35de69c30f5da4212866ec999af2152"],
  ["workflow-quantum-measurement-comparison-v1","/api/v1/compute/workflows/quantum-measurement-comparison-v1","194997","sha256:a7b07274196ac4b3cc1d654c2c0c60676d8a2b58da08f389ae45193cc3d5f2a3","sha256:45350760e384dd185de30a725d58a6c632db51ce86b9f0feddc2e5bd8cd5b946"],
  ["workflow-quantum-state-comparison-v1","/api/v1/compute/workflows/quantum-state-comparison-v1","184997","sha256:e4c6d93ef196624491f5b435f1e2a3669ec0bd1e5c0b7489ede1acb13245c699","sha256:dfcb8f35b68548efef40285e1dd7eee054c2210720cfce96dea694512755eeab"],
  ["workflow-observing-session-readiness","/api/v1/celestial/workflows/observing-session-readiness","165000","sha256:f7093ed1c5225b7bf953d0d924d219034ebc4af65e188e20ff88fc2c8ef23a6c","sha256:779a6bb0db3f4374479d443df5f17e1917ae1c7f494797c53232304b17d04664"],
  ["workflow-ephemeris-grid-reuse","/api/v1/celestial/workflows/ephemeris-grid-reuse","165850","sha256:193f14562a937855bb6a496511de3c2b0818f2c07a1cdb8fdcf7a5227be58015","sha256:c2018771d0640712c60645a1e019c2429b209059928f78a410e8379a7b9e6c67"],
  ["workflow-orbital-state-handoff","/api/v1/celestial/workflows/orbital-state-handoff","195850","sha256:231241122c33ed924d49859bec98911557485083fa5164d0901f541c98c65264","sha256:f621660b2ddc78fb16207052b761374baec1433ab743be8391cb7a77639128ca"],
  ["workflow-celestial-convention-geometry-review-v1","/api/v1/celestial/workflows/celestial-convention-geometry-review-v1","174993","sha256:4faa36e58e82607b575a9f2a695d4a103d7e2433c9a610f3033e34ba16cd513a","sha256:2f572c0653c15a3f01929a4ba9b19a69d807326a1ab573f97b9767507d51ea37"],
  // Group 6
  ["workflow-planetary-measurement-comparison","/api/v1/celestial/workflows/planetary-measurement-comparison","185850","sha256:6cbac28e58689ee53de298768cf5c1945279cf57333ba66de9aac1a0923bccb0","sha256:e3ed66ce6b8ab9040b8bd37dfb4b93956ba9560ad4b679d2c0f6c396d0c5ea54"],
  ["workflow-celestial-chart-snapshot-review-v1","/api/v1/celestial/workflows/celestial-chart-snapshot-review-v1","194993","sha256:81ba7dd8e1b9e3e09aa10aaea2376c2eb2324fe6da8788f03ddf3cd2bf0dbb7f","sha256:57edfd43b6791c06e1d62e2fd8ef42a4dbcc8fab52118d66d4a458f61ebb5e0e"],
  ["workflow-biology-assay-evidence-handoff-v1","/api/v1/compute/workflows/biology-assay-evidence-handoff-v1","164996","sha256:8c67aa026500e299c9132e8c64654fc19f237dbced7feec0d027f3a10a49e339","sha256:70335dd8086a5b908882ae257fd7aec324cc20d1181b96953e29428ddfd355bf"],
  ["workflow-assay-batch-review","/api/v1/verify/workflows/assay-batch-review","175000","sha256:0cb57af8f52e00d00ecd9157c3776f33b503a49d5f15b8531d36e6b807d65b4a","sha256:f7675f2121eeb1dd500400e026f3367851cc52176716dbdf04768cf05ca83856"],
  ["workflow-protein-quantitation-handoff","/api/v1/compute/workflows/protein-quantitation-handoff","185975","sha256:850a2bd04ed062f9aadb0680428b94bd1e5d56ad5735cd9db7fc34f8354fbaae","sha256:e8685e1cc269f8ff1001ec991d00d5ed81dfdeb6bf626854b93aa652bdca4972"],
  ["workflow-biology-protein-artifact-review-v1","/api/v1/compute/workflows/biology-protein-artifact-review-v1","194996","sha256:c49a97a3e1f6402173bd043fc609f268acf0cf123100aeebcfd8f5204dd10ec2","sha256:ac676d43343d73dd935b987046cc88bf711bc109c9ec2a55ca3ae15ba5fd52d2"],
  ["workflow-biology-dna-record-comparison-v1","/api/v1/compute/workflows/biology-dna-record-comparison-v1","184996","sha256:2dced6a561507e0a34b4c4f51ebc78930b906f8b2e913c1afe67e0a707bd851b","sha256:40fa5e995df0bf4fb6942c98ed288451e5aaf8531dbb7b98e7914f1a90bfa613"],
]
export const TARGETS = Object.freeze(fixed.map(([id,path,amount,planHash,inputHash]) =>
  Object.freeze({id,path,amount,planHash,inputHash})))
export const amountOf = rows => rows.reduce((n,e)=>n+BigInt(e.amount),0n)
if (TARGETS.length!==46 || ['id','path','amount'].some(f=>new Set(TARGETS.map(e=>e[f])).size!==46)
  || TARGETS.some(t=>!/^workflow-[a-z0-9-]+$/.test(t.id)||!/^\/api\/v1\/[a-z]+\/workflows\/[a-z0-9-]+$/.test(t.path)
    || !/^[1-9][0-9]{5}$/.test(t.amount)||[t.inputHash,t.planHash].some(h=>!/^sha256:[0-9a-f]{64}$/.test(h)))
  || amountOf(TARGETS)!==CAP) throw Error('incorrect_manifest_or_cap')
let cursor=0
export const GROUPS = Object.freeze(SIZES.map((size,i)=>{
  const rows=Object.freeze(TARGETS.slice(cursor,cursor+size))
  cursor+=size
  if(rows.length!==size || amountOf(rows)!==LIMITS[i])throw Error('incorrect_batch_or_cap')
  return Object.freeze({number:i+1,approval:APPROVALS[i],rows,cap:LIMITS[i]})
}))
if(cursor!==TARGETS.length||new Set(APPROVALS).size!==6)throw Error('incorrect_group_partition')
export function selectGroup(confirmation) {
  const match=GROUPS.find(g=>g.approval===confirmation)
  if(!match)throw Error('approval_not_recognized')
  return match
}
