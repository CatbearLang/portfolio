"""Where the numbers live: usage for the monitoring page and the day's totals.

Two stores with the same methods. Without DATABASE_URL everything stays in memory, as before, and is lost on restart.
With it, PostgreSQL keeps it. A database that fails never breaks a question: the write is skipped and logged.

What is stored per question: day, channel, outcome, milliseconds, model calls, tokens and cost. There is no column for
the question, the answer, the time of day, or anything about who asked, so there is nothing to leak or to redact.
"""
from __future__ import annotations

import logging
import threading
from collections import deque
from dataclasses import asdict, dataclass
from datetime import date, datetime, timedelta, timezone
from typing import Literal

log = logging.getLogger("portfolio")

Channel = Literal["web", "mcp"]
# answered: checked against its sources. no_info: nothing reliable to say. action: page command or message draft.
# declined: fixed replies (off-topic, personal data, injection, contact). cached: prepared or saved answer.
# limited: a limit said no. error: the provider or the graph failed.
Outcome = Literal["answered", "no_info", "action", "declined", "cached", "limited", "error", "tool"]


def today() -> date:
    return datetime.now(timezone.utc).date()


@dataclass
class Usage:
    channel: Channel
    outcome: Outcome
    ms: int
    calls: int = 0
    tokens_in: int = 0
    tokens_out: int = 0
    cost: float | None = None


class MemoryStore:
    kind = "memory"

    def __init__(self, size: int = 5000):
        # Apart, so that a busy MCP client can't push the page's questions out.
        self._rows: dict[str, deque[dict]] = {"web": deque(maxlen=size), "mcp": deque(maxlen=size)}
        self._totals: dict[tuple[date, str], int] = {}
        self._lock = threading.Lock()

    def record(self, u: Usage) -> None:
        with self._lock:
            self._rows[u.channel].append({"day": today(), **asdict(u)})

    def rows(self, days: int = 30) -> list[dict]:
        """The page's questions. Queries from other AIs are only counted."""
        first = today() - timedelta(days=days)
        with self._lock:
            return [r for r in self._rows["web"] if r["day"] > first]

    def mcp_calls(self, days: int = 30) -> int:
        first = today() - timedelta(days=days)
        with self._lock:
            return sum(r["day"] > first for r in self._rows["mcp"])

    def take(self, name: str, limit: int) -> bool:
        """Add one to today's total unless it already reached `limit`."""
        with self._lock:
            key = (today(), name)
            self._totals = {k: v for k, v in self._totals.items() if k[0] == key[0]}
            if self._totals.get(key, 0) >= limit:
                return False
            self._totals[key] = self._totals.get(key, 0) + 1
            return True


class PostgresStore:
    kind = "postgres"

    def __init__(self, db):
        self.db = db
        self._memory = MemoryStore()  # used while the database doesn't answer, so the limits never disappear

    def record(self, u: Usage) -> None:
        r = asdict(u)
        try:
            self.db.run("INSERT INTO assistant.usage (day, channel, outcome, ms, calls, tokens_in, tokens_out, cost) "
                        "VALUES (%s, %s, %s, %s, %s, %s, %s, %s)", (today(), *r.values()))
        except Exception as e:
            log.warning("usage not stored: %s", type(e).__name__)

    def rows(self, days: int = 30) -> list[dict]:
        names = ("day", "channel", "outcome", "ms", "calls", "tokens_in", "tokens_out", "cost")
        got = self.db.run(f"SELECT {', '.join(names)} FROM assistant.usage WHERE day > %s AND channel = 'web' ORDER BY day DESC LIMIT 20000",
                          (today() - timedelta(days=days),))
        return [dict(zip(names, r)) for r in got]

    def mcp_calls(self, days: int = 30) -> int:
        return self.db.run("SELECT count(*) FROM assistant.usage WHERE day > %s AND channel = 'mcp'", (today() - timedelta(days=days),))[0][0]

    def take(self, name: str, limit: int) -> bool:
        local = self._memory.take(name, limit)  # also counted here: if the database goes away, the limit holds
        try:
            # One statement, so two questions at the same moment can't both take the last place.
            got = self.db.run("INSERT INTO assistant.daily AS d (day, name, n) VALUES (%s, %s, 1) "
                              "ON CONFLICT (day, name) DO UPDATE SET n = d.n + 1 WHERE d.n < %s RETURNING n", (today(), name, limit))
            return bool(got) and limit > 0
        except Exception as e:
            log.warning("daily total kept in memory: %s", type(e).__name__)
            return local


MIN_SAMPLE = 20


def _percentile(values: list[int], p: float) -> int:
    values = sorted(values)
    return values[min(len(values) - 1, round(p * (len(values) - 1)))]


def summary(web: list[dict], kind: str, days: int, mcp_calls: int = 0, min_sample: int = MIN_SAMPLE) -> dict:
    """The public figures. With fewer than `min_sample` questions there are no figures at all: percentages of a handful
    of questions mean nothing, and they could tell what one single visitor did."""
    # Questions that reached the AI: refusals by a limit and saved answers would make the times and errors look better.
    asked = [r for r in web if r["outcome"] not in ("cached", "limited")]
    out = {"days": days, "store": kind, "min_sample": min_sample, "enough": len(asked) >= min_sample}
    if not out["enough"]:
        return out
    about = [r for r in asked if r["outcome"] in ("answered", "no_info")]
    replied = [r["ms"] for r in asked if r["outcome"] != "error"]
    priced = [float(r["cost"]) for r in asked if r["cost"] is not None]
    n = len(asked)
    out.update(
        since=min(r["day"] for r in web).isoformat(), questions=n,
        cached=sum(r["outcome"] == "cached" for r in web), limited=sum(r["outcome"] == "limited" for r in web),
        errors=round(sum(r["outcome"] == "error" for r in asked) / n, 3),
        p50_ms=_percentile(replied, 0.5) if replied else None, p95_ms=_percentile(replied, 0.95) if replied else None,
        # Of the questions about Lian that got a reply, how many were answered with sources that passed the check.
        sourced=round(sum(r["outcome"] == "answered" for r in about) / len(about), 3) if len(about) >= min_sample else None,
        calls=round(sum(r["calls"] for r in asked) / n, 1),
        tokens=round(sum(r["tokens_in"] + r["tokens_out"] for r in asked) / n),
        cost_usd=round(sum(priced), 4) if priced else None, priced=len(priced),
        mcp_calls=mcp_calls,
    )
    return out
