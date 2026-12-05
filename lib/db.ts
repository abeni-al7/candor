// Every founder query runs in one transaction that first sets app.founder_id.
// Postgres row-level security (db/schema.sql) then hides every other founder's rows,
// so a bug in a WHERE clause still can't leak another founder's memory.
import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { MemoryKind, MemoryStatus } from "./guard";

let client: NeonQueryFunction<false, false> | null = null;
export function sql(): NeonQueryFunction<false, false> {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is missing");
    client = neon(url);
  }
  return client;
}

export interface MemoryRow {
  id: number;
  kind: MemoryKind;
  text: string;
  status: MemoryStatus;
  due: string | null;
  created_at: string;
  expires_at: string;
}

type Q = ReturnType<NeonQueryFunction<false, false>>;

/** Runs the queries as one founder. Returns the result of the last query. */
export async function asFounder<T = Record<string, unknown>>(founderId: string, build: (s: NeonQueryFunction<false, false>) => Q[]): Promise<T[]> {
  const s = sql();
  const results = await s.transaction([s`SELECT set_config('app.founder_id', ${founderId}, true)`, ...build(s)]);
  return results[results.length - 1] as T[];
}

export async function purgeExpired(): Promise<void> {
  await sql()`SELECT purge_expired_memories()`;
}

export async function listMemories(founderId: string): Promise<MemoryRow[]> {
  return asFounder<MemoryRow>(founderId, (s) => [
    s`SELECT id, kind, text, status, due, created_at, expires_at FROM memories
      WHERE expires_at > now() ORDER BY created_at DESC LIMIT 200`,
  ]);
}
