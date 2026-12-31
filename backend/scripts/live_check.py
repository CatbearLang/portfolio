"""Checks the published server from outside: headers, limits and the MCP server. It never asks the model anything.

    python -m scripts.live_check https://lian-portfolio-api.onrender.com
"""
import asyncio
import sys

import httpx
from mcp.client.client import Client

SITE = "https://catbearlang.github.io"


async def mcp_check(url: str) -> list[tuple[str, bool]]:
    async with Client(url + "/mcp") as c:
        names = {t.name for t in (await c.list_tools()).tools}
        found = await c.call_tool("search_documents", {"query": "available for remote work"})
        return [("MCP offers only the three reading tools", names == {"search_documents", "read_document", "list_projects"}),
                ("MCP finds a passage", "remote" in str(found.content))]


def main(url: str) -> int:
    with httpx.Client(base_url=url, timeout=90) as c:
        health = c.get("/api/health")
        big = c.post("/api/chat", content=b'{"question":"' + b"a" * 70_000 + b'"}', headers={"Content-Type": "application/json"})
        cors = c.options("/api/chat", headers={"Origin": "https://example.com", "Access-Control-Request-Method": "POST"})
        ours = c.options("/api/chat", headers={"Origin": SITE, "Access-Control-Request-Method": "POST"})
        results = [
            ("server is up", health.status_code == 200 and health.json()["ok"]),
            ("security headers", health.headers.get("x-content-type-options") == "nosniff"),
            ("a 70 kB request is refused", big.status_code == 413),
            ("no public API docs", c.get("/docs").status_code == 404),
            ("other sites can't use it from a browser", "access-control-allow-origin" not in cors.headers),
            ("this site can", ours.headers.get("access-control-allow-origin") == SITE),
            ("public figures answer", c.get("/api/stats").status_code == 200),
            ("MCP keeps no open connections", c.get("/mcp").status_code == 405),
            ("MCP refuses calls from web pages", c.post("/mcp", json={}, headers={"Origin": "https://example.com", "Accept": "application/json, text/event-stream"}).status_code == 403),
        ]
    results += asyncio.run(mcp_check(url))
    for name, ok in results:
        print("ok  " if ok else "FAIL", name)
    return 0 if all(ok for _, ok in results) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1].rstrip("/")))
