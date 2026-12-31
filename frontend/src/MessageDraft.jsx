import { useState } from 'react'

const T = {
  en: { text: 'Message', name: 'Your name', email: 'Your email, so he can answer', send: 'Send to Lian', cancel: 'Don’t send', sending: 'Sending…', privacy: 'It goes to his inbox by email. This site doesn’t keep a copy.', bad: 'Write your name, a valid email and at least 10 characters.',
    sent: 'Sent. Lian will answer to your email.', cancelled: 'Nothing was sent.', expired: 'This draft expired, so nothing was sent. Copy your text and ask me again.', limited: 'The limit of messages for today was reached, so it wasn’t sent. His email is at the end of the start page.', failed: 'It couldn’t be sent. Copy your text and write to him: his email is at the end of the start page.', unsure: 'The connection was cut, so I don’t know if it was sent. If it matters, write to him: his email is at the end of the start page.' },
  es: { text: 'Mensaje', name: 'Tu nombre', email: 'Tu correo, para que te responda', send: 'Enviar a Lian', cancel: 'No enviar', sending: 'Enviando…', privacy: 'Le llega por correo. Este sitio no guarda una copia.', bad: 'Escribí tu nombre, un correo válido y al menos 10 caracteres.',
    sent: 'Enviado. Lian te va a responder a tu correo.', cancelled: 'No se envió nada.', expired: 'Este borrador venció, así que no se envió nada. Copiá tu texto y pedímelo de nuevo.', limited: 'Se llegó al límite de mensajes de hoy, así que no se envió. Su correo está al final de la página de inicio.', failed: 'No se pudo enviar. Copiá tu texto y escribile: su correo está al final de la página de inicio.', unsure: 'Se cortó la conexión y no sé si llegó a enviarse. Si es importante, escribile: su correo está al final de la página de inicio.' },
}
const FINAL = ['sent', 'cancelled', 'expired', 'limited', 'failed']

// The assistant only writes the draft. It leaves the page when the visitor presses the button, with the text as they left it.
export default function MessageDraft({ draft, lang, api }) {
  const t = T[lang]
  const [f, setF] = useState({ text: draft.text, name: '', email: '' })
  const [state, setState] = useState('editing') // editing | sending | one of FINAL | unsure
  const [bad, setBad] = useState(false)
  const set = k => e => { setBad(false); setF({ ...f, [k]: e.target.value }) }

  async function decide(approved) {
    if (state !== 'editing') return
    if (approved && !(f.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) && f.text.trim().length >= 10)) { setBad(true); return }
    setState('sending')
    try {
      const body = approved ? { id: draft.id, approved, name: f.name.trim(), email: f.email.trim(), text: f.text } : { id: draft.id, approved }
      const r = await fetch(`${api}/api/message`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (r.status === 422) { setBad(true); setState('editing'); return }
      const { result } = r.ok ? await r.json() : { result: 'failed' }
      setState(FINAL.includes(result) ? result : 'failed')
    } catch { setState(approved ? 'unsure' : 'cancelled') }
  }

  const locked = state !== 'editing'
  if (state === 'sent' || state === 'cancelled') return <p className="draft-done" role="status">{t[state]}</p>
  return (
    <form className="draft" onSubmit={e => { e.preventDefault(); decide(true) }}>
      <label>{t.text}<textarea value={f.text} onChange={set('text')} maxLength={2000} rows={5} readOnly={locked} /></label>
      <label>{t.name}<input value={f.name} onChange={set('name')} maxLength={80} autoComplete="name" readOnly={locked} /></label>
      <label>{t.email}<input type="email" value={f.email} onChange={set('email')} maxLength={120} autoComplete="email" readOnly={locked} /></label>
      {bad && <p className="draft-bad" role="alert">{t.bad}</p>}
      {locked && state !== 'sending' ? <p className="draft-bad" role="alert">{t[state]}</p> : <>
        <div className="draft-actions"><button disabled={locked}>{locked ? t.sending : t.send}</button><button type="button" className="quiet" disabled={locked} onClick={() => decide(false)}>{t.cancel}</button></div>
        <small>{t.privacy}</small></>}
    </form>
  )
}
