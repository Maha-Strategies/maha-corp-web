import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'

const buildRoot = resolve(process.cwd(), '.next')
const manifestPath = resolve(buildRoot, 'server/app/admin/navigator/research/page_client-reference-manifest.js')

assert.ok(existsSync(manifestPath), `Navigator client-reference manifest is missing: ${manifestPath}`)

// Next 16.5 emits a JavaScript manifest that builds paths from shared prefixes.
// Read only this build's generated manifest, not the browser chunks themselves as code.
const context: { __RSC_MANIFEST?: Record<string, {
  clientModules: Record<string, { chunks: string[] }>
  entryJSFiles?: Record<string, string[]>
}> } = Object.create(null)
runInNewContext(readFileSync(manifestPath, 'utf8'), context, {
  filename: manifestPath, timeout: 1000, contextCodeGeneration: { strings: false, wasm: false },
})
const page = context.__RSC_MANIFEST?.['/admin/navigator/research/page']
assert.ok(page?.clientModules, 'Missing Navigator client module map.')
const paths = new Set<string>()
for (const chunks of [
  ...Object.values(page.clientModules).map(module => module.chunks),
  ...Object.values(page.entryJSFiles ?? {}),
]) {
  assert.ok(Array.isArray(chunks), 'Invalid Navigator chunk list.')
  for (const value of chunks) {
    assert.equal(typeof value, 'string', 'Invalid Navigator chunk reference.')
    // Webpack interleaves numeric chunk IDs with paths. Turbopack includes /_next/.
    if (/^\d+$/.test(value) || value.endsWith('.css')) continue
    const path = value.replace(/^\/_next\//, '')
    assert.ok(/^static\/chunks\/[^\\?#]+\.js$/.test(path) && !path.split('/').includes('..'),
      `Unexpected Navigator client chunk path: ${value}`)
    paths.add(path)
  }
}
const chunkPaths = [...paths]

assert.ok(chunkPaths.length > 0, 'Navigator client-reference manifest did not declare any JavaScript chunks.')

const contaminated = chunkPaths.filter((chunkPath) => {
  const absolutePath = resolve(buildRoot, chunkPath)
  assert.ok(existsSync(absolutePath), `Navigator client chunk is missing: ${absolutePath}`)
  return readFileSync(absolutePath, 'utf8').includes('crypto-browserify')
})

assert.deepEqual(
  contaminated,
  [],
  `Navigator client bundle must not include the Node crypto polyfill: ${contaminated.join(', ')}`,
)

console.log(`Navigator client bundle verified: ${chunkPaths.length} chunks, no crypto-browserify.`)
