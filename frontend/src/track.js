// Anonymous counts, to know whether anyone opens the page: which page, language, the site they came from and whether a
// contact link was used. No cookies and no identifiers. Browsers that ask not to be tracked aren't counted.
// A link shared with ?ref=company shows up under that name.
const API = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '')

const clean = s => s.toLowerCase().replace(/^www\./, '').replace(/[^a-z0-9.-]/g, '').slice(0, 80)
export function source(search, referrer, host) {
  const tag = new URLSearchParams(search).get('ref')
  if (tag) return clean(tag)
  try { const h = new URL(referrer).hostname; return h === host ? '' : clean(h) } catch { return '' }
}

// Kept for the whole visit: later pages would only show this same site as the source.
let from = null

export function track(event, { lang, slug }) {
  if (!API || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
  from ??= source(window.location.search, document.referrer, window.location.hostname)
  const body = JSON.stringify({ event, lang, page: slug || 'home', ref: from })
  fetch(`${API}/api/visit`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body }).catch(() => {})
}
