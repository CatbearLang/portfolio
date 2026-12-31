// All the text on the site, in English and Spanish.
// Each project reads in two parts. First, for anyone: `tagline`, `summary`, `story`, `features`, `built`, `note`.
// Then, for technical readers: `tech` (how it works, decisions, results, limits).
import { evaluation } from './evaluation.js'

export const GITHUB = 'https://github.com/CatbearLang'
export const EMAIL = 'Catbeardarkworld@gmail.com'
// Hidden for now: while it is empty, the page, the data for search engines and the in-browser assistant leave LinkedIn out.
// To bring it back, put the profile address here, in backend/app/guard.py and in backend/data/knowledge/profile.md.
export const LINKEDIN = ''
export const SITE = 'https://catbearlang.github.io/portfolio/'
export const CV_VERSION = '2026-12-31'
export const REPO = 'https://github.com/CatbearLang/portfolio'
export const GLOSSUB_REPO = 'https://github.com/CatbearLang/GlosSub'

export const ui = {
  en: {
    nav: { projects: 'Projects', experience: 'Experience', contact: 'Contact', cv: 'CV', theme: 'Switch between light and dark', menu: 'Main' },
    meta: { title: 'Lian Yang, Python, web and AI developer', description: 'Lian Yang builds web apps, APIs and AI tools. 3 years of freelance work, available for remote jobs and projects from Paraguay (UTC−3). English and Spanish.' },
    skip: 'Skip to content', home: 'Lian Yang, home',
    status: 'Available for remote work',
    headline: 'I build web apps, APIs and AI tools, from the first idea to the release.',
    lead: 'I’m Lian Yang, a developer with 3 years of freelance work for small businesses. I write the server in Python, the screens in React, and connect AI models where they save people time.',
    facts: [['Looking for', 'A remote job in backend, full-stack or AI. One-off projects too.'], ['Based in', 'Paraguay (UTC−3), with hours that fit teams in the Americas.'], ['Languages', 'Spanish (native) and English (C1).']],
    heroCaption: 'GlosSub, my open-source program to learn languages with videos',
    email: { copy: 'Copy address', copied: 'Copied', job: 'Write about a job', project: 'Write about a project',
      jobSubject: 'A job for Lian Yang', jobBody: 'Hi Lian,\n\nRole:\nCompany:\nType of contract:\n\n', projectSubject: 'A project for Lian Yang', projectBody: 'Hi Lian,\n\nWhat I need:\nWhen I need it:\n\n' },
    ctaProjects: 'See projects', ctaContact: 'Contact me', cvLong: 'Download CV (PDF)',
    projectsTitle: 'Projects you can check for yourself', projectsIntro: 'Three of them have public code, and one is running on this page.',
    shows: 'What it shows', otherProjects: 'More projects',
    helpTitle: 'What I can do for you', alsoTitle: 'I also work with',
    also: 'pytest, GitHub Actions, Docker, Kubernetes (intermediate), FFmpeg, Unity and C#.',
    ask: { title: 'In a hurry? Ask my assistant.', sub: 'I built it. It answers from my documents, shows its sources and can move around the page for you.', placeholder: 'Ask about my work', send: 'Ask', prompts: [['Is Lian available for work?', false], ['What experience does Lian have?', false], ['Show me the ELF Reader project', true]] },
    expTitle: 'Experience', before: 'Before', eduTitle: 'Education', aboutTitle: 'About me',
    about: 'I’m from Encarnación, Paraguay, and I’m finishing a degree in Informatics Engineering. AI makes mistakes, so most of my effort goes into what makes it dependable: checking what it writes, limiting what it can spend and testing before I publish.',
    contactTitle: 'Tell me what you need', contactText: 'You may be hiring, or need something built or fixed. A couple of lines are enough to start, in English or Spanish.',
    contactElsewhere: 'Also on',
    readMore: 'See the project', back: 'All projects', next: 'Next project',
    features: 'What you can do with it', built: 'What I did', note: 'Good to know', screenshots: 'Screenshots', scenes: 'Animated backgrounds', listen: 'Listen', tryIt: 'Try it now',
    techTitle: 'For technical readers', techIntro: 'How it works inside, why I built it this way and what it can’t do yet.', madeWith: 'Made with', how: 'How it works', architecture: 'Diagram', decisions: 'Decisions', results: 'Results', limits: 'Limits and next steps',
    chat: { title: 'Ask about my work', hint: 'I answer from Lian’s documents and show you where each answer comes from. I can also use this page for you.', localMode: 'Quick mode: search in your browser (the AI server isn’t ready)', fallbackNote: 'The AI server isn’t available. Quick answer without AI:', aiMode: 'AI assistant', placeholder: 'e.g. “dark mode” or “How does GlosSub work?”', send: 'Send', thinking: 'Thinking…', waking: 'Waking up the AI server… (can take up to a minute)', sources: 'Sources', commandsLabel: 'Tell it what to do', questionsLabel: 'Or ask', commands: ['Show me the ELF Reader project', 'Switch to dark mode', 'Take me to the contact section'], suggestions: ['Is Lian available for work?', 'What experience does Lian have?', 'What is his tech stack?', 'What LangGraph project did he build and how does it work?', 'How does GlosSub help you learn languages?'], trace: 'How it got this answer', sourcesTitle: 'Passages used', cachedNote: 'prepared in advance (0 API calls)', lruNote: 'saved answer (0 API calls)', tooLong: 'Please keep questions under 300 characters.', limitNote: 'Your own questions: 8 per day · max 300 characters', localCmd: 'Done in your browser while the AI server isn’t available.', localTrace: 'in-browser intent matching (no LLM): the AI server was not available' },
    done: { dark: 'Done, dark mode is on.', light: 'Done, light mode is on.', alreadyDark: 'It’s already in dark mode.', alreadyLight: 'It’s already in light mode.', en: 'Done, the page is now in English.', es: 'Listo, la página está en español.', alreadyLang: 'The page is already in that language.', section: 'Here’s the {x} section.', project: 'Opened {x}.', cv: 'Downloading the CV ({x}).' },
    sectionNames: { top: 'top', projects: 'projects', about: 'about', skills: 'skills', experience: 'experience', education: 'education', contact: 'contact' },
    footer: 'This page counts visits and contact clicks, without cookies.',
  },
  es: {
    nav: { projects: 'Proyectos', experience: 'Experiencia', contact: 'Contacto', cv: 'CV', theme: 'Cambiar entre claro y oscuro', menu: 'Principal' },
    meta: { title: 'Lian Yang, desarrollo en Python, web e IA', description: 'Lian Yang hace aplicaciones web, APIs y herramientas con IA. 3 años de trabajo freelance, disponible para empleos y proyectos remotos desde Paraguay (UTC−3). Español e inglés.' },
    skip: 'Saltar al contenido', home: 'Lian Yang, inicio',
    status: 'Disponible para trabajo remoto',
    headline: 'Hago aplicaciones web, APIs y herramientas con IA, desde la idea hasta publicarlas.',
    lead: 'Soy Lian Yang y tengo 3 años de trabajo freelance en desarrollo para pequeñas empresas. Hago el servidor en Python, las pantallas en React y conecto modelos de IA donde le ahorran tiempo a la gente.',
    facts: [['Busco', 'Trabajo remoto en backend, full-stack o IA. También proyectos puntuales.'], ['Vivo en', 'Paraguay (UTC−3), con horario compatible con equipos de América.'], ['Idiomas', 'Español (nativo) e inglés (C1).']],
    heroCaption: 'GlosSub, mi programa de código abierto para aprender idiomas con videos',
    email: { copy: 'Copiar dirección', copied: 'Copiada', job: 'Escribir por un empleo', project: 'Escribir por un proyecto',
      jobSubject: 'Un empleo para Lian Yang', jobBody: 'Hola, Lian:\n\nPuesto:\nEmpresa:\nTipo de contrato:\n\n', projectSubject: 'Un proyecto para Lian Yang', projectBody: 'Hola, Lian:\n\nQué necesito:\nPara cuándo:\n\n' },
    ctaProjects: 'Ver proyectos', ctaContact: 'Contactame', cvLong: 'Descargar CV (PDF)',
    projectsTitle: 'Proyectos que podés comprobar', projectsIntro: 'Tres tienen el código público, y uno está funcionando en esta misma página.',
    shows: 'Qué demuestra', otherProjects: 'Más proyectos',
    helpTitle: 'Qué puedo hacer por vos', alsoTitle: 'También trabajo con',
    also: 'pytest, GitHub Actions, Docker, Kubernetes (intermedio), FFmpeg, Unity y C#.',
    ask: { title: '¿Tenés poco tiempo? Preguntale a mi asistente.', sub: 'Lo hice yo. Responde con mis documentos, muestra sus fuentes y puede moverse por la página por vos.', placeholder: 'Preguntá sobre mi trabajo', send: 'Preguntar', prompts: [['¿Está disponible para trabajar?', false], ['¿Qué experiencia tiene?', false], ['Quiero ver el proyecto ELF Reader', true]] },
    expTitle: 'Experiencia', before: 'Antes', eduTitle: 'Formación', aboutTitle: 'Sobre mí',
    about: 'Soy de Encarnación, Paraguay, y estoy terminando Ingeniería en Informática. Como la IA se equivoca, lo que más trabajo es lo que la hace confiable: revisar lo que escribe, limitar lo que puede gastar y probar todo antes de publicar.',
    contactTitle: 'Contame qué necesitás', contactText: 'Puede ser un puesto en tu equipo, o algo que haya que construir o arreglar. Con un par de líneas alcanza para empezar, en español o en inglés.',
    contactElsewhere: 'También en',
    readMore: 'Ver el proyecto', back: 'Todos los proyectos', next: 'Siguiente proyecto',
    features: 'Qué podés hacer', built: 'Qué hice yo', note: 'Para tener en cuenta', screenshots: 'Capturas', scenes: 'Fondos animados', listen: 'Escuchar', tryIt: 'Probalo ahora',
    techTitle: 'Para quien quiera los detalles técnicos', techIntro: 'Cómo funciona por dentro, por qué lo hice así y qué le falta.', madeWith: 'Hecho con', how: 'Cómo funciona', architecture: 'Diagrama', decisions: 'Decisiones', results: 'Resultados', limits: 'Límites y próximos pasos',
    chat: { title: 'Preguntá sobre mi trabajo', hint: 'Respondo con los documentos de Lian y te muestro de dónde sale cada respuesta. También puedo usar esta página por vos.', localMode: 'Modo rápido: búsqueda en tu navegador (el servidor de IA no está listo)', fallbackNote: 'El servidor de IA no está disponible. Respuesta rápida sin IA:', aiMode: 'Asistente con IA', placeholder: 'ej. “modo oscuro” o “¿Cómo funciona GlosSub?”', send: 'Enviar', thinking: 'Pensando…', waking: 'Despertando el servidor de IA… (puede tardar hasta un minuto)', sources: 'Fuentes', commandsLabel: 'Pedile que haga algo', questionsLabel: 'O preguntá', commands: ['Quiero ver el proyecto ELF Reader', 'Cambiá a modo oscuro', 'Llevame a la sección de contacto'], suggestions: ['¿Está disponible para trabajar?', '¿Qué experiencia tiene?', '¿Cuál es su stack?', '¿Qué proyecto de LangGraph hizo y cómo funciona?', '¿Cómo ayuda GlosSub a aprender idiomas?'], trace: 'Cómo llegó a esta respuesta', sourcesTitle: 'Fragmentos usados', cachedNote: 'preparada de antemano (0 llamadas a la API)', lruNote: 'respuesta guardada (0 llamadas a la API)', tooLong: 'Por favor, escribí preguntas de menos de 300 caracteres.', limitNote: 'Preguntas propias: 8 por día · máx. 300 caracteres', localCmd: 'Lo hizo tu navegador mientras el servidor de IA no está disponible.', localTrace: 'detección de intención en el navegador (sin LLM): el servidor de IA no estaba disponible' },
    done: { dark: 'Listo, modo oscuro activado.', light: 'Listo, modo claro activado.', alreadyDark: 'Ya está en modo oscuro.', alreadyLight: 'Ya está en modo claro.', en: 'Done, the page is now in English.', es: 'Listo, la página está en español.', alreadyLang: 'La página ya está en ese idioma.', section: 'Acá está la sección de {x}.', project: 'Abrí {x}.', cv: 'Descargando el CV ({x}).' },
    sectionNames: { top: 'inicio', projects: 'proyectos', about: 'sobre mí', skills: 'habilidades', experience: 'experiencia', education: 'formación', contact: 'contacto' },
    footer: 'Esta página cuenta visitas y clics de contacto, sin cookies.',
  },
}

