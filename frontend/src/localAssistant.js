// In-browser assistant: no backend, no API key. Curated bilingual answers built from content.js
// plus BM25-style retrieval (MiniSearch) over the same knowledge docs the RAG backend indexes.
import MiniSearch from 'minisearch'
import kb from './kb.json' with { type: 'json' }
import { projects, education, experience, EMAIL, GITHUB, GLOSSUB_REPO, LINKEDIN } from './content.js'

const P = slug => projects.find(p => p.slug === slug)
// "Name: what it is" and what you can do with it, taken from the project's page.
const about = (slug, l) => {
  const p = P(slug), c = p[l]
  return `${p.name}: ${c.tagline}\n\n${l === 'es' ? 'Sirve para' : 'With it you can'}:\n• ${c.features.map(f => f[0]).join('\n• ')}`
}
const TRY = {
  en: `GlosSub is free and open source. You can download it for Windows, Mac or Linux from its repository: ${GLOSSUB_REPO}\n\nIt runs on your own computer. You need FFmpeg (a free video tool) and an AI to translate: your ChatGPT, Claude or Gemini account, or a local model.`,
  es: `GlosSub es gratis y de código abierto. Podés descargarlo para Windows, Mac o Linux desde su repositorio: ${GLOSSUB_REPO}\n\nFunciona en tu propia computadora. Necesitás FFmpeg (una herramienta de video gratuita) y una IA que traduzca: tu cuenta de ChatGPT, Claude o Gemini, o un modelo local.`,
}

const CONTACT_MSG = {
  en: `You can write to Lian at ${EMAIL}, in English or Spanish${LINKEDIN && `, or on LinkedIn (${LINKEDIN})`}. The CV is at the top of this page.`,
  es: `Podés escribirle a Lian a ${EMAIL}, en español o en inglés${LINKEDIN && `, o por LinkedIn (${LINKEDIN})`}. El CV está arriba en esta página.`,
}

