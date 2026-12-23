import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'

const verifier = resolve(import.meta.dirname, '../scripts/verify-navigator-client-bundle.ts')
const route = '/admin/navigator/research/page'

function check(manifest: string, files: Record<string, string>) {
  const cwd = mkdtempSync(join(tmpdir(), 'navigator-bundle-'))
  try {
    for (const [path, body] of Object.entries({
      [`server/app${route}_client-reference-manifest.js`]: manifest, ...files,
    })) {
      const file = join(cwd, '.next', path)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, body)
    }
    const result = spawnSync(process.execPath, ['--experimental-strip-types', verifier], {
      cwd, encoding: 'utf8', timeout: 15_000,
    })
    assert.ifError(result.error)
    assert.equal(result.signal, null)
    return result
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

const compact = `(() => {
  const prefix = "/_next/static/chunks/", files = [prefix+"page.js", "static/chunks/"+"entry.js"];
  (globalThis.__RSC_MANIFEST ??= {})["${route}"] = {
    clientModules: { first: { chunks: [files[0]] } },
    entryJSFiles: { page: ["static/chunks/page.js", files[1]] },
    ssrModuleMapping: { server: { chunks: ["server/chunks/ssr/not-a-browser-file.js"] } }
  };
})();`
const clean = { 'static/chunks/page.js': 'ok', 'static/chunks/entry.js': 'ok' }

test('Navigator checks compact client and entry files once, excluding server files', () => {
  const result = check(compact, clean)
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /2 chunks/)
  for (const file of Object.keys(clean)) {
    const bad = check(compact, { ...clean, [file]: 'crypto-browserify' })
    assert.equal(bad.status, 1)
    assert.ok(bad.stderr.includes('must not include the Node crypto polyfill: ' + file))
  }
})

test('Navigator checks legacy nested chunks even alongside numeric Webpack IDs', () => {
  const file = 'static/chunks/app/admin/navigator/research/page-123.js'
  const legacy = `globalThis.__RSC_MANIFEST = {"${route}":{"clientModules":{"p":{"chunks":["123","${file}"]}}}}`
  const result = check(legacy, { [file]: 'ok' })
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /1 chunks/)
})

test('Navigator rejects empty, missing and out-of-scope chunk references', () => {
  for (const [source, reason] of [
    [compact, 'Navigator client chunk is missing'],
    [compact.replace(route, '/wrong/page'), 'Missing Navigator client module map'],
    [compact.replace('page.js', '../../other.js'), 'Unexpected Navigator client chunk path'],
    [`globalThis.__RSC_MANIFEST = {"${route}":{"clientModules":{}}}`, 'did not declare any JavaScript chunks'],
  ]) {
    const result = check(source, {})
    assert.equal(result.status, 1)
    assert.ok(result.stderr.includes(reason), result.stderr)
  }
})
