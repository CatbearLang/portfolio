// The in-browser assistant and everything the site ships must describe GlosSub as it is now.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const src = new URL('../src/', import.meta.url)

test('no old GlosSub website, demo account or password in the site', () => {
  for (const f of readdirSync(src)) {
    assert.doesNotMatch(readFileSync(new URL(f, src), 'utf8'), /glossub\.(shop|example)|reviewer@|demo account|cuenta demo|(password|contraseña): *\S/i, f)
  }
})

test('every suggested question has an answer prepared in advance, in both languages', async () => {
  const { ui } = await import('../src/content.js')
  const items = JSON.parse(readFileSync(new URL('suggested.json', src), 'utf8'))
  for (const lang of ['en', 'es']) {
    const ready = items.filter(i => i.lang === lang).map(i => i.question)
    for (const q of [...ui[lang].chat.suggestions, ...ui[lang].ask.prompts.filter(p => !p[1]).map(p => p[0])]) assert.ok(ready.includes(q), q)
  }
})