// [what I can do, one plain sentence, the technologies]
export const skills = {
  en: [
    ['Web apps and APIs', 'The screens, the server and the database behind them. I can also fix or extend something you already have.', 'Python · FastAPI · PostgreSQL · React · JavaScript'],
    ['AI inside your product', 'Assistants that answer from your documents and show the source, speech to text, translation, and checks on what the AI writes.', 'LangGraph · LangChain · RAG · tool calling · Whisper · TTS'],
    ['Automations', 'Connecting the tools you already use, so that nobody has to repeat the same steps by hand.', 'n8n · Python · REST APIs · Docker'],
    ['Android apps', 'Native apps, including AI that runs on the phone itself, without internet.', 'Kotlin · Jetpack Compose · on-device AI'],
  ],
  es: [
    ['Aplicaciones web y APIs', 'Las pantallas, el servidor y la base de datos que hay detrás. También puedo arreglar o ampliar algo que ya tenés.', 'Python · FastAPI · PostgreSQL · React · JavaScript'],
    ['IA dentro de tu producto', 'Asistentes que responden con tus documentos y muestran la fuente, voz a texto, traducción y controles sobre lo que escribe la IA.', 'LangGraph · LangChain · RAG · tool calling · Whisper · TTS'],
    ['Automatizaciones', 'Conecto las herramientas que ya usás, para que nadie tenga que repetir los mismos pasos a mano.', 'n8n · Python · APIs REST · Docker'],
    ['Apps de Android', 'Apps nativas, incluso con IA que corre en el mismo teléfono, sin internet.', 'Kotlin · Jetpack Compose · IA en el dispositivo'],
  ],
}