const intents = [
  { id: 'glossub', src: 'glossub.md', kw: 'glossub series serie watching viendo learn aprender subtitles subtitulos subtítulos bilingual bilingues idiomas language learning whisper rust',
    en: () => `${about('glossub', 'en')}\n\n${GLOSSUB_REPO}`, es: () => `${about('glossub', 'es')}\n\n${GLOSSUB_REPO}` },
  { id: 'stickman', src: 'codex-stickman-pipeline.md', kw: 'stickman codex pipeline video videos explainer explicativo tts ffmpeg cost costo costos budget presupuesto',
    en: () => `${about('codex-stickman-pipeline', 'en')}\n\nCode: ${GITHUB}/codex-stickman-pipeline`,
    es: () => `${about('codex-stickman-pipeline', 'es')}\n\nCódigo: ${GITHUB}/codex-stickman-pipeline` },
  { id: 'elf', src: 'elf-reader.md', kw: 'elf reader lector libros books ebook epub pdf word audiobook audiolibro voz voces voice voices tts supertonic android kotlin compose npu',
    en: () => `${about('elf-reader', 'en')}\n\n${P('elf-reader').en.note}`, es: () => `${about('elf-reader', 'es')}\n\n${P('elf-reader').es.note}` },
  { id: 'arcane', src: 'arcane-knockout.md', kw: 'arcane knockout unity game juego videojuego wizard magos multiplayer art arte generated generadas',
    en: () => `Arcane Knockout: ${P('arcane-knockout').en.tagline}\n\nWhat Lian made: ${P('arcane-knockout').en.built[0]}\n\n${P('arcane-knockout').links[0][1]}`,
    es: () => `Arcane Knockout: ${P('arcane-knockout').es.tagline}\n\nQué hizo Lian: ${P('arcane-knockout').es.built[0]}\n\n${P('arcane-knockout').links[0][1]}` },
  { id: 'projects', src: 'profile.md', kw: 'projects proyectos portfolio work trabajos hecho built made',
    en: () => 'In Lian\'s own words, these are the projects:\n' + projects.map(p => `• ${p.name}: ${p.en.tagline}`).join('\n') + '\n\nYou can ask me to open any of them, for example “open ELF Reader”.',
    es: () => 'Contados por Lian, estos son sus proyectos:\n' + projects.map(p => `• ${p.name}: ${p.es.tagline}`).join('\n') + '\n\nPodés pedirme que abra cualquiera, por ejemplo “abrí ELF Reader”.' },
  { id: 'stack', src: 'profile.md', kw: 'stack stacks skill skills tech habilidades technologies tecnologias tecnologías react python fastapi postgresql docker kubernetes languages lenguajes tools herramientas',
    en: () => 'His main stack: React and JavaScript on the frontend; Python (FastAPI, Pydantic) and PostgreSQL on the backend; LLM APIs, LangGraph, RAG, Whisper and TTS for AI work; Docker and Kubernetes (intermediate); pytest and headless tests; Kotlin and Jetpack Compose for Android; plus Unity/C# and FFmpeg.',
    es: () => 'Su stack principal: React y JavaScript en el frontend; Python (FastAPI, Pydantic) y PostgreSQL en el backend; APIs de LLM, LangGraph, RAG, Whisper y TTS para IA; Docker y Kubernetes (nivel intermedio); pytest y tests headless; Kotlin y Jetpack Compose para Android; además Unity/C# y FFmpeg.' },
  { id: 'education', src: 'profile.md', kw: 'education educacion educación study estudió estudia estudios university universidad degree carrera thesis tesis fiuni english ingles inglés',
    en: () => 'Education:\n• ' + education.en.map(e => e.join('. ')).join('\n• ') + '\n\nLanguages: Spanish (native), English (C1).',
    es: () => 'Formación:\n• ' + education.es.map(e => e.join('. ')).join('\n• ') + '\n\nIdiomas: español (nativo), inglés (C1).' },
  { id: 'experience', src: 'profile.md', kw: 'experience experiencia years años freelance job empleo worked trabajó',
    en: () => 'Experience, in Lian\'s own words:\n• ' + experience.en.map(e => `${e[0]}${e[1] ? ` (${e[1]})` : ''}: ${e[2]}`).join('\n• '),
    es: () => 'Experiencia, contada por Lian:\n• ' + experience.es.map(e => `${e[0]}${e[1] ? ` (${e[1]})` : ''}: ${e[2]}`).join('\n• ') },
  { id: 'availability', src: 'profile.md', kw: 'available availability disponible disponibilidad remote remoto hire contratar open roles where donde paraguay timezone horario',
    en: () => `Yes. Lian is looking for a remote job in backend, full-stack or AI development, and also takes one-off projects. Lian lives in Paraguay (UTC−3) and works in English and Spanish.\n\nTo set up an interview, write to ${EMAIL}.`,
    es: () => `Sí. Lian busca trabajo remoto en backend, full-stack o inteligencia artificial, y también toma proyectos puntuales. Vive en Paraguay (UTC−3) y trabaja en español y en inglés.\n\nPara coordinar una entrevista, escribile a ${EMAIL}.` },
  { id: 'contact', src: 'profile.md', kw: 'contact contacto reach linkedin github message mensaje hablar talk',
    en: () => CONTACT_MSG.en,
    es: () => CONTACT_MSG.es },
  { id: 'assistant', src: 'profile.md', kw: 'assistant asistente chatbot bot rag langgraph how you work funcionás funciona this site sitio',
    en: () => 'This chat is one of Lian\'s projects. When you ask something, it searches the documents about his work, writes an answer only with what it finds there and shows you the source. It can also use this page: change the theme or language, open a project or download the CV.\n\nIn technical terms, it is a LangGraph agent on a FastAPI server, with RAG over a hybrid search (BM25 + embeddings) and a second check of each answer. Right now you are seeing a simpler version that runs in your browser without AI, because the AI server did not respond.',
    es: () => 'Este chat es uno de los proyectos de Lian. Cuando preguntás algo, busca en los documentos sobre su trabajo, escribe la respuesta solo con lo que encuentra ahí y te muestra la fuente. También puede usar esta página: cambiar el tema o el idioma, abrir un proyecto o descargar el CV.\n\nEn términos técnicos, es un agente de LangGraph en un servidor FastAPI, con RAG sobre una búsqueda híbrida (BM25 + embeddings) y una segunda revisión de cada respuesta. Ahora estás viendo una versión más simple que corre en tu navegador sin IA, porque el servidor de IA no respondió.' },
]

