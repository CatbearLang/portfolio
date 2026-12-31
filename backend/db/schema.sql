-- Everything the assistant keeps, in its own schema. Run by scripts/setup_db.py with the owner's connection;
-- the app connects as assistant_app, which can't create, change or delete anything it doesn't need.
CREATE EXTENSION IF NOT EXISTS vector;
CREATE SCHEMA IF NOT EXISTS assistant;

CREATE TABLE IF NOT EXISTS assistant.chunks (
  version   text NOT NULL,          -- fingerprint of the documents and the embedding model
  pos       int  NOT NULL,
  source    text NOT NULL,
  title     text NOT NULL,
  body      text NOT NULL,
  embedding vector NOT NULL,
  PRIMARY KEY (version, pos)
);

-- One row per question, with no text, time of day, address or identifier.
CREATE TABLE IF NOT EXISTS assistant.usage (
  day        date NOT NULL,
  channel    text NOT NULL CHECK (channel IN ('web', 'mcp')),
  outcome    text NOT NULL CHECK (outcome IN ('answered', 'no_info', 'action', 'declined', 'cached', 'limited', 'error', 'tool')),
  ms         int  NOT NULL CHECK (ms >= 0),
  calls      int  NOT NULL DEFAULT 0,
  tokens_in  int  NOT NULL DEFAULT 0,
  tokens_out int  NOT NULL DEFAULT 0,
  cost       numeric(12, 6)         -- null when the provider reports no price
);
CREATE INDEX IF NOT EXISTS usage_day ON assistant.usage (day);

CREATE TABLE IF NOT EXISTS assistant.daily (
  day  date NOT NULL,
  name text NOT NULL,
  n    int  NOT NULL,
  PRIMARY KEY (day, name)
);

DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'assistant_app') THEN
    CREATE ROLE assistant_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END $$;

ALTER ROLE assistant_app SET statement_timeout = '4s';
REVOKE ALL ON SCHEMA assistant FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA assistant FROM PUBLIC, assistant_app;
GRANT USAGE ON SCHEMA assistant TO assistant_app;
GRANT SELECT ON assistant.chunks TO assistant_app;
GRANT SELECT, INSERT ON assistant.usage TO assistant_app;
GRANT SELECT, INSERT, UPDATE ON assistant.daily TO assistant_app;

-- Second lock, in case the schema is ever exposed by a database API (Supabase): only assistant_app has a policy.
ALTER TABLE assistant.chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE assistant.usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE assistant.daily ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS app_reads ON assistant.chunks;
CREATE POLICY app_reads ON assistant.chunks FOR SELECT TO assistant_app USING (true);
DROP POLICY IF EXISTS app_uses ON assistant.usage;
CREATE POLICY app_uses ON assistant.usage FOR ALL TO assistant_app USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS app_uses ON assistant.daily;
CREATE POLICY app_uses ON assistant.daily FOR ALL TO assistant_app USING (true) WITH CHECK (true);
