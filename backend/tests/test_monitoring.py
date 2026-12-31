"""The monitoring page: right figures, nothing about visitors, and nothing at all with a small sample."""
import importlib
import json

import pytest
from fastapi.testclient import TestClient

from app.limits import DailyCap
from app.meter import METER, BudgetExceeded, Meter
from app.store import MemoryStore, Usage, summary


def test_no_figures_with_a_small_sample():
    s = MemoryStore()
    for _ in range(19):
        s.record(Usage("web", "answered", 1000))
    for _ in range(50):
        s.record(Usage("web", "cached", 0))
    assert summary(s.rows(), "memory", 30) == {"days": 30, "store": "memory", "min_sample": 20, "enough": False}


def test_figures():
    s = MemoryStore()
    for i in range(1, 31):
        s.record(Usage("web", "answered", i * 100, calls=3, tokens_in=900, tokens_out=100, cost=0.001))
    for o in ("no_info", "no_info", "declined", "action", "error", "error"):
        s.record(Usage("web", o, 9000 if o == "error" else 50, calls=1))
    s.record(Usage("web", "cached", 0)); s.record(Usage("web", "limited", 0)); s.record(Usage("mcp", "tool", 5))
    r = summary(s.rows(), "memory", 30, s.mcp_calls())
    assert (r["questions"], r["cached"], r["limited"], r["mcp_calls"]) == (36, 1, 1, 1)
    assert r["errors"] == round(2 / 36, 3) and r["sourced"] == round(30 / 32, 3)
    assert r["p95_ms"] == 2800 and r["p50_ms"] == 1300  # failed questions don't count as fast or slow ones
    assert r["cost_usd"] == 0.03 and r["priced"] == 30


def test_a_missing_price_is_unknown_not_zero():
    s = MemoryStore()
    for _ in range(20):
        s.record(Usage("web", "answered", 1))
    assert summary(s.rows(), "memory", 30)["cost_usd"] is None


def test_meter_counts_the_calls_of_a_real_graph_and_stops_at_the_limit():
    from tests.test_graph import make
    m = Meter()
    t = METER.set(m)
    try:
        make().invoke({"question": "How does GlosSub align subtitles?", "lang": "en"})
        assert m.calls in (3, 4)
        METER.set(Meter(max_calls=2))
        with pytest.raises(BudgetExceeded):
            make().invoke({"question": "How does GlosSub align subtitles?", "lang": "en"})
        METER.set(Meter(daily=DailyCap(0)))
        with pytest.raises(BudgetExceeded):
            make().invoke({"question": "How does GlosSub align subtitles?", "lang": "en"})
    finally:
        METER.reset(t)


def test_meter_reads_what_the_provider_reports():
    from langchain_core.messages import AIMessage
    m = Meter()
    m.after_call(AIMessage("x", response_metadata={"token_usage": {"prompt_tokens": 10, "completion_tokens": 4, "cost": 0}}))
    assert (m.tokens_in, m.tokens_out, m.cost) == (10, 4, 0.0)


@pytest.fixture
def app_main(monkeypatch):
    for k, v in {"LLM_PROVIDER": "fake", "EMBED_BACKEND": "hash", "RETRIEVAL_MIN_SCORE": "0.05", "IP_DAILY": "100", "IP_BURST": "100"}.items():
        monkeypatch.setenv(k, v)
    import app.main as m
    importlib.reload(m)
    return m


def test_every_kind_of_question_is_counted_and_no_text_is_stored(app_main):
    c = TestClient(app_main.app, raise_server_exceptions=False)
    ask = lambda q: c.post("/api/chat", json={"question": q, "lang": "en"}, headers={"X-Forwarded-For": "203.0.113.77"})
    for q in ("How does GlosSub work?", "How does GlosSub work?", "What's the weather?", "switch to dark mode", "his phone number?"):
        assert ask(q).status_code == 200
    app_main.run_graph = lambda *a: 1 / 0
    assert ask("What did he study?").status_code == 502
    app_main.quotas.per_ip_day = 0
    ask("Another question about Lian")
    rows = app_main.store.rows()
    assert [r["outcome"] for r in rows] == ["answered", "cached", "declined", "action", "declined", "error", "limited"]
    text = json.dumps(rows, default=str)
    assert not any(x in text for x in ("GlosSub", "weather", "203.0.113")) and set(rows[0]) == {"day", "channel", "outcome", "ms", "calls", "tokens_in", "tokens_out", "cost"}
    assert c.get("/api/stats").json()["enough"] is False


def test_repeating_a_saved_answer_cant_bury_the_real_figures(app_main):
    c = TestClient(app_main.app)
    for _ in range(60):
        assert c.post("/api/chat", json={"question": "Is Lian available for work?", "lang": "en"}).json()["cached"] == "suggested"
    assert len(app_main.store.rows()) == 20
    s = MemoryStore(size=5)
    s.record(Usage("web", "answered", 1))
    for _ in range(50):
        s.record(Usage("mcp", "tool", 1))
    assert len(s.rows()) == 1 and s.mcp_calls() == 5


def test_used_up_model_budget_is_a_polite_notice(app_main):
    app_main.call_cap.limit = 0
    r = TestClient(app_main.app).post("/api/chat", json={"question": "How does GlosSub work?", "lang": "en"}).json()
    assert r["limited"] == "global" and app_main.store.rows()[-1]["outcome"] == "limited"
