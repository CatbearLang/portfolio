"""PostgreSQL + pgvector. Needs a throwaway database: TEST_DATABASE_URL=postgresql://owner@localhost/test (CI has one)."""
import importlib
import os

import numpy as np
import pytest

from app.kb import HashEmbedder, KnowledgeBase
from app.store import MemoryStore, PostgresStore, Usage
from tests.test_graph import KDIR

ADMIN = os.getenv("TEST_DATABASE_URL")
needs_db = pytest.mark.skipif(not ADMIN, reason="no TEST_DATABASE_URL")


@pytest.fixture(scope="module")
def app_url():
    import psycopg
    from psycopg.conninfo import make_conninfo

    from app.db import SCHEMA, load_chunks
    kb = KnowledgeBase.from_dir(KDIR, HashEmbedder())
    with psycopg.connect(ADMIN, autocommit=True) as c:
        for _ in range(2):  # running it again must be harmless
            c.execute(SCHEMA.read_text(encoding="utf-8"))
            load_chunks(c, kb.version, kb.chunks, kb.vectors)
        c.execute("TRUNCATE assistant.usage, assistant.daily")
        c.execute("ALTER ROLE assistant_app LOGIN PASSWORD 'local-test-only'")
    return make_conninfo(ADMIN, user="assistant_app", password="local-test-only")


@pytest.fixture
def db(app_url):
    from app.db import Database
    d = Database(app_url)
    yield d
    d.close()


@needs_db
def test_pgvector_ranks_exactly_like_memory(db):
    from app.db import PgVectors
    kb = KnowledgeBase.from_dir(KDIR, HashEmbedder())
    queries = ["How does GlosSub align subtitles?", "work experience", "Unity multiplayer", "contact email", "zzzz"]
    local = [kb.scores(q)[0] for q in queries]
    order = [[c.title for c, _ in kb.search(q, 5)] for q in queries]
    kb.remote = PgVectors(db, kb.version, len(kb.chunks))
    for q, v, o in zip(queries, local, order):
        assert np.allclose(kb.scores(q)[0], v, atol=1e-5) and [c.title for c, _ in kb.search(q, 5)] == o


@needs_db
def test_slow_queries_are_cut(db):
    assert db.run("SHOW statement_timeout") == [("4s",)]


@needs_db
def test_outdated_passages_are_not_used(db):
    from app.db import PgVectors
    with pytest.raises(LookupError):
        PgVectors(db, "another-version", 64)


@needs_db
@pytest.mark.parametrize("sql", ["DELETE FROM assistant.usage", "DELETE FROM assistant.chunks", "UPDATE assistant.usage SET ms = 0", "DROP TABLE assistant.daily",
                                 "INSERT INTO assistant.chunks VALUES ('x', 0, 'x', 'x', 'x', '[1]')", "CREATE TABLE assistant.x (a int)", "CREATE ROLE x",
                                 "COPY assistant.usage TO PROGRAM 'id'", "SELECT pg_read_file('/etc/passwd')"])
def test_the_apps_role_can_do_nothing_else(db, sql):
    import psycopg
    db.pause = 0
    with pytest.raises((psycopg.errors.InsufficientPrivilege, psycopg.errors.DuplicateTable)):
        db.run(sql)


@needs_db
def test_the_days_total_survives_a_restart_and_holds_with_many_at_once(db):
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(8) as ex:
        got = list(ex.map(lambda _: PostgresStore(db).take("questions", 10), range(30)))
    assert sum(got) == 10 and PostgresStore(db).take("questions", 10) is False


@needs_db
def test_usage_is_written_and_read(db):
    s = PostgresStore(db)
    before, mcp = len(s.rows()), s.mcp_calls()
    s.record(Usage("web", "answered", 1200, 3, 900, 100, 0.0))
    s.record(Usage("mcp", "tool", 4))
    assert len(s.rows()) == before + 1 and s.mcp_calls() == mcp + 1 and s.rows()[0]["ms"] == 1200


@needs_db
def test_api_with_the_database(app_url, monkeypatch):
    from fastapi.testclient import TestClient
    for k, v in {"LLM_PROVIDER": "fake", "EMBED_BACKEND": "hash", "DATABASE_URL": app_url, "GLOBAL_DAILY": "100"}.items():
        monkeypatch.setenv(k, v)
    import app.main as m
    importlib.reload(m)
    with TestClient(m.app) as c:
        assert c.post("/api/chat", json={"question": "How does GlosSub work?", "lang": "en"}).status_code == 200
        assert m.get_kb().remote is not None and c.get("/api/health").json()["store"] == "postgres"
        assert m.store.rows()[-1]["outcome"] in ("answered", "no_info")
    monkeypatch.delenv("DATABASE_URL")
    importlib.reload(m)


def test_a_dead_database_never_stops_an_answer_or_the_limit():
    class Dead:
        def run(self, *a):
            raise ConnectionError
    s = PostgresStore(Dead())
    s.record(Usage("web", "answered", 1))
    assert [s.take("questions", 2) for _ in range(3)] == [True, True, False]
    kb = KnowledgeBase.from_dir(KDIR, HashEmbedder())
    before = kb.search("GlosSub", 3)

    class DeadVectors:
        def cosines(self, q):
            raise ConnectionError
    kb.remote = DeadVectors()
    assert kb.search("GlosSub", 3) == before


def test_connections_outside_this_machine_are_encrypted(monkeypatch):
    import psycopg_pool

    from app.db import Database
    seen = {}

    class Pool:
        def __init__(self, url, **kw):
            seen.update(kw["kwargs"])

        def open(self):
            pass
    monkeypatch.setattr(psycopg_pool, "ConnectionPool", Pool)
    Database("postgresql://u@db.example/x")
    assert seen["sslmode"] == "require"
    seen.clear()
    Database("postgresql://u@db.example/x?sslmode=disable")
    assert seen["sslmode"] == "require"
    seen.clear()
    Database("postgresql://u@localhost/x")
    assert "sslmode" not in seen
