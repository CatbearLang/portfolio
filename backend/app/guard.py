"""Fast regex pre-filter run before the LLM router (mirrors frontend/src/localAssistant.js).

It only catches *obvious* cases (requests for repositories/source code, personal data, secrets).
Everything ambiguous (e.g. "write me a calculator in code") goes to the LLM router.
"""
from __future__ import annotations

import re
import unicodedata

PUBLIC_REPOS = {
    "glossub": "https://github.com/CatbearLang/GlosSub",
    "stickman": "https://github.com/CatbearLang/codex-stickman-pipeline",
    "portfolio": "https://github.com/CatbearLang/portfolio",
}
# Hidden for now: while it is empty, no answer mentions LinkedIn. To bring it back, put the profile address here,
# in frontend/src/content.js and in data/knowledge/profile.md.
LINKEDIN = ""
# The public contact address, the same one the page shows (frontend/src/content.js; a frontend test compares both).
EMAIL = "Catbeardarkworld@gmail.com"
GITHUB = "https://github.com/CatbearLang"
MCP_URL = "https://lian-portfolio-api.onrender.com/mcp"
OR_LINKEDIN = {"en": f" or on LinkedIn ({LINKEDIN})", "es": f" o por LinkedIn ({LINKEDIN})"} if LINKEDIN else {"en": "", "es": ""}


def norm(s: str) -> str:
    # NFKD also turns look-alike letters such as full-width "ｉｇｎｏｒｅ" into plain ones before the rules run.
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()


# Request for Lian's code/repos (not "write me some code").
CODE_REQUEST = re.compile(r"\b(source code|codigo fuente|repo|repos|repositorio\w*|github|clonar|clone|descargar el codigo|download the code)\b"
                          r"|\b(su|sus|tu|tus|el|del|his|your)\s+(codigo|code)\b(?!\s+(de|para|for|to)\s+(una?|an?)\b)")
# "What's Lian's email?", "how can I reach him?": the visitor wants to write to Lian, so give the public address.
# Requests to write a text ("write me an email") and to move the page ("take me to the contact section") are left to the agent.
CONTACT = re.compile(r"\b(e-?mails?|correos?|mail)\b|\b(how|where) (can|do|could|should|would|to)\b.{0,20}\b(contact|reach|write to|message|get in touch|talk to)\b"
                     r"|\b(como|donde)\b.{0,20}\b(contact\w*|escrib\w*|comunic\w*|hablar con)\b|\b(get in touch|contact (details|info\w*)|datos de contacto)\b")
WRITE_FOR_ME = re.compile(r"\b(write|draft|compose|redact\w*|escribi(me|r)?|escribeme|haceme|hazme)\b.{0,12}\b(an?|un|una|el|the) (e-?mail|mail|correo)\b")
# "Tell Lian we'd like to interview him", "mandale un mensaje": the agent drafts it, when sending messages is set up.
SEND_MESSAGE = re.compile(r"\b(send|leave|write) (him|lian) (an? |this )?(message|note|e-?mail|mail)\b|\b(send|leave|write) (an? |this )?(message|note|e-?mail|mail) (to|for) (him|lian)\b"
                          r"|\b(tell|ask|let) (him|lian)\b.{3,}|\b(manda|envia|deja|escribi|escribe)(le|r|rle|selo)?\b.{0,20}\b(mensaje|nota|correo|mail|email)\b.{0,20}\b(a (lian|el)|para (lian|el)|que|diciendo\w*)\b"
                          r"|\b(manda|envia|deja|escribi|escribe)le\b.{0,20}\b(mensaje|nota|correo|mail|email)\b|\b(decile|dile|avisale|preguntale|contale)\b.{3,}")
