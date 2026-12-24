import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import test from 'node:test'

const appRoot = new URL('../app', import.meta.url).pathname

function pageFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return pageFiles(path)
    return entry.name === 'page.tsx' ? [path] : []
  })
}

function routeFile(path: string): string {
  return relative(appRoot, path).replaceAll('\\', '/')
}

const pages = pageFiles(appRoot)
const operator = /^(?:admin|dashboard|operations|review)\//
const intelligence = /^intelligence\//
const knowledge = /^knowledge\//
const books = /^books\//
const apps = /^apps\//
const docs = /^docs\//
  // Internal, noindex demonstration surfaces. Not part of the public visual system.
  const internal = /^internal\//

test('every route belongs to one declared visual system', () => {
  const groups = { paper: 0, apps: 0, books: 0, docs: 0, knowledge: 0, intelligence: 0, operator: 0, internal: 0 }
  const missingPaperBoundary: string[] = []

  for (const path of pages) {
    const file = routeFile(path)
    if (operator.test(file)) { groups.operator += 1; continue }
    if (internal.test(file)) { groups.internal += 1; continue }
    if (intelligence.test(file)) { groups.intelligence += 1; continue }
    if (knowledge.test(file)) { groups.knowledge += 1; continue }
    if (books.test(file)) { groups.books += 1; continue }
    if (apps.test(file)) { groups.apps += 1; continue }
    if (docs.test(file)) { groups.docs += 1; continue }

    groups.paper += 1
    const source = readFileSync(path, 'utf8')
    const ownsBoundary = source.includes('evidence-page')
    // The policy options library owns its boundary through PolicyReader.module.css,
    // the same way PolicyFrontDoor and PolicyDiscoveryPage already do.
    const delegatesBoundary = /<(?:ResearchBriefServicePage|EvidenceGuide|ContextCompilerPlayground|EpistemicClearingGuidePage|PolicyFrontDoor|PolicyExpansionEntrance|PolicyAnswerReader|PolicyMethodReader|AstrologyApp)\b|\b(?:PolicyDiscoveryPage|renderFederationPage)\b/.test(source)
      || (file === 'astrology/orbital-mind/page.tsx' && source.includes('s.app') && source.includes('../astrology.module.css'))
    if (!ownsBoundary && !delegatesBoundary) missingPaperBoundary.push(file)
  }

  assert.equal(
    groups.paper + groups.apps + groups.books + groups.docs + groups.knowledge + groups.intelligence + groups.operator + groups.internal,
    pages.length,
  )
  assert.deepEqual(missingPaperBoundary, [])
  // knowledge 48 -> 50: the Māyōṉ source dossier and its dynamic topic route;
  // 50 -> 52: the classical Tamil source cluster and its dynamic topic route;
  // 52 -> 54: the Tiruvāymoḻi atlas and its dynamic topic route.
  // 54 -> 56: the cross-family astrology answer graph and its dynamic topic route.
  // 56 -> 58: the Tamil source atlas and its dynamic topic route.
  // 58 -> 60: the astrology workflow hub and its dynamic protocol route.
  // 60 -> 62: the evidence-workflow commercial hub and its dynamic example route.
  // 62 -> 65: the first three finite epistemic-clearing families inherit the Knowledge overlay.
  // 65 -> 68: Batch 2 adds mathematics, astronomy, and cross-domain clearing families.
  // 68 -> 70: federation mythology and religion source-guide families inherit Knowledge.
  // 70 -> 71: the Jyotisha reader guide uses the existing Knowledge overlay.
  // The developer clearing family delegates to the shared bounded guide renderer,
  // moving paper 112 -> 113 without introducing another visual system.
  // paper 113 -> 114: /context-control, the dedicated landing page for the
  // context-control evidence assessment. It owns the paper boundary directly
  // rather than delegating, so no new renderer or visual system is introduced.
  // join the Knowledge group and its bounded cyber-light overlay. books 38 -> 41 arrives with the
  // eighth open book; the KDP maintenance boundary removes two reader routes,
  // and the two approved reader FAQ routes restore the group to 41. Every other
  // group is unchanged, which is what this
  // assertion is really guarding.
  // paper 113 -> 114: the autonomous settlement ledger at /developers/settlement,
  // which renders a generated on-chain snapshot and owns the paper boundary
  // directly rather than delegating to a shared renderer.
  // paper 114 -> 122: eight federation route families delegate to the shared
  // evidence-page renderer and therefore introduce no second visual system.
  // paper 122 -> 124: the Policy front door and its dynamic discovery index
  // both own the existing evidence-page visual boundary.
  // paper 124 -> 125: /context-control, the dedicated landing page for the
  // context-control evidence assessment. It owns the paper boundary directly
  // rather than delegating, so no new renderer or visual system is introduced.
  // paper 125 -> 126: the complete federation directory. knowledge 70 -> 72:
  // the mythology collection and its dynamic tradition hub. All three reuse
  // established visual systems rather than creating another one.
  // One shared paper renderer serves all 180 collection hubs.
  // /tools/compatibility-checks adds one free explanation page using the paper boundary.
  // The Jyotisha reader guide adds one Knowledge route: 72 -> 73.
  // The robotics hub and its topic route inherit the Knowledge overlay: 73 -> 75.
  // apps 6 -> 5 and paper 128 -> 129: /apps/mayon is consolidated into the
  // /mayon hub, which owns the paper boundary directly.
  // knowledge 75 -> 79: the nanotechnology and physical-AI hubs and their two
  // topic routes. Both render through the shared EvidenceArticle component and
  // inherit the Knowledge overlay, adding no visual system of their own.
  // paper 129 -> 130: /caldera, a concept page for a future headquarters.
  // It owns the paper boundary directly and introduces no new renderer.
  // paper 130 -> 133: the policy options library — its own entrance plus the
  // question and methodology routes. All three delegate their boundary to the
  // policy reader, introducing no new visual system.
  // 79 -> 81: Computational Architecture hub and finite article template.
  // paper 133 -> 134: /about/technology owns the existing evidence-page boundary.
  // paper 148 -> 149: /mayon/how-we-check, the app's method page. It owns the
  // existing evidence-page boundary directly and introduces no new renderer.
  assert.deepEqual(groups, { paper: 149, apps: 14, books: 42, docs: 1, knowledge: 81, intelligence: 2, operator: 32, internal: 1 })
})