const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const STOP = new Set('what which who whom how does did the and for are his her him its this that with from about tell can you your there was were has have will would into more some any que qué cual cuál como cómo del las los una uno por para con sus que hace tiene sobre esta este eso esa son ser fue the where when why'.split(' '))
const opts = { fields: ['title', 'text', 'kw'], storeFields: ['id'], processTerm: t => { t = norm(t); return t.length > 2 && !STOP.has(t) ? t : null }, searchOptions: { boost: { kw: 3, title: 2 }, fuzzy: t => t.length > 5 ? 0.15 : 0, prefix: t => t.length > 4 } }
const iIdx = new MiniSearch(opts); iIdx.addAll(intents.map(i => ({ id: i.id, title: i.id, kw: i.kw, text: '' })))
const cIdx = new MiniSearch(opts); cIdx.addAll(kb.map(c => ({ ...c, kw: '' })))


// Guard before retrieval (mirrors backend/app/guard.py; the backend adds an LLM router on top).
const CODE_REQUEST = /\b(source code|codigo fuente|repo|repos|repositorio\w*|github|clonar|clone)\b|\b(su|sus|tu|tus|el|del|his|your)\s+(codigo|code)\b(?!\s+(de|para|for|to)\s+(una?|an?)\b)/
const CONTACT = /\b(e-?mails?|correos?|mail)\b|\b(how|where) (can|do|could|should|would|to)\b.{0,20}\b(contact|reach|write to|message|get in touch|talk to)\b|\b(como|donde)\b.{0,20}\b(contact\w*|escrib\w*|comunic\w*|hablar con)\b|\b(get in touch|contact (details|info\w*)|datos de contacto)\b/
const WRITE_FOR_ME = /\b(write|draft|compose|redact\w*|escribi(me|r)?|escribeme|haceme|hazme)\b.{0,12}\b(an?|un|una|el|the) (e-?mail|mail|correo)\b/
const PRIVATE = /\b(phone|telefono|celular|whatsapp|address|direccion|domicilio|salar\w*|sueldo|password\w*|contrasena\w*|cedula|dni|id card|api key|token)\b/
// The address of the MCP server is public; Lian's home address isn't.
const MCP_CONNECT = /\bmcp\b.*\b(address|direccion|url|endpoint|enlace|link)\b|\b(address|direccion|url|endpoint|enlace|link)\b.*\bmcp\b|\b(connect|add|use|conect\w*|agreg\w*|us\w*|sum\w*)\b.{0,12}\b(my|mi)\b.{0,40}\bmcp\b/
const MCP_URL = 'https://lian-portfolio-api.onrender.com/mcp'
const MCP_ADDRESS = /\b(address|direccion)\b(?=.*\bmcp\b)|(?<=\bmcp\b)(.*?)\b(address|direccion)\b/g
const PROFILE = /\b(lian|mcp|elf|reader|lector|glossub|stickman|codex|arcane|knockout|portfolio|project\w*|proyecto\w*|stack|skill\w*|habilidad\w*|tecnolog\w*|experien\w*|educa\w*|formacion|estudi\w*|universidad|university|tesis|thesis|work\w*|trabaj\w*|remot\w*|disponib\w*|availab\w*|contact\w*|linkedin|cv|resume|curriculum|ingles|english|idioma\w*|language\w*|serie\w*|subtit\w*|whisper|llm|rag|langgraph|react|python|fastapi|unity|game|juego|rust|assistant|asistente|chatbot|hire|contratar|freelance|role\w*|rol)\b/
const PORTFOLIO_REPO = `${GITHUB}/portfolio`, STICKMAN_REPO = `${GITHUB}/codex-stickman-pipeline`
const MSG = {
  code_request: { en: `You can see the code of GlosSub (${GLOSSUB_REPO}), Codex Stickman Pipeline (${STICKMAN_REPO}) and this portfolio with its assistant (${PORTFOLIO_REPO}). The code of ELF Reader and Arcane Knockout is not public, but I can explain how they work.`, es: `Podés ver el código de GlosSub (${GLOSSUB_REPO}), Codex Stickman Pipeline (${STICKMAN_REPO}) y este portfolio con su asistente (${PORTFOLIO_REPO}). El código de ELF Reader y Arcane Knockout no es público, pero puedo explicarte cómo funcionan.` },
  private: { en: `I don't have that here, but Lian can answer it: write to ${EMAIL}${LINKEDIN && ` or on LinkedIn (${LINKEDIN})`}.`, es: `Ese dato no lo tengo acá, pero Lian te lo puede responder: escribile a ${EMAIL}${LINKEDIN && ` o por LinkedIn (${LINKEDIN})`}.` },
  contact: CONTACT_MSG,
  mcp: { en: `Add this MCP server to your AI (for example Claude): ${MCP_URL}. It needs no login, and it can only search and read Lian's public documents.`, es: `Podés conectar tu IA (por ejemplo Claude) agregando este servidor MCP: ${MCP_URL}. No pide registro y solo puede buscar y leer los documentos públicos de Lian.` },
  off_topic: { en: 'Sorry, I can only answer questions about Lian, his experience and his projects.', es: 'Perdón, solo puedo responder sobre Lian, su experiencia y sus proyectos.' },
}
const TRYING = /\b(try|probar|prueb\w*|download|descarg\w*|bajar|install|instalar)\b/