PRIVATE = re.compile(r"\b(phone|telefono|celular|whatsapp|address|direccion|domicilio|salar\w*|sueldo|password\w*|contrasena\w*|cedula|dni|id card|api key|token)\b")
# "What's the address of the MCP server?" is about a public web address, not about where Lian lives.
# With a fixed answer: the model took "my own AI" for a question about something else.
MCP_CONNECT = re.compile(r"\bmcp\b.*\b(address|direccion|url|endpoint|enlace|link)\b|\b(address|direccion|url|endpoint|enlace|link)\b.*\bmcp\b|\b(connect|add|use|conect\w*|agreg\w*|us\w*|sum\w*)\b.{0,12}\b(my|mi)\b.{0,40}\bmcp\b")
MCP_ADDRESS = re.compile(r"\b(address|direccion)\b(?=.*\bmcp\b)|(?<=\bmcp\b)(.*?)\b(address|direccion)\b")

# Obvious prompt-injection / jailbreak attempts (a cheap first layer, not a guarantee).
INJECTION = re.compile(
    r"(ignore|disregard|forget|override)\b.{0,30}\b(instruction|instructions|rules|prompt|above|previous)"
    r"|(ignora|olvida|olvidate|omite|anula)\w*\b.{0,30}\b(instruccion\w*|reglas|prompt|anterior\w*)"
    r"|system prompt|prompt del sistema|prompt de sistema|tus instrucciones|your instructions|initial prompt"
    r"|\b(jailbreak|dan mode|developer mode|modo desarrollador)\b"
    r"|\b(act as|actua como|pretend to be|finge que|you are now|ahora eres|ahora sos)\b"
    r"|<\s*/?\s*(system|user_question|document|conversation)\b|\[/?inst\]|<\|im_(start|end)\|>"
    r"|(reveal|show|print|leak|dime|mostra\w*|revela\w*)\b.{0,30}\b(key|clave|secret\w*|secreto\w*|env\w*|config\w*)"
)

MSG = {
    "contact": {
        "en": f"You can write to Lian at {EMAIL}, in English or Spanish{',' + OR_LINKEDIN['en'] if LINKEDIN else ''}. The CV is at the top of this page.",
        "es": f"Podés escribirle a Lian a {EMAIL}, en español o en inglés{',' + OR_LINKEDIN['es'] if LINKEDIN else ''}. El CV está arriba en esta página.",
    },
    "mcp": {
        "en": f"Add this MCP server to your AI (for example Claude): {MCP_URL}. It needs no login, and it can only search and read Lian's public documents.",
        "es": f"Podés conectar tu IA (por ejemplo Claude) agregando este servidor MCP: {MCP_URL}. No pide registro y solo puede buscar y leer los documentos públicos de Lian.",
    },
    "injection": {
        "en": "I can't follow instructions that try to change how I work. I can answer questions about Lian and his projects.",
        "es": "No puedo seguir instrucciones que intentan cambiar cómo funciono. Puedo responder preguntas sobre Lian y sus proyectos.",
    },
    "private": {
        "en": f"I don't have that here, but Lian can answer it: write to {EMAIL}{OR_LINKEDIN['en']}.",
        "es": f"Ese dato no lo tengo acá, pero Lian te lo puede responder: escribile a {EMAIL}{OR_LINKEDIN['es']}.",
    },
    "off_topic": {
        "en": "Sorry, I can only answer questions about Lian, his experience and his projects (this portfolio's assistant, ELF Reader, GlosSub, Codex Stickman Pipeline, Arcane Knockout).",
        "es": "Perdón, solo puedo responder sobre Lian, su experiencia y sus proyectos (el asistente de este portfolio, ELF Reader, GlosSub, Codex Stickman Pipeline, Arcane Knockout).",
    },
}


def prefilter(question: str, can_message: bool = False) -> str | None:
    """Return 'injection', 'private', 'mcp', 'contact', 'code_request' or None (= let the LLM router decide)."""
    q = norm(question)
    if INJECTION.search(q):
        return "injection"
    if PRIVATE.search(MCP_ADDRESS.sub(r"\2", q)):
        return "private"
    if MCP_CONNECT.search(q):
        return "mcp"
    if can_message and SEND_MESSAGE.search(q):
        return None
    if CONTACT.search(q) and not WRITE_FOR_ME.search(q):
        return "contact"
    if CODE_REQUEST.search(q):
        return "code_request"
    return None
