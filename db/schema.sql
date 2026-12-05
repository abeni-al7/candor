-- Candor schema (Neon Postgres). Run as the database owner.
-- The app connects as candor_app: no BYPASSRLS, no ownership, so every policy below applies to it.

CREATE TABLE founders (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE memories (
  id bigserial PRIMARY KEY,
  founder_id uuid NOT NULL REFERENCES founders(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('commitment','assumption','fact')),
  text text NOT NULL CHECK (length(text) BETWEEN 3 AND 400),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','done','verified','dropped')),
  due text,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '90 days'
);
CREATE INDEX memories_founder_idx ON memories (founder_id, created_at DESC);
CREATE INDEX memories_expires_idx ON memories (expires_at);

-- Blind-review votes carry no identity at all.
CREATE TABLE review_votes (
  id bigserial PRIMARY KEY,
  case_id text NOT NULL,
  winner text NOT NULL CHECK (winner IN ('candid','baseline','tie')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Row-level security: a request only sees rows of the founder id it set with
-- set_config('app.founder_id', <id>, true) inside its own transaction. FORCE applies it to the owner too.
ALTER TABLE founders ENABLE ROW LEVEL SECURITY;
ALTER TABLE founders FORCE ROW LEVEL SECURITY;
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE memories FORCE ROW LEVEL SECURITY;

CREATE POLICY founder_self ON founders
  USING (id = nullif(current_setting('app.founder_id', true), '')::uuid)
  WITH CHECK (id = nullif(current_setting('app.founder_id', true), '')::uuid);

CREATE POLICY memory_owner ON memories
  USING (founder_id = nullif(current_setting('app.founder_id', true), '')::uuid)
  WITH CHECK (founder_id = nullif(current_setting('app.founder_id', true), '')::uuid);

-- Retention: expired memories are deleted for everyone by this one narrow function,
-- which runs with the owner's rights. The app role may call it and nothing more.
CREATE FUNCTION purge_expired_memories() RETURNS integer
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  WITH d AS (DELETE FROM memories WHERE expires_at <= now() RETURNING 1) SELECT count(*)::int FROM d
$$;
REVOKE ALL ON FUNCTION purge_expired_memories() FROM PUBLIC;

-- App role (created in the Neon console / API as a read_write role), then narrowed:
-- GRANT SELECT, INSERT, UPDATE, DELETE ON founders, memories TO candor_app;
-- GRANT SELECT, INSERT ON review_votes TO candor_app;
-- GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO candor_app;
GRANT EXECUTE ON FUNCTION purge_expired_memories() TO candor_app;
