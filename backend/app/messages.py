"""The one action that leaves the site: a message to Lian, sent only when the visitor approves it.

    START -> draft -> approval (LangGraph interrupt: the graph stops here) -> send | cancel -> END

The model can write the draft and nothing else. It can't send (no tool does that), can't choose the recipient (it comes
from the server's settings) and doesn't see the visitor's name or address. The graph only continues when the visitor
presses a button, which sends the draft's one-time id with the text exactly as they left it.

Drafts live in memory for 15 minutes and are never written to the log or the database.
"""
from __future__ import annotations

import logging
import re
import secrets
import threading
import time
from collections import OrderedDict
from typing import Callable, TypedDict

import httpx
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

from .limits import DailyCap, Window

log = logging.getLogger("portfolio")
MAX_TEXT = 2000
_CONTROL = re.compile(r"[\x00-\x08\x0b-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]")


class MessageState(TypedDict, total=False):
    text: str
    decision: dict
    result: str


def compose(name: str, email: str, text: str) -> dict:
    """The mail itself: plain text, with a fixed subject, so nothing the visitor writes can become a header or a link label."""
    return {"subject": "Mensaje desde tu portfolio", "reply_to": email, "text": (
        f"Nombre: {name}\nCorreo: {email}\n\n{text}\n\n--\nLo escribió un visitante desde el asistente de tu portfolio. "
        "Nadie verificó su nombre ni su correo: tené cuidado con los enlaces y los archivos.")}


def resend_mailer(api_key: str, to: str, sender: str) -> Callable[[dict, str], None]:
    def send(mail: dict, key: str) -> None:
        r = httpx.post("https://api.resend.com/emails", timeout=10, follow_redirects=False,
                       headers={"Authorization": f"Bearer {api_key}", "Idempotency-Key": key},
                       json={"from": sender, "to": [to], **mail})
        if r.status_code >= 300:
            raise RuntimeError(f"mail service answered {r.status_code}")
    return send


class MessageDesk:
    def __init__(self, send: Callable[[dict, str], None], ttl: float = 900, max_open: int = 100,
                 per_visitor_day: int = 2, per_day: int = 10):
        self._send, self.ttl, self.max_open = send, ttl, max_open
        self._open: OrderedDict[str, float] = OrderedDict()  # id -> when it was created
        self._lock = threading.Lock()
        self._visitors, self._day = Window(per_visitor_day, 86400), DailyCap(per_day)
        self._memory = InMemorySaver()
        g = StateGraph(MessageState)
        g.add_node("draft", lambda s: {"text": s["text"]})
        g.add_node("approval", lambda s: {"decision": interrupt({"draft": s["text"]})})
        g.add_node("send", self._send_node)
        g.add_node("cancel", lambda s: {"result": "cancelled"})
        g.add_edge(START, "draft")
        g.add_edge("draft", "approval")
        g.add_conditional_edges("approval", lambda s: "send" if s["decision"].get("approved") is True else "cancel", ["send", "cancel"])
        g.add_edge("send", END)
        g.add_edge("cancel", END)
        self.graph = g.compile(checkpointer=self._memory)

    def _send_node(self, s: MessageState) -> MessageState:
        d = s["decision"]
        self._send(compose(d["name"], d["email"], d["text"]), d["key"])
        return {"result": "sent"}

    def _forget(self, draft_id: str) -> None:
        self._open.pop(draft_id, None)
        self._memory.delete_thread(draft_id)

    def _clean_up(self) -> None:
        old = [i for i, t in self._open.items() if time.monotonic() - t > self.ttl]
        for i in old + list(self._open)[:max(0, len(self._open) - self.max_open)]:
            self._forget(i)

    def open(self, text: str) -> dict:
        """Runs the graph up to the approval and returns what the visitor has to look at."""
        draft_id, text = secrets.token_urlsafe(24), clean_text(text, 1000)
        self.graph.invoke({"text": text}, {"configurable": {"thread_id": draft_id}})
        with self._lock:
            self._open[draft_id] = time.monotonic()
            self._clean_up()
        return {"id": draft_id, "text": text}

    def decide(self, draft_id: str, visitor: str, approved: bool, name: str = "", email: str = "", text: str = "") -> str:
        """sent | cancelled | expired | limited | failed. An id works once, so a repeated click can't send twice."""
        with self._lock:
            self._clean_up()
            if draft_id not in self._open:
                return "expired"
            if approved and not (self._visitors.take(visitor) and self._day.take()):
                return "limited"
            del self._open[draft_id]
        decision = {"approved": approved}
        if approved:
            decision |= {"name": clean_text(name, 80, one_line=True), "email": email, "text": clean_text(text, MAX_TEXT), "key": draft_id}
        try:
            out = self.graph.invoke(Command(resume=decision), {"configurable": {"thread_id": draft_id}})
            return out["result"]
        except Exception as e:
            log.error("message not sent: %s", type(e).__name__)  # never the text, the name or the address
            return "failed"
        finally:
            self._memory.delete_thread(draft_id)


def clean_text(s: str, limit: int, one_line: bool = False) -> str:
    s = _CONTROL.sub("", s.replace("\r\n", "\n"))
    return (" ".join(s.split()) if one_line else s.strip())[:limit]
