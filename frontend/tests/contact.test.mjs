// The address is written once, at the end of the start page. The assistant and the server must give the same one.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EMAIL, LINKEDIN, projects, ui } from '../src/content.js'
import { classify, localAnswer } from '../src/localAssistant.js'
import { parse } from '../src/router.js'
import { source } from '../src/track.js'

const read = f => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8')

test('the server and the assistant documents have the same address as the page', () => {
  assert.equal(read('backend/app/guard.py').match(/^EMAIL = "(.+)"$/m)[1], EMAIL)
  assert.equal(read('backend/app/guard.py').match(/^LINKEDIN = "(.*)"$/m)[1], LINKEDIN)
  const profile = read('backend/data/knowledge/profile.md')
  assert.ok(profile.includes(`- Email: ${EMAIL}`))
  assert.equal(/linkedin/i.test(profile + read('backend/data/suggested.json')), Boolean(LINKEDIN))
})

test('the in-browser assistant gives the address to whoever wants to write', () => {
  for (const q of ['What is his email? I want to offer him an interview', 'How can I contact Lian?', 'cual es su correo?', '¿Cómo le escribo a Lian?']) {
    assert.equal(classify(q), 'contact', q)
    assert.ok(localAnswer(q, 'es').answer.includes(EMAIL), q)
  }
  assert.notEqual(classify('write me an email to my boss'), 'contact')
  assert.equal(classify('what is his phone number'), 'private')
  assert.ok(localAnswer('what is his phone number').answer.includes(EMAIL))
  assert.ok(localAnswer('is Lian available for work?').answer.includes(EMAIL))
})

test('addresses of each page', () => {
  const at = pathname => parse({ pathname, hash: '' })
  assert.deepEqual(at('/'), { lang: 'en', slug: null })
  assert.deepEqual(at('/es/'), { lang: 'es', slug: null })
  assert.deepEqual(at('/projects/glossub/'), { lang: 'en', slug: 'glossub' })
  assert.deepEqual(at('/es/projects/elf-reader'), { lang: 'es', slug: 'elf-reader' })
})

test('visit counts keep only the site a visitor came from, or the name put in the link', () => {
  assert.equal(source('', 'https://www.linkedin.com/in/x?token=1', 'catbearlang.github.io'), 'linkedin.com')
  assert.equal(source('', 'https://catbearlang.github.io/portfolio/', 'catbearlang.github.io'), '')
  assert.equal(source('?ref=Acme Corp', '', 'x'), 'acmecorp')
  assert.equal(source('', '', 'x'), '')
})

test('every project says what it shows, in both languages', () => {
  for (const p of projects) for (const l of ['en', 'es']) assert.ok(p[l].shows?.length > 20, p.slug)
  assert.ok(ui.en.email.copy && ui.es.email.copy)
})

test('the address and the profiles appear only in the contact section, at the end of the start page', () => {
  const app = read('frontend/src/App.jsx')
  const contact = app.slice(app.indexOf('function Contact('), app.indexOf('function Ask('))
  const copy = app.slice(app.indexOf('function CopyEmail('), app.indexOf('function Home('))
  const rest = app.replace(contact, '').replace(copy, '')
  assert.equal(app.match(/<Contact /g).length, 1)
  assert.doesNotMatch(rest.replace(/^import .*$|^const mailto.*$/gm, ''), /mailto\(|EMAIL|LINKEDIN|GITHUB|<CopyEmail/)
})

test('the address of the MCP server is public, personal data is not', () => {
  for (const q of ['What is the address? I want to use MCP', '¿Cuál es la dirección del servidor MCP?']) {
    assert.equal(classify(q), 'mcp', q)
    assert.ok(read('backend/app/guard.py').includes(localAnswer(q).answer.match(/https:\S+\/mcp/)[0]))
  }
  for (const q of ['What is his address?', 'MCP address and his phone number']) assert.equal(classify(q), 'private', q)
})
