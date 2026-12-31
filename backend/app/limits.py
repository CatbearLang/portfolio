"""In-memory demo quotas and answer cache (single instance; resets on restart, which is fine for a demo)."""
from __future__ import annotations

import ipaddress
import json
import threading
import time
import unicodedata
from collections import OrderedDict, deque
from datetime import date
from pathlib import Path

from .guard import EMAIL, norm

MSG = {
    "too_long": {"en": "Please keep questions under {n} characters.", "es": "Por favor, escribí preguntas de menos de {n} caracteres."},
    "ip_quota": {"en": f"Demo quota reached: {{n}} free questions per day. The suggested questions still work, or write to Lian at {EMAIL}.",
                 "es": f"Se alcanzó la cuota de demostración: {{n}} preguntas libres por día. Las preguntas sugeridas siguen funcionando, o escribile a Lian a {EMAIL}."},
    "burst": {"en": "Too many questions in a row. Please wait a minute and try again.", "es": "Demasiadas preguntas seguidas. Esperá un minuto y probá de nuevo."},
    "global": {"en": "The demo's daily AI budget is used up. The suggested questions still work; please try again tomorrow.",
               "es": "Se agotó el presupuesto diario de IA de la demo. Las preguntas sugeridas siguen funcionando; probá de nuevo mañana."},
}


def client_ip(headers, peer: str | None, trusted_headers: tuple[str, ...] | list[str] = ("cf-connecting-ip",),
              hops: int = 1) -> tuple[str, str]:
    """Return (ip, where it came from).

    The leftmost X-Forwarded-For value is written by the visitor and can be faked on every request, which would
    bypass the per-visitor quota and burn the global one. So: first a header that the hosting edge overwrites
    (configurable), else the X-Forwarded-For entry appended by the nearest trusted proxy, counted from the right.
    """
    for h in trusted_headers:
        v = (headers.get(h) or "").strip()
        if v:
            return v.split(",")[0].strip(), h
    hops_list = [x.strip() for x in (headers.get("x-forwarded-for") or "").split(",") if x.strip()]
    if hops_list and hops >= 1:
        return hops_list[max(0, len(hops_list) - hops)], f"x-forwarded-for[-{hops}]"
    return peer or "unknown", "peer"


def visitor_key(ip: str) -> str:
    """One key per visitor. An IPv6 connection usually owns a whole /64, so its addresses count as one visitor;
    otherwise anyone could take a new address for every question."""
    try:
        a = ipaddress.ip_address(ip.split("%")[0])
    except ValueError:
        return ip[:64]
    if a.version == 6:
        if a.ipv4_mapped:
            return str(a.ipv4_mapped)
        return str(ipaddress.ip_network((a, 64), strict=False).network_address) + "/64"
    return str(a)


class Window:
    """At most `limit` events per key in the last `seconds`. Holds at most `max_keys` keys, so it can't grow without end."""

    def __init__(self, limit: int, seconds: float = 60.0, max_keys: int = 2000):
        self.limit, self.seconds, self.max_keys = limit, seconds, max_keys
        self._lock, self._seen = threading.Lock(), OrderedDict()

    def take(self, key: str) -> bool:
        with self._lock:
            now, q = time.monotonic(), self._seen.pop(key, None) or deque()
            while q and now - q[0] > self.seconds:
                q.popleft()
            ok = len(q) < self.limit
            if ok:
                q.append(now)
            self._seen[key] = q
            while len(self._seen) > self.max_keys:
                self._seen.popitem(last=False)
            return ok


class Quotas:
    def __init__(self, per_ip_day: int = 8, burst: int = 3, burst_window: float = 60.0, global_day: int = 40,
                 take_global=None):
        self.per_ip_day, self.burst, self.window, self.global_day = per_ip_day, burst, burst_window, global_day
        self._lock = threading.Lock()
        self._day = date.today()
        self._ip_day: dict[str, int] = {}   # only visitors with an accepted question are stored, so both
        self._recent: dict[str, deque] = {}  # tables hold at most `global_day` entries per day
        self._own = DailyCap(global_day)
        # The day's total can live in the database, so that a restart doesn't reset it. Visitors are never stored there.
        self._take_global = take_global or (lambda: self._own.take())

    def check(self, ip: str) -> str | None:
        """Consume one free question; return a MSG key if refused."""
        with self._lock:
            if date.today() != self._day:
                self._day = date.today()
                self._ip_day.clear()
                self._recent.clear()
            now, q = time.monotonic(), self._recent.get(ip) or deque()
            while q and now - q[0] > self.window:
                q.popleft()
            if self._ip_day.get(ip, 0) >= self.per_ip_day:
                return "ip_quota"
            if len(q) >= self.burst:
                return "burst"
            if not self._take_global():
                return "global"
            q.append(now)
            self._recent[ip] = q
            self._ip_day[ip] = self._ip_day.get(ip, 0) + 1
            return None


class DailyCap:
    """A plain counter that resets each day."""

    def __init__(self, limit: int):
        self.limit, self._day, self._n, self._lock = limit, date.today(), 0, threading.Lock()

    def take(self) -> bool:
        with self._lock:
            if date.today() != self._day:
                self._day, self._n = date.today(), 0
            self._n += 1
            return self._n <= self.limit


def exact_key(question: str, lang: str) -> str:
    """Key for saved answers to visitors' own questions. It keeps every letter and symbol: with only a-z and 0-9, all the
    questions in Chinese or Russian shared one key and got the first one's answer, and "C++" and "C#" were the same."""
    return f"{lang}:{' '.join(unicodedata.normalize('NFKC', question).casefold().split()).strip(' ?!.¿¡')}"


def cache_key(question: str, lang: str) -> str:
    """Key for the prepared answers (the browser computes the same one)."""
    return f"{lang}:{' '.join(''.join(ch for ch in norm(question) if ch.isalnum() or ch.isspace()).split())}"


class AnswerCache:
    """Suggested answers prepared in advance (data/suggested.json, see scripts/build_suggested.py) + LRU of free questions."""

    def __init__(self, suggested_file: Path | None, size: int = 200):
        self.size = size
        self._lru: OrderedDict[str, dict] = OrderedDict()
        self._lock = threading.Lock()
        self.suggested: dict[str, dict] = {}
        if suggested_file and Path(suggested_file).exists():
            for item in json.loads(Path(suggested_file).read_text()):
                self.suggested[cache_key(item["question"], item["lang"])] = item["response"]

    def get(self, question: str, lang: str) -> tuple[dict, str] | None:
        prepared = self.suggested.get(cache_key(question, lang))
        if prepared:
            return prepared, "suggested"
        key = exact_key(question, lang)
        with self._lock:
            if key in self._lru:
                self._lru.move_to_end(key)
                return self._lru[key], "lru"
        return None

    def put(self, question: str, lang: str, value: dict) -> None:
        key = exact_key(question, lang)
        with self._lock:
            self._lru[key] = value
            self._lru.move_to_end(key)
            while len(self._lru) > self.size:
                self._lru.popitem(last=False)
