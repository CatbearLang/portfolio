"""PostgreSQL, only when DATABASE_URL is set: short timeouts, few connections, encrypted outside this machine."""
from __future__ import annotations

import logging
import threading
import time
from pathlib import Path

import numpy as np

log = logging.getLogger("portfolio")
SCHEMA = Path(__file__).resolve().parent.parent / "db" / "schema.sql"


def _vector(v) -> str:
    return "[" + ",".join(f"{x:.8g}" for x in v) + "]"


class Database:
    """A small pool (queries stop after 4 seconds, set on the role in schema.sql). After a failure it stays closed for `pause` seconds, so visitors don't wait for a dead database."""

    def __init__(self, url: str, pause: float = 60.0):
        from psycopg.conninfo import conninfo_to_dict
        from psycopg_pool import ConnectionPool
        info = conninfo_to_dict(url)
        kwargs = {"connect_timeout": 4, "autocommit": True, "prepare_threshold": None}
        host = str(info.get("host", ""))
        if host not in ("localhost", "127.0.0.1", "::1") and not host.startswith("/") \
                and info.get("sslmode") not in ("require", "verify-ca", "verify-full"):
            kwargs["sslmode"] = "require"  # never send the password or the data in the clear
        self.pool = ConnectionPool(url, min_size=0, max_size=3, timeout=5, kwargs=kwargs, open=False, max_idle=120)
        self.pool.open()
        self.pause, self._down_until, self._lock = pause, 0.0, threading.Lock()

    def run(self, sql: str, params: tuple = ()) -> list[tuple]:
        if time.monotonic() < self._down_until:
            raise ConnectionError("database paused after a failure")
        try:
            with self.pool.connection() as c:
                cur = c.execute(sql, params)
                return cur.fetchall() if cur.description else []
        except Exception:
            with self._lock:
                self._down_until = time.monotonic() + self.pause
            raise

    def close(self) -> None:
        self.pool.close()


class PgVectors:
    """Similarity of meaning computed by pgvector. Exact scan, no HNSW/IVFFlat index: with some dozens of passages an
    approximate index would only add error."""

    def __init__(self, db: Database, version: str, count: int):
        self.db, self.version, self.count = db, version, count
        found = db.run("SELECT count(*) FROM assistant.chunks WHERE version = %s", (version,))[0][0]
        if found != count:
            raise LookupError(f"the database has {found} of {count} passages for this version of the documents")

    def cosines(self, query: np.ndarray) -> np.ndarray:
        out = np.zeros(self.count, dtype="float32")
        if not np.any(query):
            return out
        for pos, sim in self.db.run("SELECT pos, 1 - (embedding <=> %s::vector) FROM assistant.chunks WHERE version = %s",
                                    (_vector(query), self.version)):
            out[pos] = sim
        return out


def load_chunks(conn, version: str, chunks: list, vectors: np.ndarray) -> None:
    """Replaces the stored passages in one transaction. Run by scripts/setup_db.py with the owner's connection."""
    with conn.transaction():
        conn.execute("DELETE FROM assistant.chunks")
        with conn.cursor() as cur:
            cur.executemany("INSERT INTO assistant.chunks (version, pos, source, title, body, embedding) VALUES (%s, %s, %s, %s, %s, %s::vector)",
                            [(version, i, c.source, c.title, c.text, _vector(v)) for i, (c, v) in enumerate(zip(chunks, vectors))])