export const projects = [
  {
    slug: 'glossub', name: 'GlosSub', accent: '#5a4bd0',
    image: { en: 'img/glossub/card-en.webp', es: 'img/glossub/card-es.webp' }, thumb: { en: 'img/glossub/gloss-en.webp', es: 'img/glossub/gloss-es.webp' }, imagePosition: 'left top',
    imageAlt: {
      en: 'GlosSub playing a scene at a train station. The Japanese subtitle is above its English translation, and each phrase has the same color in both languages',
      es: 'GlosSub reproduciendo una escena en una estación de tren. El subtítulo en japonés está sobre su traducción al español y cada frase tiene el mismo color en los dos idiomas',
    },
    hero: { en: 'img/glossub/watch-en.webp', es: 'img/glossub/watch-es.webp' },
    heroPhone: { en: 'img/glossub/card-en.webp', es: 'img/glossub/card-es.webp' }, // the full window is unreadable at phone width
    heroCaption: { en: 'GlosSub 2.2.1 playing a sample scene.', es: 'GlosSub 2.2.1 con una escena de ejemplo.' },
    gallery: [
      [{ en: 'img/glossub/gloss-en.webp', es: 'img/glossub/gloss-es.webp' }, { en: 'Click a word and the video stops to explain it', es: 'Hacés clic en una palabra y el video se detiene para explicarla' }],
      [{ en: 'img/glossub/words-en.webp', es: 'img/glossub/words-es.webp' }, { en: 'A saved word keeps the sentence where you found it', es: 'Cada palabra guardada conserva la frase donde la encontraste' }],
    ],
    galleryShape: 'wide',
    tags: ['Rust', 'Whisper', 'LLM', 'SQLite', 'FFmpeg', 'JavaScript'],
    links: [[{ en: 'See it on GitHub', es: 'Ver en GitHub' }, 'https://github.com/CatbearLang/GlosSub'], [{ en: 'Download', es: 'Descargar' }, 'https://github.com/CatbearLang/GlosSub/releases/latest']],
    en: {
      kind: 'Program for Windows, Mac and Linux · Open source',
      tagline: 'Learn a language with the videos you enjoy. GlosSub adds subtitles in two languages and uses colors to show you which word means what.',
      shows: 'I can take a product from zero to a public release, with downloads for three systems and automatic tests.',
      summary: 'You give it a video in the language you’re learning. It listens to the dialogue, translates it and plays the video with both versions on screen. If a word catches your eye, you click it and get an explanation.',
      story: ['Watching series is a good way to practice a language, but normal subtitles only tell you what was said. They don’t tell you which word meant what, and the order of the words changes so much between languages that it’s hard to guess.', 'GlosSub shows the original and the translation together, and gives each phrase the same color in both. In the picture, someone at a station tells a passenger where to change trains. The pink phrase, 乗り換えてください, is “please change trains”, and the yellow one, 次の駅で, is “at the next station”. You don’t need to know any grammar to see it.'],
      features: [
        ['Watch in two languages', 'See full sentences, or each phrase above its meaning. For Japanese, Chinese and Korean it also writes how the words sound, in our alphabet.'],
        ['Ask about any word', 'Click it and the video stops. A card tells you what it means in that scene and why it’s written that way, with another example.'],
        ['Keep what you learn', 'Save words to your own list and review them as flashcards, in GlosSub or in Anki, a popular study app.'],
        ['Go at your own pace', 'Repeat a line, pause after each one or slow the video down.'],
        ['Take the subtitles with you', 'Save them as a file for another video player, or export a copy of the video with the subtitles already in it.'],
      ],
      built: ['GlosSub is a personal project. For version 2 I rewrote it from scratch so that it’s a single program: you download it, open it and use it on your own computer, with no sign-up. The code is public, so anyone can use it, check it or improve it.'],
      note: 'To use it you need FFmpeg, a free video tool, and an AI for the translation: your ChatGPT, Claude or Gemini account, or a model on your own computer. The first time it transcribes a video, it downloads the speech recognition model (574 MB).',
      tech: {
        how: [
          'FFmpeg extracts the audio, a voice detector skips the silences and Whisper, a speech recognition model, writes down the dialogue. All of it happens on your computer. If you already have a subtitle file, GlosSub uses that instead.',
          'A first pass over the episode collects names, tone and recurring terms, so that a character isn’t called two different things halfway through.',
          'A language model (LLM) translates in batches of 25 lines, sees the lines around them and says which words correspond. The program checks each match against the text. If less than 85% of a batch ends up matched, it asks again only for the weak lines.',
          'The player and the exported files (ASS, SRT, VTT, JSON, MP4 and Anki cards) come from the same data.',
        ],
        decisions: [
          'A single executable written in Rust, with the server, the interface and the database (SQLite) inside. When idle it uses about 20 MB of memory.',
          'Video and audio never leave your computer. The translation service receives only text: the dialogue and the title or file name. With a local model, not even that goes out.',
          'You bring the AI. GlosSub runs the official ChatGPT, Claude or Gemini tools with your own session, or uses an API key, or a local model through Ollama.',
          'Finished work is saved along the way. If something fails in the middle, retrying picks up from there and doesn’t translate the same lines twice.',
        ],
        results: [
          'Version 2.2.1, published in December 2026 under the MIT license, with programs for Windows, Mac (Apple chip) and Linux.',
          '10 languages in any combination: Japanese, Korean, Chinese, Spanish, English, French, German, Portuguese, Italian and Russian.',
          'Automatic tests run on all three systems with every change. One of them uses the program in a real browser, from choosing the video to saving a word.',
        ],
        limits: [
          'The quality of the translation depends on the AI you choose.',
          'The interface is only in English for now.',
          'Next: ask before using a subscription, have you pick the AI service instead of choosing one automatically, and show a privacy notice inside the program.',
        ],
      },
    },
    es: {
      kind: 'Programa para Windows, Mac y Linux · Código abierto',
      tagline: 'Aprendé un idioma con los videos que te gustan. GlosSub les pone subtítulos en dos idiomas y usa colores para mostrarte qué palabra significa qué.',
      shows: 'Que puedo llevar un producto de cero a una versión pública, con descargas para tres sistemas y pruebas automáticas.',
      summary: 'Le das un video en el idioma que estás aprendiendo. El programa escucha el diálogo, lo traduce y reproduce el video con las dos versiones en pantalla. Si una palabra te llama la atención, le hacés clic y te la explica.',
      story: ['Mirar series es una buena forma de practicar un idioma, pero los subtítulos comunes solo te dicen qué se dijo. No te dicen qué palabra significaba qué, y el orden cambia tanto de un idioma a otro que cuesta adivinarlo.', 'GlosSub muestra el original y la traducción juntos, y le da a cada frase el mismo color en los dos. En la imagen, alguien de la estación le indica a una pasajera dónde cambiar de tren. La frase rosa, 乗り換えてください, es “cambie de tren”, y la amarilla, 次の駅で, es “en la próxima estación”. Se ve sin saber nada de gramática.'],
      features: [
        ['Mirar en dos idiomas', 'Podés ver frases completas o cada parte sobre su significado. En japonés, chino y coreano también escribe cómo suenan las palabras, con nuestro alfabeto.'],
        ['Preguntar por cualquier palabra', 'Le hacés clic y el video se detiene. Una tarjeta te cuenta qué significa en esa escena y por qué se escribe así, con otro ejemplo.'],
        ['Guardar lo que aprendés', 'Armás tu propia lista de palabras y las repasás con tarjetas, en GlosSub o en Anki, una app de estudio muy usada.'],
        ['Ir a tu ritmo', 'Repetís una línea, pausás después de cada una o bajás la velocidad del video.'],
        ['Llevarte los subtítulos', 'Los guardás en un archivo para usarlos en otro reproductor, o exportás una copia del video con los subtítulos ya puestos.'],
      ],
      built: ['GlosSub es un proyecto personal. Para la versión 2 lo reescribí desde cero para que fuera un solo programa: lo descargás, lo abrís y lo usás en tu computadora, sin registrarte. El código es público, así que cualquiera puede usarlo, revisarlo o mejorarlo.'],
      note: 'Para usarlo necesitás FFmpeg, una herramienta de video gratuita, y una IA que traduzca: tu cuenta de ChatGPT, Claude o Gemini, o un modelo en tu propia computadora. La primera vez que transcribe un video, descarga el modelo de reconocimiento de voz (574 MB).',
      tech: {
        how: [
          'FFmpeg extrae el audio, un detector de voz saltea los silencios y Whisper, un modelo de reconocimiento de voz, escribe el diálogo. Todo eso pasa en tu computadora. Si ya tenés un archivo de subtítulos, GlosSub usa ese.',
          'Una primera pasada por el episodio junta nombres, tono y términos que se repiten, para que un personaje no cambie de nombre a mitad de camino.',
          'Un modelo de lenguaje (LLM) traduce en grupos de 25 líneas, ve las líneas de alrededor e indica qué palabras se corresponden. El programa revisa cada relación contra el texto. Si menos del 85 % de un grupo queda relacionado, vuelve a preguntar solo por las líneas flojas.',
          'El reproductor y los archivos exportados (ASS, SRT, VTT, JSON, MP4 y tarjetas de Anki) salen de los mismos datos.',
        ],
        decisions: [
          'Un solo ejecutable escrito en Rust, con el servidor, la interfaz y la base de datos (SQLite) adentro. En reposo usa unos 20 MB de memoria.',
          'El video y el audio nunca salen de tu computadora. El servicio de traducción recibe solo texto: el diálogo y el título o nombre del archivo. Con un modelo local, ni siquiera eso sale.',
          'La IA la ponés vos. GlosSub usa las herramientas oficiales de ChatGPT, Claude o Gemini con tu sesión, una clave de API o un modelo local con Ollama.',
          'El trabajo terminado se va guardando. Si algo falla en el medio, al reintentar sigue desde ahí y no traduce dos veces las mismas líneas.',
        ],
        results: [
          'Versión 2.2.1, publicada en diciembre de 2026 con licencia MIT, con programas para Windows, Mac (chip de Apple) y Linux.',
          '10 idiomas en cualquier combinación: japonés, coreano, chino, español, inglés, francés, alemán, portugués, italiano y ruso.',
          'Las pruebas automáticas corren en los tres sistemas con cada cambio. Una de ellas usa el programa en un navegador real, desde elegir el video hasta guardar una palabra.',
        ],
        limits: [
          'La calidad de la traducción depende de la IA que elijas.',
          'La interfaz está solo en inglés por ahora.',
          'Lo que sigue: pedir permiso antes de usar una suscripción, que elijas vos el servicio de IA en lugar de que lo elija el programa, y mostrar un aviso de privacidad adentro.',
        ],
      },
    },
  },
  {
    slug: 'portfolio-assistant', name: 'Portfolio AI Assistant', accent: '#2563eb',
    cover: 'assistant', diagram: true, chatCta: true,
    tags: ['Python', 'FastAPI', 'LangGraph', 'RAG', 'MCP', 'FAISS', 'PostgreSQL + pgvector', 'React'],
    links: [[{ en: 'See the code on GitHub', es: 'Ver el código en GitHub' }, 'https://github.com/CatbearLang/portfolio']],
    en: {
      kind: 'Chat on this page · Public code',
      tagline: 'A chat that answers questions about my work, shows you where each answer comes from and can use this page for you.',
      shows: 'I can put an AI model into a product with sources, spending limits and tests.',
      summary: 'If you have two minutes and a specific question, you don’t need to read the whole site. Ask it. It answers only from my project documents, and when something isn’t there, it tells you.',
      story: ['People who hire have little time and specific questions: have they worked with this, what did they build, can I see it working? Finding out usually means reading page after page. A general chatbot would be faster, but when it doesn’t know something it may make it up.', 'This assistant has my project documents at hand. When you ask, it looks for the parts that talk about your question, writes a short answer with them and shows you which ones it used.'],
      features: [
        ['Ask in your own words', 'For example, “Is he available for remote work?” or “How does GlosSub work?”, in English or Spanish.'],
        ['Check the answer', 'Under each answer from the AI you can open the passages it used and the steps it followed.'],
        ['Tell it what to do', '“Open GlosSub”, “dark mode”, “download the CV”. You’ll see a cursor go to the button and press it.'],
      ],
      built: ['All of it: the chat, the server that answers, the search through the documents and the tests. It runs on free services, so keeping it online costs nothing. In exchange, each visitor can ask 8 questions of their own per day.'],
      tech: {
        how: [
          'The question reaches a Python server (FastAPI). There, an agent built with LangGraph decides whether to search the documents, use the page or decline. This way of answering, searching first and writing after, is known as RAG.',
          'The search combines exact words (BM25) with similarity of meaning (embeddings, in FAISS). So it finds a name like “GlosSub” as well as a question asked in any other way.',
          'The model can only use the passages it receives, and it has to cite them. A second call checks the answer against them. If it fails twice, the assistant says it doesn’t have that information.',
          'For actions on the page, the server accepts only the ones on a fixed list. Then the browser moves the cursor and presses the real button.',
        ],
        decisions: [
          'A free model (through OpenRouter) and a free server (Render). The daily quota is small, so the suggested questions have answers prepared in advance, and if the server doesn’t respond, a simpler search in the browser takes over and says so.',
          'The embeddings come from a small model on the same server, not from a paid service. Everything fits in 512 MB of memory: about 275 MB on the real server in December 2026.',
          'The model only proposes actions and the server decides. If someone hides an instruction in a question, the page still can’t do anything that isn’t on the list.',
          'Security came before new features. I reviewed the assistant looking for ways to break it, fixed what I found and left an automatic test for each problem. The most serious one: a single huge request could use up the server’s memory.',
          'Other AIs can read my documents through an MCP server, but it’s read-only and doesn’t use the model. So it can’t spend the questions of the people on this page.',
        ],
        results: [
          'Online on this page, with no monthly cost.',
          '155 automatic tests for the server and 39 for the page. They run on every change, without using the real AI.',
        ],
        limits: [
          'The protections against malicious instructions lower the risk but don’t remove it.',
          'It’s deliberately simple: a single agent that rephrases the search once and retries the answer once.',
          'Two parts are built and tested but not switched on here yet: search and figures in PostgreSQL (pgvector), and messages that go out only when the visitor approves them.',
        ],
      },
      evaluation: evaluation.en,
    },
    es: {
      kind: 'Chat en esta página · Código público',
      tagline: 'Un chat que responde preguntas sobre mi trabajo, te muestra de dónde sale cada respuesta y puede usar esta página por vos.',
      shows: 'Que puedo sumar un modelo de IA a un producto con fuentes, límites de gasto y pruebas.',
      summary: 'Si tenés dos minutos y una pregunta concreta, no hace falta que leas todo el sitio. Preguntale. Responde solo con los documentos de mis proyectos y, cuando algo no está ahí, te lo dice.',
      story: ['Quien contrata tiene poco tiempo y preguntas concretas: ¿trabajó con esto?, ¿qué hizo?, ¿lo puedo ver funcionando? Averiguarlo suele llevar varias páginas de lectura. Un chatbot general sería más rápido, pero cuando no sabe algo puede inventarlo.', 'Este asistente tiene a mano los documentos de mis proyectos. Cuando preguntás, busca las partes que hablan de eso, escribe una respuesta corta con ellas y te muestra cuáles usó.'],
      features: [
        ['Preguntar con tus palabras', 'Por ejemplo, “¿Está disponible para trabajar en remoto?” o “¿Cómo funciona GlosSub?”, en español o en inglés.'],
        ['Comprobar la respuesta', 'Debajo de cada respuesta de la IA podés abrir los fragmentos que usó y los pasos que siguió.'],
        ['Pedirle que haga algo', '“Abrí GlosSub”, “modo oscuro”, “descargá el CV”. Vas a ver un cursor que va hasta el botón y lo aprieta.'],
      ],
      built: ['Todo: el chat, el servidor que responde, la búsqueda en los documentos y las pruebas. Corre en servicios gratuitos, así que mantenerlo en línea no cuesta nada. A cambio, cada visitante puede hacer 8 preguntas propias por día.'],
      tech: {
        how: [
          'La pregunta llega a un servidor en Python (FastAPI). Ahí, un agente hecho con LangGraph decide si busca en los documentos, usa la página o rechaza el pedido. Esta forma de responder, primero buscar y después escribir, se conoce como RAG.',
          'La búsqueda combina palabras exactas (BM25) con parecido de significado (embeddings, en FAISS). Así encuentra tanto un nombre como “GlosSub” como una pregunta hecha de cualquier otra manera.',
          'El modelo solo puede usar los fragmentos que recibe y tiene que citarlos. Una segunda llamada revisa la respuesta contra ellos. Si falla dos veces, el asistente dice que no tiene esa información.',
          'Para las acciones en la página, el servidor acepta solo las de una lista fija. Después el navegador mueve el cursor y aprieta el botón real.',
        ],
        decisions: [
          'Un modelo gratuito (por OpenRouter) y un servidor gratuito (Render). La cuota diaria es chica, así que las preguntas sugeridas tienen respuestas preparadas de antemano y, si el servidor no responde, lo reemplaza una búsqueda más simple en el navegador, que lo avisa.',
          'Los embeddings salen de un modelo chico en el mismo servidor y no de un servicio pago. Todo entra en 512 MB de memoria: unos 275 MB en el servidor real en diciembre de 2026.',
          'El modelo solo propone acciones y el servidor decide. Si alguien esconde una instrucción en una pregunta, la página igual no puede hacer nada que no esté en la lista.',
          'La seguridad fue antes que las funciones nuevas. Revisé el asistente buscando cómo romperlo, corregí lo que encontré y dejé una prueba automática por cada problema. El más grave: un solo pedido enorme podía agotar la memoria del servidor.',
          'Otras IA pueden leer mis documentos por un servidor MCP, pero es de solo lectura y no usa el modelo. Así no puede gastar las preguntas de quienes están en esta página.',
        ],
        results: [
          'En línea en esta página, sin costo mensual.',
          '155 pruebas automáticas del servidor y 39 de la página. Corren con cada cambio, sin usar la IA real.',
        ],
        limits: [
          'Las protecciones contra instrucciones maliciosas bajan el riesgo, pero no lo eliminan.',
          'Es simple a propósito: un solo agente, que reformula la búsqueda una vez y reintenta la respuesta una vez.',
          'Hay dos partes hechas y probadas que todavía no están activadas acá: la búsqueda y los números en PostgreSQL (pgvector), y los mensajes que salen solo cuando el visitante los aprueba.',
        ],
      },
      evaluation: evaluation.es,
    },
  },
  {
    slug: 'elf-reader', name: 'ELF Reader', accent: '#16a34a',
    cover: 'reader', image: 'img/elf-reader/cover.webp',
    imageAlt: { en: 'ELF Reader banner with the app icon and the line Your books, narrated offline', es: 'Banner de ELF Reader con el ícono de la app y la frase Your books, narrated offline' },
    icon: 'img/elf-reader/icon.webp', imagePosition: 'left center',
    video: 'img/elf-reader/demo.mp4', poster: 'img/elf-reader/demo-poster.webp', videoShape: 'phone',
    videoAlt: { en: 'Screen recording: opening a book from the library and playing a chapter aloud', es: 'Grabación de pantalla: abrir un libro desde la biblioteca y escuchar un capítulo en voz alta' },
    gallery: [
      ['img/elf-reader/library.webp', { en: 'Library with imported books', es: 'Biblioteca con libros importados' }],
      ['img/elf-reader/reader.webp', { en: 'Reading view while the book is read aloud', es: 'Vista de lectura mientras el libro se lee en voz alta' }],
      ['img/elf-reader/voice.webp', { en: 'Voice and playback settings', es: 'Ajustes de voz y reproducción' }],
      ['img/elf-reader/ambience.webp', { en: 'Animated background and ambient sounds', es: 'Fondo animado y sonidos ambientales' }],
      ['img/elf-reader/gallery.webp', { en: 'Illustration gallery', es: 'Galería de ilustraciones' }],
    ],
    scenes: [
      ['img/elf-reader/scene-library.webp', { en: 'Library header: reading nook by the fire and rain', es: 'Encabezado de la biblioteca: rincón de lectura con chimenea y lluvia' }],
      ['img/elf-reader/scene-fireflies.webp', { en: 'Fireflies: moonlit pond from the porch', es: 'Luciérnagas: estanque a la luz de la luna desde el porche' }],
      ['img/elf-reader/scene-sakura.webp', { en: 'Cherry blossoms by the river', es: 'Cerezos junto al río' }],
      ['img/elf-reader/scene-campfire.webp', { en: 'Campfire under the stars', es: 'Fogata bajo las estrellas' }],
      ['img/elf-reader/scene-koi.webp', { en: 'Koi pond', es: 'Estanque de carpas' }],
      ['img/elf-reader/scene-lighthouse.webp', { en: 'Lighthouse at night', es: 'Faro nocturno' }],
      ['img/elf-reader/scene-lavender.webp', { en: 'Lavender field at dusk', es: 'Campo de lavanda al atardecer' }],
      ['img/elf-reader/scene-cloud-temple.webp', { en: 'Pavilion above the clouds', es: 'Pabellón entre nubes' }],
    ],
    tags: ['Kotlin', 'Jetpack Compose', 'Android', 'On-device TTS', 'NPU'],
    links: [],
    en: {
      kind: 'Android app · Personal project',
      tagline: 'An Android app that turns the books on your phone into audiobooks. It reads them aloud, even without internet.',
      shows: 'I can build a whole native app and run AI on the phone, with no server to pay for.',
      summary: 'Most books don’t have an audiobook. With ELF Reader you open the ones you already have, lock the phone and listen while you do something else.',
      story: ['Most of the books I want to read don’t have an audiobook. There are online services that read text with a good voice, but they need a connection and charge for the time you listen.', 'ELF Reader creates the voice on the phone itself. You can listen to a novel, a class document or a web page you saved, for as long as you like, on a plane or with no signal.'],
      features: [
        ['Listen to what you already have', 'It opens e-books (EPUB), PDF, Word, web pages (HTML) and plain text or Markdown files.'],
        ['Do something else meanwhile', 'It keeps reading with the screen locked, like a music app.'],
        ['Fall asleep listening', 'A timer stops the reading, and you can add animated backgrounds and sounds like rain.'],
        ['See the illustrations', 'The pictures in the book are collected in a gallery.'],
      ],
      built: ['It’s a personal project: I made the whole app, from opening the files to generating the voice and playing it in the background.'],
      note: 'The app and its code aren’t published. This page shows how it works.',
      tech: {
        how: [
          'It’s a native app, written in Kotlin with Jetpack Compose. It extracts the text from each of the six file types.',
          'The voice comes from Supertonic, a text-to-speech model that runs on the phone.',
        ],
        decisions: [
          'Voice on the phone instead of an online service: there’s no server to maintain, no cost per minute and no need for a connection.',
          'The voice model runs on the NPU, the phone’s chip for AI, instead of the main processor. That makes it faster and more efficient.',
        ],
        results: ['It reads six types of file aloud, entirely on the phone.', 'It works like an audiobook app, with background playback and a sleep timer.'],
        limits: ['PDFs need text you can select. It doesn’t read scanned pages.'],
      },
    },
    es: {
      kind: 'App de Android · Proyecto personal',
      tagline: 'Una app de Android que convierte los libros de tu teléfono en audiolibros. Te los lee en voz alta, incluso sin internet.',
      shows: 'Que puedo hacer una app nativa completa y correr IA en el teléfono, sin un servidor que pagar.',
      summary: 'La mayoría de los libros no tiene audiolibro. Con ELF Reader abrís los que ya tenés, bloqueás el teléfono y escuchás mientras hacés otra cosa.',
      story: ['La mayoría de los libros que quiero leer no tiene audiolibro. Hay servicios en internet que leen texto con buena voz, pero necesitan conexión y cobran por el tiempo que escuchás.', 'ELF Reader crea la voz en el mismo teléfono. Podés escuchar una novela, un apunte de clase o una página web que guardaste, todo el tiempo que quieras, en un avión o sin señal.'],
      features: [
        ['Escuchar lo que ya tenés', 'Abre libros electrónicos (EPUB), PDF, Word, páginas web (HTML) y archivos de texto o Markdown.'],
        ['Hacer otra cosa mientras tanto', 'Sigue leyendo con la pantalla bloqueada, como una app de música.'],
        ['Dormirte escuchando', 'Un temporizador detiene la lectura, y podés sumar fondos animados y sonidos como la lluvia.'],
        ['Ver las ilustraciones', 'Junta las imágenes del libro en una galería.'],
      ],
      built: ['Es un proyecto personal: hice la app completa, desde abrir los archivos hasta generar la voz y reproducirla en segundo plano.'],
      note: 'La app y su código no están publicados. Esta página muestra cómo funciona.',
      tech: {
        how: [
          'Es una app nativa, escrita en Kotlin con Jetpack Compose. Extrae el texto de cada uno de los seis tipos de archivo.',
          'La voz sale de Supertonic, un modelo de texto a voz que corre en el teléfono.',
        ],
        decisions: [
          'La voz en el teléfono y no en un servicio en línea: no hay servidor que mantener, no hay costo por minuto y no hace falta conexión.',
          'El modelo de voz usa la NPU, el chip del teléfono para IA, y no el procesador principal. Así es más rápido y eficiente.',
        ],
        results: ['Lee seis tipos de archivo en voz alta, todo en el teléfono.', 'Funciona como una app de audiolibros, con reproducción en segundo plano y temporizador para dormir.'],
        limits: ['Los PDF necesitan texto que se pueda seleccionar. No lee páginas escaneadas.'],
      },
    },
  },
  {
    slug: 'codex-stickman-pipeline', minor: true, name: 'Codex Stickman Pipeline', accent: '#7c5cff',
    image: 'img/stickman-thumb.webp', video: 'img/stickman-demo.mp4', poster: 'img/stickman-thumb.webp',
    videoAlt: { en: 'Part of a video made by the tool, explaining how a paper airplane glides', es: 'Parte de un video hecho por la herramienta, que explica cómo planea un avión de papel' },
    imageAlt: { en: 'Frame of a video made by the tool: a stick figure throws a paper airplane under the title Why it glides', es: 'Cuadro de un video hecho por la herramienta: un muñeco de palitos lanza un avión de papel bajo el título Why it glides' },
    heroCaption: { en: 'Part of a video made by the tool: how a paper airplane glides.', es: 'Parte de un video hecho por la herramienta: cómo planea un avión de papel.' },
    tags: ['Python', 'LLM', 'TTS', 'FFmpeg', 'pytest'],
    links: [[{ en: 'See it on GitHub', es: 'Ver en GitHub' }, 'https://github.com/CatbearLang/codex-stickman-pipeline']],
    en: {
      kind: 'Command-line tool · Open source',
      tagline: 'You type a topic and get a finished video that explains it, with a script, a voice, drawings and music.',
      shows: 'I can automate a long process and keep its cost under control.',
      summary: 'It makes the kind of video where stick figures explain an idea. It does the whole job, from the script to the final edit, and never spends more than the limit you set.',
      story: ['Videos where simple drawings explain an idea take hours to make by hand. Someone has to write the script, record the voice, make a new drawing every few seconds, match everything up and edit it. Most of that work is the same every time.', 'With this tool you write one line, for example “how a paper airplane glides”, and one command does the rest. At the end you have the video in high definition (1080p), a cover image and the text to publish it.'],
      features: [
        ['Go from a topic to a video', 'You can also give it a list of topics, and it makes one video after another.'],
        ['Control the spending', 'You set how many images it can pay for. When it reaches the limit, it stops.'],
        ['Continue after a problem', 'If the computer shuts down halfway, it picks up where it left off without paying twice.'],
        ['Try it for free', 'There’s a demo that makes a sample video without any account.'],
      ],
      built: ['I designed and built it, and published the code so anyone can use it.'],
      tech: {
        how: [
          'A language model (LLM) writes the script in a fixed format. The program checks its rhythm and length before anything paid runs.',
          'A synthetic voice narrates each scene. The exact moment of each word decides when the next drawing appears, about one every 12 seconds.',
          'The drawings are generated in one batch and saved, so that they can be reused.',
          'FFmpeg puts the video together with camera movement, transitions, effects and music that goes down when the voice speaks. A last step checks the result.',
        ],
        decisions: [
          'It spends nothing unless you say so with --live. Each image is written down in a ledger before it’s requested, so two runs at the same time can’t go over the limit.',
          'Each stage can be repeated on its own and reuses what’s already done.',
          'Voice and image services are interchangeable: adding one means writing one class. The tests use fake versions.',
          'When something went wrong in a real run, I turned it into an automatic check.',
        ],
        results: ['94 tests that run without internet or paid accounts. One of them has two runs compete for the same budget.', 'Each run delivers the video in 1080p and 480p, a cover image, a description and a technical report.'],
        limits: ['Next: vertical video, more voice and image services, and a small web panel.'],
      },
    },
    es: {
      kind: 'Herramienta de línea de comandos · Código abierto',
      tagline: 'Escribís un tema y recibís un video terminado que lo explica, con guion, voz, dibujos y música.',
      shows: 'Que puedo automatizar un proceso largo y mantener su costo bajo control.',
      summary: 'Hace esos videos donde unos muñecos de palitos explican una idea. Se encarga de todo, desde el guion hasta la edición final, y nunca gasta más que el límite que le ponés.',
      story: ['Los videos que explican una idea con dibujos simples llevan horas de trabajo a mano. Hay que escribir el guion, grabar la voz, hacer un dibujo nuevo cada pocos segundos, sincronizar todo y editarlo. Casi todo ese trabajo es igual cada vez.', 'Con esta herramienta escribís una línea, por ejemplo “cómo planea un avión de papel”, y un solo comando hace el resto. Al final tenés el video en alta definición (1080p), una imagen de portada y el texto para publicarlo.'],
      features: [
        ['Pasar de un tema a un video', 'También podés darle una lista de temas, y hace un video tras otro.'],
        ['Controlar el gasto', 'Vos decidís cuántas imágenes puede pagar. Cuando llega al límite, se detiene.'],
        ['Seguir después de un problema', 'Si la computadora se apaga a la mitad, retoma donde quedó sin pagar dos veces.'],
        ['Probarla gratis', 'Hay una demo que hace un video de muestra sin ninguna cuenta.'],
      ],
      built: ['La diseñé y la construí, y publiqué el código para que cualquiera pueda usarla.'],
      tech: {
        how: [
          'Un modelo de lenguaje (LLM) escribe el guion en un formato fijo. El programa revisa el ritmo y la extensión antes de usar cualquier servicio pago.',
          'Una voz sintética narra cada escena. El momento exacto de cada palabra decide cuándo aparece el próximo dibujo, uno cada 12 segundos más o menos.',
          'Los dibujos se generan en un solo grupo y se guardan para poder reutilizarlos.',
          'FFmpeg arma el video con movimiento de cámara, transiciones, efectos y una música que baja cuando habla la voz. Un último paso revisa el resultado.',
        ],
        decisions: [
          'No gasta nada si no se lo indicás con --live. Cada imagen se anota en un registro antes de pedirla, así dos ejecuciones a la vez no pueden pasarse del límite.',
          'Cada etapa se puede repetir sola y reutiliza lo que ya está hecho.',
          'Los servicios de voz y de imágenes son intercambiables: sumar uno es escribir una clase. Las pruebas usan versiones simuladas.',
          'Cuando algo salió mal en una ejecución real, lo convertí en un control automático.',
        ],
        results: ['94 pruebas que corren sin internet ni cuentas pagas. En una de ellas, dos ejecuciones compiten por el mismo presupuesto.', 'Cada ejecución entrega el video en 1080p y 480p, una imagen de portada, una descripción y un reporte técnico.'],
        limits: ['Lo que sigue: video vertical, más servicios de voz e imágenes y un panel web chico.'],
      },
    },
  },
  {
    slug: 'arcane-knockout', minor: true, name: 'Arcane Knockout', accent: '#f97316',
    image: 'img/arcane-knockout-unity-poster.jpg',
    imageAlt: { en: 'Arcane Knockout seen from above: two characters facing each other on a grassy island', es: 'Arcane Knockout visto desde arriba: dos personajes frente a frente en una isla con pasto' },
    video: 'img/arcane-knockout-unity.mp4',
    videoAlt: { en: 'Gameplay recording of Arcane Knockout', es: 'Grabación de una partida de Arcane Knockout' },
    tags: ['Unity 6', 'C#', 'Unity Netcode', 'Multiplayer'],
    links: [[{ en: 'Play on itch.io', es: 'Jugar en itch.io' }, 'https://catbeardark.itch.io/arcane-knockout']],
    en: {
      kind: 'Online game for Windows · Personal project',
      tagline: 'An online game where wizards push each other into the lava with spells. The last one standing wins.',
      shows: 'I can work on a large codebase, with online play in real time.',
      summary: 'Nobody has a health bar. Each hit sends you flying farther than the one before, and the ground falls away as the match goes on. You can play with friends or against the computer.',
      story: ['It’s inspired by Warlock, a map that players made for Warcraft III. There’s no life to lose here. Each spell that hits you makes you more unstable, and the next one throws you farther.', 'Meanwhile the arena breaks up and drops into the lava, so there’s less and less room. Between rounds you spend gold in a shop.'],
      features: [
        ['Play with others', 'Over the internet or on the same local network.'],
        ['Play alone', 'The computer’s wizards have different personalities. They move around the arena and buy things between rounds too.'],
        ['Use the elements', 'Spells belong to different elements. They clash with each other and can leave effects on your opponent.'],
      ],
      built: ['The code and the rules of the game: combat, computer-controlled wizards, the shop, online play and the collapsing arena. The art, textures and 3D models were made with generative AI.'],
      tech: {
        how: [
          'It’s written in C# with Unity 6: match flow, combat, spells, effects, the shop, titles and progress.',
          'For online play (Unity Netcode), the game sends the state of the match in snapshots and keeps a history of them. It finds rooms on the local network and uses a relay to connect players over the internet.',
          'A map of the platforms and a planner decide how the ground falls in each match.',
        ],
        decisions: ['I built it with AI programming agents, with written decisions and notes for each version. Every change was specified, made and then checked.', 'I moved it to Unity 6 from an earlier prototype.'],
        results: ['Version 0.0.9 for Windows, from October 2026, playable on itch.io.', 'About 410 types (classes and similar) organized by area: combat, network, arena, interface, sound and more.'],
        limits: ['3D modeling and scene design weren’t part of my work.'],
      },
    },
    es: {
      kind: 'Juego en línea para Windows · Proyecto personal',
      tagline: 'Un juego en línea donde los magos se empujan a la lava con hechizos. Gana el último que queda en pie.',
      shows: 'Que puedo trabajar en un código grande, con juego en línea en tiempo real.',
      summary: 'Nadie tiene barra de vida. Cada golpe te lanza más lejos que el anterior, y el suelo se va cayendo a medida que avanza la partida. Se puede jugar con amigos o contra la computadora.',
      story: ['Está inspirado en Warlock, un mapa que hicieron los jugadores de Warcraft III. Acá no hay vida que perder. Cada hechizo que te pega te deja más inestable, y el siguiente te lanza más lejos.', 'Mientras tanto, la arena se rompe y cae a la lava, así que cada vez hay menos lugar. Entre rondas gastás oro en una tienda.'],
      features: [
        ['Jugar con otras personas', 'Por internet o en la misma red local.'],
        ['Jugar en solitario', 'Los magos de la computadora tienen distintas personalidades. También se mueven por la arena y compran cosas entre rondas.'],
        ['Usar los elementos', 'Los hechizos son de distintos elementos. Chocan entre sí y pueden dejar efectos en el rival.'],
      ],
      built: ['El código y las reglas del juego: el combate, los magos que maneja la computadora, la tienda, el juego en línea y la arena que se derrumba. El arte, las texturas y los modelos 3D se hicieron con IA generativa.'],
      tech: {
        how: [
          'Está escrito en C# con Unity 6: el desarrollo de la partida, el combate, los hechizos, los efectos, la tienda, los títulos y el progreso.',
          'Para jugar en línea (Unity Netcode), el juego manda el estado de la partida en capturas sucesivas y guarda un historial. Encuentra salas en la red local y usa un servidor intermediario para conectar a los jugadores por internet.',
          'Un mapa de las plataformas y un planificador deciden cómo cae el suelo en cada partida.',
        ],
        decisions: ['Lo hice con agentes de programación con IA, con decisiones escritas y notas de cada versión. Cada cambio se especificó, se hizo y después se comprobó.', 'Lo pasé a Unity 6 desde un prototipo anterior.'],
        results: ['Versión 0.0.9 para Windows, de octubre de 2026, que se puede jugar en itch.io.', 'Unos 410 tipos (clases y similares) organizados por área: combate, red, arena, interfaz, sonido y más.'],
        limits: ['El modelado 3D y el diseño de escenas no fueron parte de mi trabajo.'],
      },
    },
  },
]

