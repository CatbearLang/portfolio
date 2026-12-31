// After `vite build`: writes one HTML file per page and language with its text already in it, so the site can be read
// before JavaScript loads and by search engines, and a shared link shows its own title, text and picture.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const dist = path.resolve('dist')
const { render, ui, projects, monitor, SITE, LINKEDIN, GITHUB, EMAIL } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')))
const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const at = (lang, slug) => `${lang === 'es' ? 'es/' : ''}${slug === 'monitor' ? 'monitor/' : slug ? `projects/${slug}/` : ''}`

const head = (lang, p) => {
  const t = ui[lang], slug = p?.slug
  const title = p ? `${p.name} · Lian Yang` : t.meta.title
  const desc = p ? p[lang].tagline : t.meta.description
  const image = `${SITE}img/share-${lang}.jpg`
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: 'Lian Yang', url: SITE, email: `mailto:${EMAIL}`, jobTitle: 'Python & AI Integration Developer', address: { '@type': 'PostalAddress', addressLocality: 'Encarnación', addressCountry: 'PY' }, knowsLanguage: ['es', 'en'], sameAs: [LINKEDIN, GITHUB].filter(Boolean) }
  return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <link rel="canonical" href="${SITE}${at(lang, slug)}" />
    <link rel="alternate" hreflang="en" href="${SITE}${at('en', slug)}" />
    <link rel="alternate" hreflang="es" href="${SITE}${at('es', slug)}" />
    <link rel="alternate" hreflang="x-default" href="${SITE}${at('en', slug)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Lian Yang" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:url" content="${SITE}${at(lang, slug)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="${lang === 'es' ? 'es_419' : 'en_US'}" />
    <meta name="twitter:card" content="summary_large_image" />${p ? '' : `\n    <script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`}`
}
// The start page opens in Spanish for browsers set to Spanish, until the visitor picks a language.
const pickLang = `<script>try{var l=localStorage.getItem('lang');if(!/^#./.test(location.hash)&&(l==='es'||(!l&&/^es\\b/i.test(navigator.language))))location.replace('es/'+location.search)}catch(e){}</script>`

// The browser only runs this site's own scripts (plus the short ones written in the page, by their fingerprint) and only
// talks to the assistant's server. If something ever got injected into a page, it could neither run nor send data out.
const api = process.env.VITE_API_URL ? new URL(process.env.VITE_API_URL).origin : ''
const withPolicy = html => {
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
  const policy = `default-src 'none'; script-src 'self' ${inline.join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self' data:; connect-src 'self' ${api}; base-uri 'none'; form-action 'none'`
  return html.replace(/<meta charset="UTF-8" \/>/i, m => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${policy.replace(/ +/g, ' ')}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`)
}

const urls = []
for (const lang of ['en', 'es']) {
  for (const p of [null, ...projects, { slug: 'monitor', name: monitor[lang].title, [lang]: { tagline: monitor[lang].lead } }]) {
    const file = path.join(dist, at(lang, p?.slug), 'index.html')
    const html = shell.replace('<html lang="en">', `<html lang="${lang}">`)
      .replace(/<title>[\s\S]*?<\/title>/, () => head(lang, p) + (lang === 'en' && !p ? `\n    ${pickLang}` : ''))
      .replace('<div id="root"></div>', () => `<div id="root">${render({ lang, slug: p?.slug || null })}</div>`)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, withPolicy(html))
    urls.push(SITE + at(lang, p?.slug))
  }
}
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`)
fs.writeFileSync(path.join(dist, '404.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found · Lian Yang</title><style>body{font:17px/1.6 system-ui,sans-serif;max-width:34rem;margin:18vh auto;padding:0 24px;color-scheme:light dark}a{color:inherit}</style><p>This page doesn’t exist. / Esta página no existe.</p><p><a href="${new URL(SITE).pathname}">Lian Yang</a></p></html>\n`)
fs.writeFileSync(path.join(dist, '.nojekyll'), '')
fs.rmSync('dist-ssr', { recursive: true })
console.log(urls.length, 'pages written')
