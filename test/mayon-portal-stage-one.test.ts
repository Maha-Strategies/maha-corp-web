import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { isCollectionHub } from '../lib/collection-hub-paths.ts'
import { MAYON_IOS_ANY_STOREFRONT, mayonPlayLink, mayonWebLink } from '../lib/mayon-app-links.ts'
import { FIVE_LANDSCAPES, HUB_SEARCH_COPY, SANGAM_HUB_PATH } from '../lib/sangam-landscapes-hub.ts'

test('app links tag Play installs by page and open any App Store storefront', () => {
  assert.equal(mayonPlayLink('five-landscapes'), 'https://play.google.com/store/apps/details?id=com.mayon.app&referrer=utm_source%3Dmahastrategies%26utm_campaign%3Dfive-landscapes')
  assert.throws(() => mayonPlayLink('Five Landscapes'))
  assert.equal(MAYON_IOS_ANY_STOREFRONT.includes('/au/'), false)
  assert.equal(mayonWebLink(), 'https://mayonrajan.com')
  assert.equal(mayonWebLink('learn/pressure'), 'https://mayonrajan.com/#learn/pressure')
  assert.throws(() => mayonWebLink('javascript:alert(1)'))
})

test('search copy only replaces real collection hubs and fits result snippets', () => {
  for (const [path, copy] of Object.entries(HUB_SEARCH_COPY)) {
    assert.ok(isCollectionHub(path), path)
    assert.ok(copy.title.length <= 60, `${path} title ${copy.title.length}`)
    assert.ok(copy.description.length <= 160, `${path} description ${copy.description.length}`)
  }
  assert.ok(HUB_SEARCH_COPY[SANGAM_HUB_PATH])
})

test('every landscape links to its own hub, and pālai names no god', () => {
  assert.equal(FIVE_LANDSCAPES.length, 5)
  for (const landscape of FIVE_LANDSCAPES) assert.ok(isCollectionHub(landscape.path), landscape.path)
  assert.match(FIVE_LANDSCAPES.find(l => l.name === 'Pālai')!.god, /None named/)
})

test('the method page keeps its search copy within snippet length', () => {
  const source = readFileSync(new URL('../app/mayon/how-we-check/page.tsx', import.meta.url), 'utf8')
  const title = source.match(/const title = '([^']+)'/)![1]
  const description = source.match(/const description =\s+'([^']+)'/)![1]
  assert.ok(title.length <= 60)
  assert.ok(description.length <= 160)
  assert.ok(source.includes('evidence-page'))
})
