"""FastAPI entrypoint: POST /api/chat, POST /api/visit, GET /api/health."""
from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager
from functools import lru_cache
from typing import Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from .config import BASE, Settings
from .graph import build_graph
from .kb import KnowledgeBase, make_embedder
from .limits import MSG as LIMIT_MSG, AnswerCache, DailyCap, Quotas, Window, client_ip, visitor_key
from .llm import make_llm
from .security import Harden, RedactingFormatter

MAX_Q = 300          # visible limit for questions
MAX_TURNS = 6        # history turns kept
MAX_TURN_CHARS = 500  # each history turn truncated

settings = Settings()
log = logging.getLogger("portfolio")
_handler = logging.StreamHandler()
_handler.setFormatter(RedactingFormatter("%(asctime)s %(levelname)s %(name)s: %(message)s", lambda: (settings.llm_api_key,)))
logging.basicConfig(level=logging.INFO, handlers=[_handler], force=True)


class _QuietAccessLog(logging.Filter):
    """Keep the keep-awake pings and the visit counter out of the access log: they are noise there, and it stores IPs."""

    def filter(self, record: logging.LogRecord) -> bool:
        return not any(p in record.getMessage() for p in ("/api/health", "/api/visit"))


logging.getLogger("uvicorn.access").addFilter(_QuietAccessLog())


@asynccontextmanager
async def lifespan(_app):
    # Load the embedding model + index at boot, not on the first visitor request.
    try:
        get_graph()
    except Exception:
        log.exception("graph warm-up failed")
    yield


# No interactive docs: the contract is in the public repository, and the page is one less thing to serve.
app = FastAPI(title="Lian Yang portfolio assistant", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["GET", "POST"], allow_headers=["content-type"])
app.add_middleware(Harden)  # added last, so it runs first
quotas = Quotas(per_ip_day=int(os.getenv("IP_DAILY", "8")), burst=int(os.getenv("IP_BURST", "3")),
                global_day=int(os.getenv("GLOBAL_DAILY", "40")))
visit_cap = DailyCap(int(os.getenv("VISITS_DAILY", "2000")))  # keeps a script from flooding the log
visit_window = Window(int(os.getenv("VISITS_PER_MINUTE", "20")))
cache = AnswerCache(BASE / "data" / "suggested.json")


class Turn(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    text: str = Field(max_length=5000)


class ChatIn(BaseModel):
    question: str = Field(min_length=2, max_length=2000)  # >MAX_Q gets a polite message, not a 422
    lang: str = Field(default="en", pattern="^(en|es)$")
    history: list[Turn] = Field(default_factory=list, max_length=40)


class Visit(BaseModel):
    """An anonymous count: which page, in which language, from which site, and whether a contact link was used."""
    event: Literal["view", "email", "copy_email", "linkedin", "github", "cv"]
    page: str = Field(default="home", pattern=r"^[a-z0-9-]{1,40}$")
    lang: Literal["en", "es"] = "en"
    ref: str = Field(default="", pattern=r"^[a-z0-9.-]{0,80}$")  # host only, never the full address


class Source(BaseModel):
    id: int
    source: str
    title: str
    snippet: str = ""
    score: float = 0.0


class Step(BaseModel):
    node: str
    detail: str
    hits: list[dict] = []


class Action(BaseModel):
    type: Literal["set_theme", "set_language", "go_to_section", "open_project", "download_cv"]
    value: str


class ChatOut(BaseModel):
    answer: str
    sources: list[Source]
    actions: list[Action] = []  # whitelisted page actions; the browser executes them
    trace: list[Step] = []
    cached: str | None = None   # "suggested" | "lru" | None
    limited: str | None = None  # quota reason, if refused


STATE: dict = {}


@lru_cache
def get_graph():
    emb = make_embedder(settings.embedder, settings.embed_model)
    STATE["embedder"] = f"{type(emb).__name__}" + (f" ({settings.embed_model})" if type(emb).__name__ == "Model2VecEmbedder" else "")
    log.info("embedder ready: %s", STATE["embedder"])
    kb = KnowledgeBase.from_dir(settings.knowledge_dir, emb)
    llm = make_llm(settings.llm_provider, settings.llm_base_url, settings.llm_api_key, settings.llm_model)
    return build_graph(kb, llm, settings.top_k, settings.min_score, settings.skip_grade_score)


def run_graph(question: str, lang: str, history: list[dict]) -> dict:
    out = get_graph().invoke({"question": question, "lang": lang, "history": history})
    return {"answer": out["answer"], "trace": out.get("trace", []), "actions": out.get("actions", []),
            "sources": [{"id": s["id"], "source": s["source"], "title": s["title"], "snippet": s["text"][:400], "score": s.get("score", 0)}
                        for s in out.get("sources", [])]}


def notice(kind: str, lang: str, node: str, **fmt) -> ChatOut:
    return ChatOut(answer=LIMIT_MSG[kind][lang].format(**fmt), sources=[], limited=kind,
                   trace=[Step(node=node, detail=kind)])


@app.get("/api/health")
def health():
    return {"ok": True, "provider": settings.llm_provider, "graph": "prefilter>generate_query_or_respond>(tools>grade_documents(>rewrite_question)>answer>check | ui_action)", "embeddings": STATE.get("embedder", "not loaded"),
            "memory": True, "max_question": MAX_Q, "suggested": len(cache.suggested)}


def visitor(request: Request) -> str:
    """Key for the per-visitor limits. Kept in memory only; the log says which header it came from, never the address."""
    ip, via = client_ip(request.headers, request.client.host if request.client else None,
                        settings.client_ip_headers, settings.trusted_proxy_hops)
    if via not in STATE.setdefault("ip_sources", set()):
        STATE["ip_sources"].add(via)
        log.info("client ip taken from: %s", via)
    return visitor_key(ip)


@app.exception_handler(RequestValidationError)
async def invalid(_request: Request, exc: RequestValidationError):
    # Say which field is wrong, without echoing what was sent.
    return JSONResponse(status_code=422, content={"detail": [{"loc": [str(x) for x in e["loc"]][:4], "type": e["type"]} for e in exc.errors()[:5]]})


@app.post("/api/visit", status_code=204, response_model=None)
def visit(body: Visit, request: Request) -> None:
    # No cookie, no IP, no identifier: one line in the server log, to know whether anyone opens the page.
    # The address is only used here, in memory, so that one visitor can't use up the day's count.
    if visit_window.take(visitor(request)) and visit_cap.take():
        log.info("visit event=%s page=%s lang=%s ref=%s", body.event, body.page, body.lang, body.ref or "-")


@app.post("/api/chat", response_model=ChatOut)
def chat(body: ChatIn, request: Request):
    q, lang = body.question.strip(), body.lang
    if len(q) > MAX_Q:
        return notice("too_long", lang, "input_limit", n=MAX_Q)
    history = [{"role": t.role, "text": t.text[:MAX_TURN_CHARS]} for t in body.history[-MAX_TURNS:]]
    hit = None if history else cache.get(q, lang)  # follow-ups depend on context: never cached
    if hit:
        return ChatOut(**hit[0], cached=hit[1])
    refused = quotas.check(visitor(request))
    if refused:
        return notice(refused, lang, "rate_limit", n=quotas.per_ip_day)
    try:
        res = run_graph(q, lang, history)
    except Exception as e:  # never leak provider errors/keys to the browser; log type + message server-side
        log.exception("chat failed: %s", type(e).__name__)  # the log formatter removes the key, tracebacks included
        raise HTTPException(status_code=502, detail="assistant_unavailable")
    if not history:
        cache.put(q, lang, res)
    return ChatOut(**res)
