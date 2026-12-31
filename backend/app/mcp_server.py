"""MCP server: a recruiter can connect their own AI (Claude, ChatGPT, an IDE) and ask it about Lian.

It only reads the documents that are already public in this repository. It never calls the site's model: the visitor's AI
does the thinking, so this can't use up the questions of the people on the page, and there is no model here to trick.
No sessions, no login, no writing tools. It has its own limits (see `Gate`).
"""

import json
import time
from pathlib import Path
from typing import Annotated, Callable, Literal

from mcp.server.mcpserver import MCPServer
from mcp.server.transport_security import TransportSecuritySettings
from mcp_types import ToolAnnotations
from pydantic import BaseModel, Field

from .kb import KnowledgeBase
from .limits import DailyCap, Window

SITE = "https://catbearlang.github.io/portfolio/"
READ_ONLY = ToolAnnotations(readOnlyHint=True, destructiveHint=False, idempotentHint=True, openWorldHint=False)
INSTRUCTIONS = ("Public documents about Lian Yang, a software developer looking for remote work. Search first, then read a whole "
                "document if you need more. Say what the documents say and don't fill gaps; anything else, ask Lian by email.")
PROJECTS = [
    ("portfolio-assistant", "Portfolio AI assistant", "This site's assistant: LangGraph agent with cited sources, page control, monitoring and MCP.", "https://github.com/CatbearLang/portfolio"),
    ("elf-reader", "ELF Reader", "Android e-book reader that reads aloud with voices generated on the device.", None),
    ("glossub", "GlosSub", "Open-source program that adds bilingual subtitles to videos, to learn languages.", "https://github.com/CatbearLang/GlosSub"),
    ("codex-stickman-pipeline", "Codex Stickman Pipeline", "One command turns a topic into a narrated explainer video.", "https://github.com/CatbearLang/codex-stickman-pipeline"),
    ("arcane-knockout", "Arcane Knockout", "Online multiplayer wizard-duel game in Unity.", None),
]


class Passage(BaseModel):
    document: str
    section: str
    text: str
    score: float


class Project(BaseModel):
    name: str
    summary: str
    page: str
    code: str | None


def build_mcp(get_kb: Callable[[], KnowledgeBase], folder: Path, min_score: float, on_call: Callable[[int], None] = lambda ms: None) -> MCPServer:
    docs = {p.stem: p for p in sorted(folder.glob("*.md"))}  # fixed at start: a name can never become a path
    server = MCPServer("lian-yang-portfolio", title="Lian Yang's portfolio", instructions=INSTRUCTIONS, website_url=SITE,
                       version="1.0.0", log_level="WARNING")

    def timed(fn):
        t = time.perf_counter()
        out = fn()
        on_call(int((time.perf_counter() - t) * 1000))
        return out

    @server.tool(annotations=READ_ONLY)
    def search_documents(query: Annotated[str, Field(min_length=2, max_length=200, description="Short query in English")],
                         limit: Annotated[int, Field(ge=1, le=5)] = 3) -> list[Passage]:
        """Search Lian's documents (profile, experience, skills, projects) and get the passages that match best."""
        return timed(lambda: [Passage(document=c.source, section=c.title, text=c.text, score=round(s, 3))
                              for c, s in get_kb().search(query, limit) if s >= min_score])

    @server.tool(annotations=READ_ONLY)
    def read_document(name: Annotated[Literal[tuple(docs)], Field(description="profile has contact, experience, skills and education")]) -> str:
        """Read one whole document."""
        return timed(lambda: docs[name].read_text(encoding="utf-8"))

    @server.tool(annotations=READ_ONLY)
    def list_projects() -> list[Project]:
        """List Lian's projects, with the page of each one and its public code when there is any."""
        return timed(lambda: [Project(name=n, summary=d, page=f"{SITE}projects/{slug}/", code=code) for slug, n, d, code in PROJECTS])

    return server


def http_app(server: MCPServer, hosts: list[str]):
    # Stateless with plain JSON answers: nothing is kept between calls and no connection stays open.
    return server.streamable_http_app(streamable_http_path="/mcp", json_response=True, stateless_http=True, max_request_body_size=16 * 1024,
                                      transport_security=TransportSecuritySettings(allowed_hosts=hosts, allowed_origins=[]))


class Gate:
    """In front of /mcp: only POST (a GET would keep a connection open), and its own limits per visitor and per day."""

    def __init__(self, app, visitor: Callable, per_minute: int = 30, per_day: int = 2000, on_limit: Callable[[], None] = lambda: None):
        self.app, self.visitor, self.on_limit = app, visitor, on_limit
        self.window, self.day = Window(per_minute), DailyCap(per_day)

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["path"].rstrip("/") != "/mcp":
            return await self.app(scope, receive, send)
        if scope["method"] != "POST":
            return await self._refuse(send, 405, "Use POST: this server keeps no sessions.", [(b"allow", b"POST")])
        if not (self.window.take(self.visitor(scope)) and self.day.take()):
            self.on_limit()
            return await self._refuse(send, 429, "Too many requests. Try again in a minute.", [(b"retry-after", b"60")])
        await self.app(scope, receive, send)

    @staticmethod
    async def _refuse(send, status: int, message: str, extra: list) -> None:
        body = json.dumps({"jsonrpc": "2.0", "id": None, "error": {"code": -32000, "message": message}}).encode()
        await send({"type": "http.response.start", "status": status, "headers": [(b"content-type", b"application/json"), *extra]})
        await send({"type": "http.response.body", "body": body})
