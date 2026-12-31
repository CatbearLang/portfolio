import { useEffect, useRef, useState } from 'react'
import { ui, projects, skills, experience, education, GITHUB, EMAIL, LINKEDIN, CV_VERSION } from './content.js'
import ChatWidget from './ChatWidget.jsx'
import Monitor from './Monitor.jsx'
import { monitor } from './monitorText.js'
import { Cover, Diagram } from './Art.jsx'
import { asset, linkProps, navigate, useRoute } from './router.js'
import { track } from './track.js'

const smooth = () => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')
const Icon = {
  theme: <><svg className="sun" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg><svg className="moon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg></>,
  arrow: <svg className="arrow" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
}
// Text and media can be the same in both languages or given per language.
const pick = (v, lang) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] : v)
const cvFile = lang => asset(`cv/Lian_Yang_CV_${lang.toUpperCase()}.pdf?v=${CV_VERSION}`)
const mailto = (subject, body) => `mailto:${EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : ''}`

export default function App({ initial }) {
  const route = useRoute(initial)
  const { lang, slug } = route
  const [chatOpen, setChatOpen] = useState(false)
  const [seed, setSeed] = useState(null)
  const askChat = q => { setChatOpen(true); setSeed(s => ({ q, n: (s?.n || 0) + 1 })) }
  const t = ui[lang]
  const project = projects.find(p => p.slug === slug)

  const setTheme = theme => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch {}
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101113' : '#ffffff')
  }
  useEffect(() => { const f = e => ['light', 'dark'].includes(e.detail) && setTheme(e.detail); window.addEventListener('ui:set-theme', f); return () => window.removeEventListener('ui:set-theme', f) }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = project ? `${project.name} · Lian Yang` : slug === 'monitor' ? `${monitor[lang].title} · Lian Yang` : t.meta.title
  }, [lang, slug])
  const seen = useRef('')
  useEffect(() => { const k = `${lang}/${slug}`; if (seen.current !== k) { seen.current = k; track('view', route) } }, [lang, slug])

  // Moves to a section of the start page, from any page.
  const goSection = id => e => {
    e?.preventDefault()
    const scroll = () => (id === 'top' ? window.scrollTo({ top: 0, behavior: smooth() }) : document.getElementById(id)?.scrollIntoView({ behavior: smooth() }))
    if (slug) { navigate({ slug: null }); setTimeout(scroll, 80) } else scroll()
  }
  const switchLang = e => { e.preventDefault(); const l = lang === 'en' ? 'es' : 'en'; try { localStorage.setItem('lang', l) } catch {} navigate({ lang: l }, { keepScroll: true }) }
  const used = event => () => track(event, route)
  const ctx = { lang, t, used, onAsk: askChat, goSection }

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="nav">
        <a {...linkProps({ lang, slug: null })} className="brand" aria-label={t.home} data-ui="home">Lian Yang</a>
        <nav aria-label={t.nav.menu}>
          <a className="wide" href="#projects" data-ui="nav-projects" onClick={goSection('projects')}>{t.nav.projects}</a>
          <a className="wide" href="#experience" data-ui="nav-experience" onClick={goSection('experience')}>{t.nav.experience}</a>
          <a className="wide" href="#contact" data-ui="nav-contact" onClick={goSection('contact')}>{t.nav.contact}</a>
          <a href={cvFile(lang)} download data-ui="cv" onClick={used('cv')}>{t.nav.cv}</a>
          <button className="icon" data-ui="theme-toggle" onClick={() => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')} aria-label={t.nav.theme} title={t.nav.theme}>{Icon.theme}</button>
          <a {...linkProps({ lang: lang === 'en' ? 'es' : 'en', slug })} className="lang" data-ui="lang-toggle" onClick={switchLang} lang={lang === 'en' ? 'es' : 'en'} aria-label={lang === 'en' ? 'Ver en español' : 'View in English'}>{lang === 'en' ? 'ES' : 'EN'}</a>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>{project ? <ProjectPage key={project.slug} p={project} {...ctx} onChat={() => setChatOpen(true)} /> : slug === 'monitor' ? <Monitor lang={lang} /> : <Home {...ctx} />}</main>
      <footer><span>© 2026 Lian Yang</span><span>{t.footer}</span></footer>
      <ChatWidget lang={lang} t={t} open={chatOpen} setOpen={setChatOpen} seed={seed} />
    </>
  )
}

