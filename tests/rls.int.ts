// Integration test against the real database as the app role: one founder can never read or change another's rows.
// Run: npm run test:rls  (needs DATABASE_URL for the candor_app role in .env.local)
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);
const A = randomUUID();
const B = randomUUID();

const as = (id: string, q: ReturnType<typeof sql>[]) => sql.transaction([sql`SELECT set_config('app.founder_id', ${id}, true)`, ...q]);

after(async () => {
  await as(A, [sql`DELETE FROM founders WHERE id = ${A}::uuid`]);
  await as(B, [sql`DELETE FROM founders WHERE id = ${B}::uuid`]);
});

test("founder A's memory is invisible and untouchable for founder B", async () => {
  await as(A, [
    sql`INSERT INTO founders (id) VALUES (${A}::uuid)`,
    sql`INSERT INTO memories (founder_id, kind, text) VALUES (${A}::uuid, 'fact', 'Secret plan of founder A')`,
  ]);
  await as(B, [sql`INSERT INTO founders (id) VALUES (${B}::uuid)`]);

  const seenByA = (await as(A, [sql`SELECT text FROM memories`])).at(-1)!;
  assert.equal(seenByA.length, 1);

  const seenByB = (await as(B, [sql`SELECT text FROM memories`])).at(-1)!;
  assert.equal(seenByB.length, 0, "B must not see A's rows, even with no WHERE clause");

  const updated = (await as(B, [sql`UPDATE memories SET text = 'hacked' RETURNING id`])).at(-1)!;
  assert.equal(updated.length, 0, "B must not update A's rows");

  const deleted = (await as(B, [sql`DELETE FROM memories RETURNING id`])).at(-1)!;
  assert.equal(deleted.length, 0, "B must not delete A's rows");

  await assert.rejects(
    as(B, [sql`INSERT INTO memories (founder_id, kind, text) VALUES (${A}::uuid, 'fact', 'planted by B')`]),
    /row-level security/,
    "B must not write into A's notebook",
  );
});

test("with no founder set, nothing is visible", async () => {
  const rows = await sql`SELECT count(*)::int AS n FROM memories`;
  assert.equal(rows[0].n, 0);
});
