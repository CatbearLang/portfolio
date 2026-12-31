"""The MCP server, called over HTTP as another AI would: it reads public documents and can do nothing else."""
import importlib

import pytest
from fastapi.testclient import TestClient

H = {"Accept": "application/json, text/event-stream", "Content-Type": "application/json", "Host": "localhost:8000"}


@pytest.fixture
def m(monkeypatch):
    for k, v in {"LLM_PROVIDER": "fake", "EMBED_BACKEND": "hash", "RETRIEVAL_MIN_SCORE": "0.05", "MCP_PER_MINUTE": "8"}.items():
        monkeypatch.setenv(k, v)
    import app.main as main
    importlib.reload(main)
    return main


def rpc(c, method, params=None, headers=H):
    return c.post("/mcp", json={"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}}, headers=headers)


def call(c, tool, /, **args):
    r = rpc(c, "tools/call", {"name": tool, "arguments": args})
    assert r.status_code == 200, r.text
    return r.json()["result"]


def test_only_three_read_only_tools(m):
    with TestClient(m.app) as c:
        assert rpc(c, "initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "t", "version": "1"}}).json()["result"]["serverInfo"]["name"] == "lian-yang-portfolio"
        tools = rpc(c, "tools/list").json()["result"]["tools"]
        assert {t["name"] for t in tools} == {"search_documents", "read_document", "list_projects"}
        assert all(t["annotations"]["readOnlyHint"] is True and t["annotations"]["destructiveHint"] is False for t in tools)


def test_tools_answer_without_calling_the_model_or_using_questions(m, monkeypatch):
    monkeypatch.setattr(m, "make_llm", lambda *a: 1 / 0)
    with TestClient(m.app) as c:
        got = call(c, "search_documents", query="GlosSub subtitles", limit=2)["structuredContent"]["result"]
        assert len(got) == 2 and got[0]["document"].startswith("glossub")
        assert "# Lian Yang" in call(c, "read_document", name="profile")["content"][0]["text"]
        assert any(p["name"] == "GlosSub" for p in call(c, "list_projects")["structuredContent"]["result"])
        rows = m.store.rows()
        assert [r["channel"] for r in rows] == ["mcp"] * 3 and m.store._totals == {} and sum(r["calls"] for r in rows) == 0


@pytest.mark.parametrize("name", ["../../app/config", "/etc/passwd", "profile.md", ""])
def test_only_listed_documents_can_be_read(m, name):
    with TestClient(m.app) as c:
        r = rpc(c, "tools/call", {"name": "read_document", "arguments": {"name": name}}).json()
        assert "error" in r or r["result"]["isError"] is True
        assert "root:" not in str(r) and "llm_api_key" not in str(r)


def test_oversized_queries_are_refused(m):
    with TestClient(m.app) as c:
        r = rpc(c, "tools/call", {"name": "search_documents", "arguments": {"query": "a" * 201}}).json()
        assert "error" in r or r["result"]["isError"] is True
        assert rpc(c, "tools/call", {"name": "search_documents", "arguments": {"query": "a" * 20000}}).status_code == 413


def test_limits_methods_hosts_and_origins(m):
    with TestClient(m.app) as c:
        assert c.get("/mcp", headers=H).status_code == 405 and c.delete("/mcp", headers=H).status_code == 405
        assert rpc(c, "tools/list", headers={**H, "Host": "evil.example"}).status_code in (400, 403, 421)
        assert rpc(c, "tools/list", headers={**H, "Origin": "https://evil.example"}).status_code == 403
        codes = [rpc(c, "tools/list").status_code for _ in range(10)]
        assert codes[0] == 200 and codes[-1] == 429
        # The chat is not affected by a busy MCP client.
        assert c.post("/api/chat", json={"question": "How does GlosSub work?", "lang": "en"}).status_code == 200
