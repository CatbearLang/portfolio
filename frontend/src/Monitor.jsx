import { useEffect, useState } from 'react'
import { monitor } from './monitorText.js'
import { linkProps } from './router.js'

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

// Figures as people read them in each language.
export function tiles(d, lang) {
  const t = monitor[lang].tiles, num = (v, o) => new Intl.NumberFormat(lang === 'es' ? 'es-PY' : 'en-US', o).format(v)
  const sec = ms => (ms == null ? monitor[lang].unknown : `${num(ms / 1000, { maximumFractionDigits: 1 })} s`)
  const pct = v => (v == null ? monitor[lang].unknown : num(v, { style: 'percent', maximumFractionDigits: 1 }))
  return [
    [t.p50[0], sec(d.p50_ms), t.p50[1](sec(d.p95_ms))],
    [t.sourced[0], pct(d.sourced), t.sourced[1]],
    [t.errors[0], pct(d.errors), t.errors[1]],
    [t.cost[0], d.cost_usd == null ? monitor[lang].unknown : `USD ${num(d.cost_usd, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`, t.cost[1]],
    [t.calls[0], num(d.calls), t.calls[1](num(d.tokens))],
    [t.questions[0], num(d.questions), t.questions[1](num(d.cached), num(d.limited))],
    [t.mcp[0], num(d.mcp_calls), t.mcp[1]],
  ]
}

function Address({ text, t }) {
  const [done, setDone] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2500) } catch {} }
  return <span className="copy-email mcp-address"><code>{text}</code><button type="button" onClick={copy} aria-live="polite">{done ? t.copied : t.copy}</button></span>
}

export default function Monitor({ lang }) {
  const t = monitor[lang]
  const [state, setState] = useState({ status: 'loading' })
  const [again, setAgain] = useState(0)
  useEffect(() => {
    if (!API) { setState({ status: 'down' }); return }
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 75000) // the free server may be waking up
    setState({ status: 'loading' })
    fetch(`${API}/api/stats`, { signal: ctl.signal }).then(r => (r.ok ? r.json() : Promise.reject())).then(d => setState({ status: 'ready', d }))
      .catch(() => setState(s => (s.status === 'ready' ? s : { status: 'down' }))).finally(() => clearTimeout(timer))
    return () => { clearTimeout(timer); ctl.abort() }
  }, [again])
  const { status, d } = state
  return (
    <article className="project monitor">
      <a {...linkProps({ lang, slug: 'portfolio-assistant' })} className="back">{t.back}</a>
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <div aria-live="polite">
        {status === 'loading' && <p className="note">{t.loading}</p>}
        {status === 'down' && <p className="note">{t.down} <button type="button" className="retry" onClick={() => setAgain(n => n + 1)}>{t.retry}</button></p>}
        {status === 'ready' && !d.enough && <p className="note">{t.collecting(d.min_sample)}</p>}
        {status === 'ready' && d.enough && <>
          <dl className="figures">{tiles(d, lang).map(([k, v, x]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b><span>{x}</span></dd></div>)}</dl>
          <p className="period">{t.period(d.days, new Date(`${d.since}T12:00:00Z`).toLocaleDateString(lang === 'es' ? 'es-PY' : 'en-US', { day: 'numeric', month: 'long' }))} {d.store === 'memory' && t.memory}</p>
        </>}
      </div>
      <h2>{t.storedTitle}</h2><ul className="plain-list">{t.stored.map(x => <li key={x}>{x}</li>)}</ul>
      <h2>{t.missingTitle}</h2><ul className="plain-list">{t.missing.map(x => <li key={x}>{x}</li>)}</ul>
      {API && <><h2>{t.mcpTitle}</h2><p>{t.mcp}</p><Address text={`${API}/mcp`} t={t} /></>}
    </article>
  )
}
