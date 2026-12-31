// Text of the monitoring page.
export const monitor = {
  en: {
    title: 'Assistant monitoring', link: 'See how it is doing right now', back: 'About the assistant',
    lead: 'How the assistant on this site is doing with real questions: how long it takes, how often it fails, what it spends and how many answers it can back with a source.',
    loading: 'Asking the server…', down: 'The assistant’s server isn’t answering right now. It runs on a free service that sleeps when nobody uses it: try again in a minute.', retry: 'Try again',
    collecting: n => `There aren’t enough questions yet. The figures appear from ${n} real questions in 30 days: with fewer, a percentage says nothing, and it could tell what a single visitor did.`,
    period: (d, s) => `Last ${d} days, since ${s}. Updated every minute.`,
    tiles: { p50: ['Usual time to answer', s => `Half of the questions take less. 95% take less than ${s}.`], sourced: ['Answered with a source', 'Of the questions about Lian. The rest got “I don’t have that information”.'], errors: ['Failed questions', 'The AI provider or the server failed.'], cost: ['Spent on AI', 'As reported by the provider. The site uses a free model.'], calls: ['Model calls per question', t => `About ${t} tokens per question.`], questions: ['Questions to the AI', (c, l) => `Apart from ${c} that got a saved answer and ${l} stopped by a limit.`], mcp: ['Queries from other AIs (MCP)', 'They read the documents and don’t use the model.'] },
    unknown: 'No data', memory: 'These figures are kept in memory and start again when the server restarts.',
    storedTitle: 'What it stores', stored: ['For each question: the day, how it ended, the time it took, model calls, tokens and cost.', 'It doesn’t store the question, the answer, the time of day, your address or anything else about you.'],
    missingTitle: 'What these figures don’t say', missing: ['“With a source” means a second AI call compared the answer with the passages. That call can be wrong.', 'They don’t measure whether the answer was useful.', 'They only count questions that reached the server. If it’s asleep, a simpler search in your browser answers and isn’t counted.'],
    mcpTitle: 'Ask from your own AI', mcp: 'If you use Claude or another assistant that accepts MCP servers, add this address. It can search and read my public documents, and nothing else.', copy: 'Copy', copied: 'Copied',
  },
  es: {
    title: 'Monitoreo del asistente', link: 'Ver cómo está funcionando ahora', back: 'Sobre el asistente',
    lead: 'Cómo le va al asistente de este sitio con preguntas reales: cuánto tarda, cuántas veces falla, cuánto gasta y cuántas respuestas puede respaldar con una fuente.',
    loading: 'Consultando al servidor…', down: 'El servidor del asistente no responde en este momento. Está en un servicio gratuito que se duerme cuando nadie lo usa: probá de nuevo en un minuto.', retry: 'Probar de nuevo',
    collecting: n => `Todavía no hay suficientes preguntas. Los números aparecen a partir de ${n} preguntas reales en 30 días: con menos, un porcentaje no dice nada y podría contar lo que hizo un solo visitante.`,
    period: (d, s) => `Últimos ${d} días, desde el ${s}. Se actualiza cada minuto.`,
    tiles: { p50: ['Tiempo habitual de respuesta', s => `La mitad de las preguntas tarda menos. El 95 % tarda menos de ${s}.`], sourced: ['Respondidas con fuente', 'De las preguntas sobre Lian. En las demás dijo “No tengo esa información”.'], errors: ['Preguntas que fallaron', 'Falló el proveedor de IA o el servidor.'], cost: ['Gasto en IA', 'Según informa el proveedor. El sitio usa un modelo gratuito.'], calls: ['Llamadas al modelo por pregunta', t => `Unos ${t} tokens por pregunta.`], questions: ['Preguntas a la IA', (c, l) => `Aparte de ${c} con una respuesta ya guardada y ${l} frenadas por un límite.`], mcp: ['Consultas desde otras IA (MCP)', 'Leen los documentos y no usan el modelo.'] },
    unknown: 'Sin datos', memory: 'Estos números se guardan en memoria y empiezan de nuevo cuando el servidor se reinicia.',
    storedTitle: 'Qué guarda', stored: ['De cada pregunta: el día, cómo terminó, cuánto tardó, las llamadas al modelo, los tokens y el costo.', 'No guarda la pregunta, la respuesta, la hora, tu dirección ni ningún otro dato tuyo.'],
    missingTitle: 'Qué no dicen estos números', missing: ['“Con fuente” quiere decir que una segunda llamada a la IA comparó la respuesta con los fragmentos. Esa llamada se puede equivocar.', 'No miden si la respuesta fue útil.', 'Solo cuentan las preguntas que llegaron al servidor. Si está dormido, responde una búsqueda más simple en tu navegador, que no se cuenta.'],
    mcpTitle: 'Consultalo desde tu propia IA', mcp: 'Si usás Claude u otro asistente que acepte servidores MCP, agregá esta dirección. Puede buscar y leer mis documentos públicos, y nada más.', copy: 'Copiar', copied: 'Copiada',
  },
}
