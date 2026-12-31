"""FastAPI entrypoint: POST /api/chat, POST /api/message, POST /api/visit, GET /api/stats, GET /api/health, and POST /mcp."""
from __future__ import annotations

import logging
import os
import time
from contextlib import asynccontextmanager
from functools import lru_cache
from typing import Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from starlette.datastructures import Headers

from .config import BASE, Settings
from .graph import build_graph
from .kb import KnowledgeBase, make_embedder
from .limits import MSG as LIMIT_MSG, AnswerCache, DailyCap, Quotas, Window, client_ip, visitor_key
from .llm import make_llm
from .mcp_server import Gate, build_mcp, http_app
from .messages import MessageDesk, resend_mailer
from .meter import METER, BudgetExceeded, Meter
from .security import Harden, RedactingFormatter
from .store import MemoryStore, PostgresStore, Usage, summary

MAX_Q = 300          # visible limit for questions
MAX_TURNS = 6        # history turns kept
MAX_TURN_CHARS = 500  # each history turn truncated

settings = Settings()
log = logging.getLogger("portfolio")
_handler = logging.StreamHandler()
_handler.setFormatter(RedactingFormatter("%(asctime)s %(levelname)s %(name)s: %(message)s", lambda: (settings.llm_api_key, settings.resend_api_key, settings.database_url)))
logging.basicConfig(level=logging.INFO, handlers=[_handler], force=True)


class _QuietAccessLog(logging.Filter):
    """Keep the keep-awake pings and the visit counter out of the access log, and the address out of every other line."""

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.args, tuple) and len(record.args) == 5:  # uvicorn: address, method, path, version, status
            record.args = ("-", *record.args[1:])
        return not any(p in record.getMessage() for p in ("/api/health", "/api/visit"))


logging.getLogger("uvicorn.access").addFilter(_QuietAccessLog())


@asynccontextmanager
async def lifespan(_app):
    # Load the embedding model + index at boot, not on the first visitor request.
    try:
        get_graph()
    except Exception:
        log.exception("graph warm-up failed")
    if mcp:
        async with mcp.session_manager.run():
            yield
    else:
        yield
    if database:
        database.close()


# No interactive docs: the contract is in the public repository, and the page is one less thing to serve.
def connect():
    """The database is optional: if it can't be opened, the assistant works from memory, as it does without one."""
    if not settings.database_url:
        return None, MemoryStore()
    try:
        from .db import Database
        db = Database(settings.database_url)
        return db, PostgresStore(db)
    except Exception as e:
        log.error("database not available, using memory: %s", type(e).__name__)
        return None, MemoryStore()


database, store = connect()
desk = MessageDesk(resend_mailer(settings.resend_api_key, settings.contact_to, settings.contact_from),
                   per_visitor_day=int(os.getenv("MESSAGES_PER_VISITOR", "2")), per_day=int(os.getenv("MESSAGES_DAILY", "10"))) \
    if settings.resend_api_key and settings.contact_to else None
mcp = build_mcp(lambda: get_kb(), settings.knowledge_dir, settings.min_score,
                lambda ms: store.record(Usage("mcp", "tool", ms))) if settings.mcp_enabled else None

app = FastAPI(title="Lian Yang portfolio assistant", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
if mcp:
    app.add_middleware(Gate, visitor=lambda scope: visitor_of(Headers(scope=scope), (scope.get("client") or [None])[0]),
                       per_minute=int(os.getenv("MCP_PER_MINUTE", "30")), per_day=int(os.getenv("MCP_DAILY", "2000")))
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["GET", "POST"], allow_headers=["content-type"])
app.add_middleware(Harden)  # added last, so it runs first
GLOBAL_DAILY = int(os.getenv("GLOBAL_DAILY", "40"))
quotas = Quotas(per_ip_day=int(os.getenv("IP_DAILY", "8")), burst=int(os.getenv("IP_BURST", "3")),
                global_day=GLOBAL_DAILY, take_global=lambda: store.take("questions", GLOBAL_DAILY))
call_cap = DailyCap(int(os.getenv("LLM_CALLS_DAILY", "300")))  # hard ceiling of model calls, whatever the questions need
visit_cap = DailyCap(int(os.getenv("VISITS_DAILY", "2000")))  # keeps a script from flooding the log
free_window, free_cap = Window(20), DailyCap(500)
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


class Draft(BaseModel):
    id: str
    text: str


class Decision(BaseModel):
    """What the visitor chose about a draft. The recipient isn't here: it is fixed on the server."""
    id: str = Field(pattern=r"^[A-Za-z0-9_-]{20,64}$")
    approved: bool
    name: str = Field(default="", max_length=80)
    email: str = Field(default="", max_length=120, pattern=r"^$|^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$")
    text: str = Field(default="", max_length=2000)


class ChatOut(BaseModel):
    answer: str
    sources: list[Source]
    actions: list[Action] = []  # whitelisted page actions; the browser executes them
    draft: Draft | None = None  # a message to Lian that waits for the visitor's approval
    trace: list[Step] = []
    cached: str | None = None   # "suggested" | "lru" | None
    limited: str | None = None  # quota reason, if refused


STATE: dict = {}