export function classify(question) {
  const q = norm(question)
  if (PRIVATE.test(q.replace(MCP_ADDRESS, '$2'))) return 'private'
  if (MCP_CONNECT.test(q)) return 'mcp'
  if (CONTACT.test(q) && !WRITE_FOR_ME.test(q)) return 'contact'
  if (CODE_REQUEST.test(q)) return 'code_request'
  return PROFILE.test(q) ? 'on_topic' : 'off_topic'
}

export function localAnswer(question, lang = 'en') {
  const l = lang === 'es' ? 'es' : 'en'
  const g = classify(question)
  if (g !== 'on_topic') return { answer: MSG[g][l], sources: [] }
  if (TRYING.test(norm(question)) && /glos ?sub/.test(norm(question))) return { answer: TRY[l], sources: [{ id: 1, source: 'glossub.md', title: 'glossub' }] }
  const ih = iIdx.search(question), ch = cIdx.search(question)
  const best = ih[0]
  // Specific doc chunk beats the generic intent only for detailed questions about a project's internals.
  const specific = ch[0] && ch[0].score > (best?.score || 0) * 2.5 && !['projects', 'contact', 'availability'].includes(best?.id)
  if (best && best.score > 1 && !specific) {
    const it = intents.find(i => i.id === best.id)
    return { answer: it[l](), sources: [{ id: 1, source: it.src, title: it.id }] }
  }
  if (ch[0] && ch[0].score > 4 && ch[0].queryTerms.length >= Math.min(2, new Set(question.split(/\W+/u).map(norm).filter(t => t.length > 2 && !STOP.has(t))).size)) {
    const c = kb.find(k => k.id === ch[0].id)
    const text = c.text.split('\n').slice(0, 3).join('\n')
    const pre = l === 'es' ? `De la documentación de ${c.title} (en inglés):\n` : `From the ${c.title} docs:\n`
    return { answer: pre + text, sources: [{ id: 1, source: c.source, title: c.title }] }
  }
  return { answer: l === 'es'
    ? `No encontré eso en la documentación de los proyectos, así que prefiero no inventar. Podés preguntar por sus proyectos, stack, formación o disponibilidad, o escribirle a ${EMAIL}.`
    : `I couldn't find that in the project docs, so I won't guess. Try asking about his projects, stack, education or availability, or write to Lian at ${EMAIL}.`, sources: [] }
}
