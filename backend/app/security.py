"""HTTP hardening that has nothing to do with the assistant itself: request size, response headers, log redaction."""
from __future__ import annotations

import logging

MAX_BODY = 64 * 1024  # a full conversation is about 10 kB; everything above this is refused before it is parsed

HEADERS = [
    (b"x-content-type-options", b"nosniff"),
    (b"referrer-policy", b"no-referrer"),
    (b"cache-control", b"no-store"),
    (b"content-security-policy", b"default-src 'none'; frame-ancestors 'none'"),
    (b"strict-transport-security", b"max-age=31536000"),
]


class Harden:
    """ASGI middleware: refuses bodies above `max_body` without buffering them, and adds the security headers.

    Without the limit, one 60 MB JSON request made the process use 1.3 GB while parsing it. The free instance has 512 MB,
    so a single request could kill it (and reset the daily limits, which live in memory).
    """

    def __init__(self, app, max_body: int = MAX_BODY):
        self.app, self.max_body = app, max_body

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        async def send_with_headers(message):
            if message["type"] == "http.response.start":
                have = {k.lower() for k, _ in message.get("headers", [])}
                message = {**message, "headers": [*message.get("headers", []), *((k, v) for k, v in HEADERS if k not in have)]}
            await send(message)

        async def refuse():
            await send_with_headers({"type": "http.response.start", "status": 413, "headers": [(b"content-type", b"application/json"), (b"connection", b"close")]})
            await send({"type": "http.response.body", "body": b'{"detail":"request_too_large"}'})

        length = dict(scope["headers"]).get(b"content-length", b"")
        if length and (not length.isdigit() or int(length) > self.max_body):
            return await refuse()
        # The declared length can be missing (chunked): read at most max_body, then hand the body to the app.
        chunks, size, more = [], 0, scope["method"] in ("POST", "PUT", "PATCH", "DELETE")
        while more:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            chunks.append(message.get("body", b""))
            size += len(chunks[-1])
            if size > self.max_body:
                return await refuse()
            more = message.get("more_body", False)
        body, sent = b"".join(chunks), False

        async def replay():
            nonlocal sent
            if not sent:
                sent = True
                return {"type": "http.request", "body": body, "more_body": False}
            return await receive()

        await self.app(scope, replay, send_with_headers)


class RedactingFormatter(logging.Formatter):
    """Replaces known secrets in the finished log line, so tracebacks and chained exceptions are covered too
    (an HTTP library can quote the Authorization header in its error)."""

    def __init__(self, fmt: str, secrets):
        super().__init__(fmt)
        self.secrets = secrets  # callable, read on every line

    def format(self, record: logging.LogRecord) -> str:
        text = super().format(record)
        for s in self.secrets():
            if s and len(s) >= 6:
                text = text.replace(s, "***")
        return text
