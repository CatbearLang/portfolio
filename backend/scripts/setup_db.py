"""Creates the tables and loads the passages. Safe to run again: run it after changing data/knowledge.

    ADMIN_DATABASE_URL=... python -m scripts.setup_db

It uses the owner's connection, which the app never needs. The first time, give the app's role a password yourself
(psql: \\password assistant_app, after ALTER ROLE assistant_app LOGIN) and set DATABASE_URL to connect as that role.
Until the passages in the database match the documents in the code, the app keeps searching in memory.
"""
import os

import psycopg

from app.config import Settings
from app.db import SCHEMA, load_chunks
from app.kb import KnowledgeBase, make_embedder


def main() -> None:
    s = Settings()
    kb = KnowledgeBase.from_dir(s.knowledge_dir, make_embedder(s.embedder, s.embed_model))
    with psycopg.connect(os.environ["ADMIN_DATABASE_URL"], autocommit=True) as conn:
        conn.execute(SCHEMA.read_text(encoding="utf-8"))
        load_chunks(conn, kb.version, kb.chunks, kb.vectors)
        conn.execute("DELETE FROM assistant.usage WHERE day < current_date - 180")
        conn.execute("DELETE FROM assistant.daily WHERE day < current_date - 7")
    print(f"{len(kb.chunks)} passages loaded, version {kb.version}, embedder {type(kb.embedder).__name__}")


if __name__ == "__main__":
    main()
