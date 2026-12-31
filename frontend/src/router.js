// Real addresses: each project has its own page in each language (/es/projects/glossub/), so a link can be sent,
// previewed and found by search engines. VITE_ROUTER=hash keeps everything in one file, for previews off the site.
import { useSyncExternalStore } from 'react'

const env = import.meta.env || {}
export const BASE = env.BASE_URL || '/'
const HASH = env.VITE_ROUTER === 'hash'
export const asset = path => (/^(https?:|data:)/.test(path) ? path : BASE + path)

// Pages that aren't a project.
export const PAGES = ['monitor']
const path = r => `${r.lang === 'es' ? 'es/' : ''}${PAGES.includes(r.slug) ? `${r.slug}/` : r.slug ? `projects/${r.slug}/` : ''}`
export const href = r => (HASH ? `#${r.lang}-${r.slug || 'home'}` : BASE + path(r))

export function parse(loc) {
  if (HASH) {
    const m = (loc.hash || '').match(/^#(en|es)-([\w-]+)$/)
    return m ? { lang: m[1], slug: m[2] === 'home' ? null : m[2] } : { lang: env.VITE_LANG || 'en', slug: null }
  }
  const rest = loc.pathname.startsWith(BASE) ? loc.pathname.slice(BASE.length) : loc.pathname.replace(/^\//, '')
  const m = rest.match(/^(es\/)?(?:projects\/([\w-]+)\/?|(monitor)\/?$)?/)
  return { lang: m[1] ? 'es' : 'en', slug: m[2] || m[3] || null }
}

let route = null
const listeners = new Set()
const set = r => { route = r; listeners.forEach(f => f()) }
export const current = () => (route ||= parse(window.location))

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const swap = fn => (document.startViewTransition && !reduced() ? document.startViewTransition(fn) : fn())

export function navigate(to, { replace = false, keepScroll = false } = {}) {
  const next = { ...current(), ...to }
  if (next.lang === current().lang && next.slug === current().slug) { if (!keepScroll) window.scrollTo(0, 0); return }
  window.history[replace ? 'replaceState' : 'pushState'](null, '', href(next))
  swap(() => { set(next); if (!keepScroll) window.scrollTo(0, 0) })
}

if (typeof window !== 'undefined') {
  const sync = () => set(parse(window.location))
  window.addEventListener('popstate', sync)
  if (HASH) window.addEventListener('hashchange', () => /^#(en|es)-/.test(window.location.hash) && sync())
}

export const useRoute = initial => useSyncExternalStore(f => { listeners.add(f); return () => listeners.delete(f) }, current, () => initial)

// Normal links that change page without reloading. New-tab clicks keep working.
export const linkProps = to => ({
  href: href(to),
  onClick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); navigate(to) },
})
