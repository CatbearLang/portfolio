// Every media path a project lists must exist in public/, so a page never points at a missing file.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { ui, projects, skills, experience, education } from '../src/content.js'

// Media can be one path or one per language.
const flat = v => (v && typeof v === 'object' ? Object.values(v) : [v])
const local = s => typeof s === 'string' && !/^https?:/.test(s)

test('project media files exist in public/', () => {
  const missing = []
  for (const p of projects) {
    const paths = [p.image, p.hero, p.heroPhone, p.icon, p.video, p.poster, ...(p.gallery || []).map(g => g[0]), ...(p.scenes || []).map(g => g[0]), ...(p.audio || []).map(a => a[0])].flatMap(flat)
    for (const src of paths.filter(local)) {
      if (!existsSync(new URL(`../public/${src}`, import.meta.url))) missing.push(`${p.slug}: ${src}`)
    }
  }
  assert.deepEqual(missing, [])
})

// Both languages must say the same things, in the same order, with nothing missing.
test('every text exists in English and Spanish with the same shape', () => {
  const shape = v => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v)
  for (const p of projects) assert.deepEqual(shape(p.es), shape(p.en), p.slug)
  for (const [name, t] of Object.entries({ ui, skills, experience, education })) assert.deepEqual(shape(t.es), shape(t.en), name)
})
