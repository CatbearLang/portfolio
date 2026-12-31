import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { monitor } from '../src/monitorText.js'

globalThis.window = undefined
const { parse, href } = await import('../src/router.js')

test('the monitoring page has its own address in each language', () => {
  for (const [path, lang, slug] of [['/monitor/', 'en', 'monitor'], ['/es/monitor/', 'es', 'monitor'], ['/monitor', 'en', 'monitor'], ['/es/projects/glossub/', 'es', 'glossub'], ['/', 'en', null], ['/es/', 'es', null], ['/monitoring/x', 'en', null]]) {
    assert.deepEqual(parse({ pathname: path }), { lang, slug }, path)
  }
  assert.equal(href({ lang: 'es', slug: 'monitor' }), '/es/monitor/')
  assert.equal(href({ lang: 'en', slug: 'glossub' }), '/projects/glossub/')
})

test('both languages have the same texts', () => {
  const keys = o => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v).map(x => `${k}.${x}`) : [k])).sort()
  assert.deepEqual(keys(monitor.en), keys(monitor.es))
})

test('the message draft never names or sends a recipient', () => {
  const src = fs.readFileSync(new URL('../src/MessageDraft.jsx', import.meta.url), 'utf8')
  assert.doesNotMatch(src, /\bto:|recipient|@gmail/)
})