@lru_cache
def get_kb() -> KnowledgeBase:
    emb = make_embedder(settings.embedder, settings.embed_model)
    STATE["embedder"] = f"{type(emb).__name__}" + (f" ({settings.embed_model})" if type(emb).__name__ == "Model2VecEmbedder" else "")
    log.info("embedder ready: %s", STATE["embedder"])
    kb = KnowledgeBase.from_dir(settings.knowledge_dir, emb)
    if database:
        try:
            from .db import PgVectors
            kb.remote = PgVectors(database, kb.version, len(kb.chunks))
        except Exception as e:
            log.warning("searching in memory, not in the database: %s", str(e) if isinstance(e, LookupError) else type(e).__name__)
    log.info("vector search: %s", "pgvector" if kb.remote else "memory")
    return kb


@lru_cache
def get_graph():
    kb = get_kb()
    llm = make_llm(settings.llm_provider, settings.llm_base_url, settings.llm_api_key, settings.llm_model)
    return build_graph(kb, llm, settings.top_k, settings.min_score, settings.skip_grade_score, can_message=desk is not None)


def outcome(out: dict) -> str:
    """What to count this question as (see store.Outcome)."""
    if out.get("route") in ("page_action", "message"):
        return "action"
    if out.get("route") in ("off_topic", "guarded"):
        return "declined"
    return "answered" if out.get("grounded") else "no_info"


def run_graph(question: str, lang: str, history: list[dict]) -> dict:
    out = get_graph().invoke({"question": question, "lang": lang, "history": history})
    return {"outcome": outcome(out), "draft_text": out.get("draft"), "answer": out["answer"], "trace": out.get("trace", []), "actions": out.get("actions", []),
            "sources": [{"id": s["id"], "source": s["source"], "title": s["title"], "snippet": s["text"][:400], "score": s.get("score", 0)}
                        for s in out.get("sources", [])]}


def count_free(result: str, request: Request) -> None:
    """Saved answers and refusals cost nothing and have no limit of their own, so counting them has one: a script that
    repeats a question can't fill the store or bury the real figures."""
    if free_window.take(visitor(request)) and free_cap.take():
        store.record(Usage("web", result, 0))


def notice(kind: str, lang: str, node: str, **fmt) -> ChatOut:
    return ChatOut(answer=LIMIT_MSG[kind][lang].format(**fmt), sources=[], limited=kind,
                   trace=[Step(node=node, detail=kind)])


@app.get("/api/health")
def health():
    return {"ok": True, "provider": settings.llm_provider, "graph": "prefilter>generate_query_or_respond>(tools>grade_documents(>rewrite_question)>answer>check | ui_action)", "embeddings": STATE.get("embedder", "not loaded"),
            "memory": True, "max_question": MAX_Q, "suggested": len(cache.suggested),
            "store": store.kind, "messages": desk is not None, "mcp": mcp is not None}


def visitor_of(headers, peer: str | None) -> str:
    """Key for the per-visitor limits. Kept in memory only; the log says which header it came from, never the address."""
    ip, via = client_ip(headers, peer, settings.client_ip_headers, settings.trusted_proxy_hops)
    if via not in STATE.setdefault("ip_sources", set()):
        STATE["ip_sources"].add(via)
        log.info("client ip taken from: %s", via)
    return visitor_key(ip)


def visitor(request: Request) -> str:
    return visitor_of(request.headers, request.client.host if request.client else None)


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
        count_free("cached", request)
        return ChatOut(**hit[0], cached=hit[1])
    refused = quotas.check(visitor(request))
    if refused:
        count_free("limited", request)
        return notice(refused, lang, "rate_limit", n=quotas.per_ip_day)
    meter, start = Meter(daily=call_cap), time.perf_counter()
    token, result = METER.set(meter), "error"
    try:
        res = run_graph(q, lang, history)
        result = res.pop("outcome")
    except BudgetExceeded:
        result = "limited"
        return notice("global", lang, "rate_limit")
    except Exception as e:  # never leak provider errors/keys to the browser; log type + message server-side
        log.exception("chat failed: %s", type(e).__name__)  # the log formatter removes the key, tracebacks included
        raise HTTPException(status_code=502, detail="assistant_unavailable")
    finally:
        METER.reset(token)
        store.record(Usage("web", result, int((time.perf_counter() - start) * 1000), meter.calls, meter.tokens_in, meter.tokens_out, meter.cost))
    draft = res.pop("draft_text")
    if draft and desk:
        return ChatOut(**res, draft=Draft(**desk.open(draft)))
    if not history:
        cache.put(q, lang, res)
    return ChatOut(**res)


@app.post("/api/message")
def message(body: Decision, request: Request) -> dict:
    """The visitor's own click on a draft: sends it, or throws it away. Nothing else can send a message."""
    if desk is None:
        raise HTTPException(status_code=404, detail="messages_off")
    if request.headers.get("origin") not in settings.cors_origins:
        raise HTTPException(status_code=403, detail="wrong_origin")
    if body.approved and not (body.name.strip() and body.email and len(body.text.strip()) >= 10):
        raise HTTPException(status_code=422, detail="incomplete")
    return {"result": desk.decide(body.id, visitor(request), body.approved, body.name, body.email, body.text)}


_stats: dict = {"at": 0.0, "value": None}


@app.get("/api/stats")
def stats() -> dict:
    """Public figures of the last 30 days, for the monitoring page. Computed at most once a minute."""
    if _stats["value"] is None or time.monotonic() - _stats["at"] > 60:
        try:
            _stats["value"] = summary(store.rows(30), store.kind, 30, store.mcp_calls(30))
        except Exception as e:
            log.warning("no figures: %s", type(e).__name__)
            raise HTTPException(status_code=503, detail="stats_unavailable")
        _stats["at"] = time.monotonic()
    return _stats["value"]


if mcp:
    app.router.routes.extend(http_app(mcp, settings.mcp_hosts).routes)