export const experience = {
  en: [
    ['Freelance full-stack developer', '2023 to today', 'I build and maintain web apps for small businesses. I start from what the client needs, plan the data, build the screens and the server, and stay after delivery to fix problems and add improvements.', 'React · backend APIs · PostgreSQL'],
    ['IT support at Vinader Computación', '2017', 'I installed and repaired computers and programs for customers.', ''],
    ['Cashier at Casa Jorge', '5 years', 'Customer service, payments and closing the register each day.', ''],
  ],
  es: [
    ['Desarrollo full-stack freelance', '2023 a hoy', 'Hago y mantengo aplicaciones web para pequeñas empresas. Parto de lo que necesita el cliente, planifico los datos, hago las pantallas y el servidor, y sigo después de la entrega para corregir problemas y sumar mejoras.', 'React · APIs de backend · PostgreSQL'],
    ['Soporte técnico en Vinader Computación', '2017', 'Instalaba y reparaba computadoras y programas para clientes.', ''],
    ['Caja en Casa Jorge', '5 años', 'Atención al cliente, cobros y cierre diario de caja.', ''],
  ],
}
export const education = {
  en: [['Informatics Engineering', 'Working on my thesis', 'Faculty of Engineering, Universidad Nacional de Itapúa (FIUNI), Paraguay'], ['Technical high school diploma in Informatics', '2015 to 2017', 'Distinguished Student in 2016 and 2017']],
  es: [['Ingeniería en Informática', 'En etapa de tesis', 'Facultad de Ingeniería, Universidad Nacional de Itapúa (FIUNI), Paraguay'], ['Bachillerato Técnico en Informática', '2015 a 2017', 'Alumno Distinguido en 2016 y 2017']],
}