// The address is always readable and can be copied: on many computers a mail link opens nothing.
function CopyEmail({ t, used }) {
  const [done, setDone] = useState(false)
  const el = useRef(null)
  const copy = async () => {
    used('copy_email')()
    try { await navigator.clipboard.writeText(EMAIL); setDone(true); setTimeout(() => setDone(false), 2500) } catch {
      const r = document.createRange(); r.selectNodeContents(el.current); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r)
    }
  }
  return (
    <span className="copy-email">
      <a ref={el} href={mailto()} onClick={used('email')}>{EMAIL}</a>
      <button type="button" onClick={copy} aria-live="polite">{done ? t.email.copied : t.email.copy}</button>
    </span>
  )
}

function Home({ lang, t, used, onAsk, goSection }) {
  const main = projects.filter(p => !p.minor), other = projects.filter(p => p.minor), lead = projects[0]
  const [job, ...before] = experience[lang]
  return (
    <>
      <section className="hero" id="top" data-ui="section-top">
        <div>
          <p className="status">{t.status}</p>
          <h1>{t.headline}</h1>
          <p className="lead">{t.lead}</p>
          <div className="cta">
            <a className="btn" href="#projects" onClick={goSection('projects')}>{t.ctaProjects}</a>
            <a className="btn ghost" href="#contact" onClick={goSection('contact')}>{t.ctaContact}</a>
          </div>
        </div>
        <a className="hero-shot" {...linkProps({ lang, slug: lead.slug })}>
          <img src={asset(pick(lead.image, lang))} alt={lead.imageAlt[lang]} width="1100" height="829" fetchPriority="high" />
          <span>{t.heroCaption} {Icon.arrow}</span>
        </a>
      </section>

      <dl className="facts">{t.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

      <section id="projects"><h2>{t.projectsTitle}</h2><p className="intro">{t.projectsIntro}</p>
        {main.map(p => <Project key={p.slug} p={p} lang={lang} t={t} />)}
        <h3 className="other">{t.otherProjects}</h3>
        <div className="pair">{other.map(p => <Project key={p.slug} p={p} lang={lang} t={t} minor />)}</div>
      </section>

      <Ask t={t} onAsk={onAsk} />

      <section id="skills"><h2>{t.helpTitle}</h2>
        <ul className="rows">{skills[lang].map(([k, v, tech]) => <li key={k}><h3>{k}</h3><p>{v}</p><small>{tech}</small></li>)}</ul>
        <p className="also"><b>{t.alsoTitle}</b> {t.also}</p>
      </section>

      <section className="split">
        <div id="experience"><h2>{t.expTitle}</h2>
          <div className="job"><h3>{job[0]}</h3><em>{job[1]}</em><p>{job[2]}</p><small>{job[3]}</small></div>
          <h3 className="quiet">{t.before}</h3>
          <ul className="plain">{before.map(([r, d]) => <li key={r}>{r} <em>{d}</em></li>)}</ul>
        </div>
        <div>
          <div id="education"><h2>{t.eduTitle}</h2>
            <ul className="plain">{education[lang].map(([r, d, x]) => <li key={r}><b>{r}</b><span>{d}. {x}</span></li>)}</ul></div>
          <div id="about"><h2>{t.aboutTitle}</h2><p>{t.about}</p></div>
        </div>
      </section>

      <Contact lang={lang} t={t} used={used} />
    </>
  )
}

// The only place with the address and the profiles: the end of the start page.
function Contact({ lang, t, used }) {
  const e = t.email
  return (
    <section id="contact" className="contact">
      <h2>{t.contactTitle}</h2>
      <p>{t.contactText}</p>
      <div className="address"><CopyEmail t={t} used={used} /></div>
      <div className="cta">
        <a className="btn" href={mailto(e.jobSubject, e.jobBody)} onClick={used('email')}>{e.job}</a>
        <a className="btn ghost" href={mailto(e.projectSubject, e.projectBody)} onClick={used('email')}>{e.project}</a>
      </div>
      <p className="elsewhere">{t.contactElsewhere} {LINKEDIN && <><a href={LINKEDIN} target="_blank" rel="noreferrer" onClick={used('linkedin')}>LinkedIn</a> </>}<a href={GITHUB} target="_blank" rel="noreferrer" onClick={used('github')}>GitHub</a> <a href={cvFile(lang)} download onClick={used('cv')}>{t.cvLong}</a></p>
    </section>
  )
}

function Ask({ t, onAsk }) {
  const [q, setQ] = useState('')
  const a = t.ask
  const send = e => { e.preventDefault(); const v = q.trim(); if (v.length < 2) return; setQ(''); onAsk(v) }
  return (
    <section className="ask" aria-labelledby="ask-title">
      <div><h2 id="ask-title">{a.title}</h2><p>{a.sub}</p></div>
      <div>
        <form onSubmit={send}>
          <input id="ask-input" aria-label={a.placeholder} value={q} onChange={e => setQ(e.target.value)} placeholder={a.placeholder} maxLength={300} />
          <button className="btn">{a.send}</button>
        </form>
        <div className="prompts">{a.prompts.map(([s]) => <button key={s} type="button" onClick={() => onAsk(s)}>{s}</button>)}</div>
      </div>
    </section>
  )
}

function Thumb({ p, lang }) {
  const src = pick(p.thumb || p.image, lang)
  const [failed, setFailed] = useState(false)
  if (src && !failed) return <img src={asset(src)} alt={p.imageAlt?.[lang] || ''} loading="lazy" style={p.imagePosition ? { objectPosition: p.imagePosition } : undefined} onError={() => setFailed(true)} />
  return <Cover kind={p.cover} title={p.name} lang={lang} />
}

// First what it is and what it's for, then what it says about me. The whole picture and the title open the project.
function Project({ p, lang, t, minor }) {
  const c = p[lang], to = linkProps({ lang, slug: p.slug })
  return (
    <article className={minor ? 'project-row minor' : 'project-row'} style={{ '--accent': p.accent }}>
      <a className="thumb" {...to} tabIndex={-1} aria-hidden="true"><Thumb p={p} lang={lang} /></a>
      <div>
        <h3><a {...to} data-ui={`project-${p.slug}`}>{p.name}</a></h3>
        <p className="kind">{c.kind}</p>
        <p className="tagline">{c.tagline}</p>
        <p className="shows"><b>{t.shows}</b> {c.shows}</p>
        <p className="links"><a {...to} className="go">{t.readMore} {Icon.arrow}</a>
          {p.links.map(([n, u]) => <a key={u} href={u} target="_blank" rel="noreferrer">{pick(n, lang)}</a>)}</p>
      </div>
    </article>
  )
}

// Hero media: video, else image, else the drawn cover. Missing files are skipped silently.
function HeroMedia({ p, lang }) {
  const [stage, setStage] = useState(p.video ? 'video' : p.image ? 'image' : 'cover')
  const video = useRef(null)
  useEffect(() => { if (video.current && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) video.current.play?.()?.catch?.(() => {}) }, [])
  if (stage === 'video') return <video ref={video} className={p.videoShape === 'phone' ? 'hero-img hero-phone' : 'hero-img'} src={asset(p.video)} poster={asset(p.poster || pick(p.image, lang))} aria-label={p.videoAlt?.[lang]} muted loop playsInline controls preload="metadata" onError={() => setStage(p.image ? 'image' : 'cover')} />
  if (stage === 'image') return (
    <figure className="hero-figure">
      <picture>
        {p.heroPhone && <source media="(max-width: 760px)" srcSet={asset(pick(p.heroPhone, lang))} />}
        <img className={p.hero ? 'hero-img whole' : 'hero-img'} src={asset(pick(p.hero || p.image, lang))} alt={p.imageAlt?.[lang] || p.name} onError={() => setStage('cover')} />
      </picture>
      {p.heroCaption && <figcaption>{p.heroCaption[lang]}</figcaption>}
    </figure>)
  return p.cover ? <div className="hero-img hero-cover"><Cover kind={p.cover} title={p.name} lang={lang} /></div> : null
}

// Every file listed here exists (tests/media.test.mjs checks it).
function Gallery({ items, lang, title, variant }) {
  return (
    <>
      <h2>{title}</h2>
      <div className={`gallery ${variant}`}>{items.map(([src, alt]) => (
        <figure key={alt.en}><img src={asset(pick(src, lang))} alt={alt[lang]} loading="lazy" /><figcaption>{alt[lang]}</figcaption></figure>))}
      </div>
    </>
  )
}

function AudioList({ items, lang, title }) {
  return <><h2>{title}</h2>{items.map(([src, label]) => <div key={src} className="audio-row"><span>{label[lang]}</span><audio controls preload="metadata" src={asset(src)} /></div>)}</>
}

const List = ({ items, className }) => <ul className={className}>{items.map(x => <li key={x}>{x}</li>)}</ul>

function Evaluation({ e }) {
  return (
    <section className="evaluation">
      <h3>{e.title}</h3><p>{e.summary}</p>
      <details><summary>{e.more}</summary>
        <p className="eval-meta">{e.meta}</p>
        {e.tables.map(tb => <div className="table-wrap" key={tb.caption}><table className="eval-table">
          <caption>{tb.caption}</caption>
          <thead><tr>{tb.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{tb.rows.map(r => <tr key={r[0]}>{r.map((v, i) => i ? <td key={i}>{v}</td> : <th key={i} scope="row">{v}</th>)}</tr>)}</tbody>
        </table></div>)}
        <List items={e.notes} />
      </details>
    </section>
  )
}

// First what the project is and what you can do with it, for anyone. The technical part comes after, in its own panel.
function ProjectPage({ p, lang, t, onChat }) {
  const c = p[lang], k = c.tech
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <article className="project" style={{ '--accent': p.accent }}>
      <a {...linkProps({ lang, slug: null })} className="back">{t.back}</a>
      <h1>{p.icon && <img className="app-icon" src={asset(p.icon)} alt="" width="44" height="44" />}{p.name}</h1>
      <p className="kind">{c.kind}</p>
      <p className="lead">{c.tagline}</p>
      {(p.chatCta || p.links.length > 0) && <div className="cta">{p.chatCta && <button className="btn" onClick={onChat}>{t.tryIt}</button>}{p.links.map(([n, u], i) => <a key={u} className={`btn${p.chatCta || i ? ' ghost' : ''}`} href={u} target="_blank" rel="noreferrer">{pick(n, lang)}</a>)}</div>}
      <HeroMedia p={p} lang={lang} />
      {p.audio && <AudioList items={p.audio} lang={lang} title={t.listen} />}
      <div className="story">{c.story.map(x => <p key={x}>{x}</p>)}</div>
      <h2>{t.features}</h2>
      <ul className="features">{c.features.map(([n, x]) => <li key={n}><b>{n}</b><span>{x}</span></li>)}</ul>
      {p.gallery && <Gallery items={p.gallery} lang={lang} title={t.screenshots} variant={p.galleryShape || 'shots'} />}
      {p.scenes && <Gallery items={p.scenes} lang={lang} title={t.scenes} variant="scenes" />}
      <h2>{t.built}</h2><div className="story">{c.built.map(x => <p key={x}>{x}</p>)}</div>
      {c.note && <p className="note"><b>{t.note}.</b> {c.note}</p>}

      <section className="tech" aria-labelledby="tech-title">
        <h2 id="tech-title">{t.techTitle}</h2><p className="tech-intro">{t.techIntro}</p>
        <p className="made-with"><b>{t.madeWith}</b> {p.tags.join(' · ')}</p>
        <h3>{t.how}</h3><ol>{k.how.map(x => <li key={x}>{x}</li>)}</ol>
        {p.diagram && <><h3>{t.architecture}</h3><Diagram lang={lang} /></>}
        <h3>{t.decisions}</h3><List items={k.decisions} />
        <h3>{t.results}</h3><List items={k.results} />
        {c.evaluation && <Evaluation e={c.evaluation} />}
        {p.slug === 'portfolio-assistant' && <p className="to-monitor"><a {...linkProps({ lang, slug: 'monitor' })}>{monitor[lang].link} {Icon.arrow}</a></p>}
        <h3>{t.limits}</h3><List items={k.limits} />
      </section>
      <a {...linkProps({ lang, slug: next.slug })} className="next"><span>{t.next}</span><b>{next.name} {Icon.arrow}</b></a>
    </article>
  )
}