test('Apps, Books, Docs, Knowledge, and Intelligence own bounded cyber-light overlays', () => {
  const appsLayout = readFileSync(new URL('../app/apps/layout.tsx', import.meta.url), 'utf8')
  const booksLayout = readFileSync(new URL('../app/books/layout.tsx', import.meta.url), 'utf8')
  const docsLayout = readFileSync(new URL('../app/docs/layout.tsx', import.meta.url), 'utf8')
  const knowledgeLayout = readFileSync(new URL('../app/knowledge/layout.tsx', import.meta.url), 'utf8')
  const intelligenceLayout = readFileSync(new URL('../app/intelligence/layout.tsx', import.meta.url), 'utf8')
  const reviewerLayout = readFileSync(new URL('../app/review/layout.tsx', import.meta.url), 'utf8')
  const rootLayout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8')
  const siteTheme = readFileSync(new URL('../lib/site-theme.ts', import.meta.url), 'utf8')

  assert.match(appsLayout, /data-visual-scope="apps"/)
  assert.match(booksLayout, /data-visual-system="cyber-light"/)
  assert.match(docsLayout, /data-visual-scope="docs"/)
  assert.match(knowledgeLayout, /data-visual-system="cyber-light"/)
  assert.match(knowledgeLayout, /data-visual-scope="knowledge"/)
  assert.match(intelligenceLayout, /data-visual-system="cyber-light"/)
  assert.match(intelligenceLayout, /data-visual-scope="intelligence"/)
  assert.match(reviewerLayout, /data-visual-system="cyber-light"/)
  assert.match(reviewerLayout, /data-visual-scope="reviewer"/)
  assert.doesNotMatch(rootLayout, /cyber-light/)
  assert.doesNotMatch(siteTheme, /cyber-light/)
})

test('dark code panels cannot use paper-text tokens', () => {
  const offenders: string[] = []
  const darkPanelWithPaperText = /bg-\[#141816\][^"\n]*text-\[var\(--text-(?:primary|secondary|muted)\)\]/

  for (const path of pages) {
    const file = routeFile(path)
    if (operator.test(file) || intelligence.test(file) || books.test(file)) continue
    if (darkPanelWithPaperText.test(readFileSync(path, 'utf8'))) offenders.push(file)
  }

  assert.deepEqual(offenders, [])
})

test('the shared strong border token used by interactive controls is defined', () => {
  const globals = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
  assert.match(globals, /--border-strong:\s*#[\da-f]{6};/i)
})
