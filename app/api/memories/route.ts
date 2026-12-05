import { z } from "zod";
import { checkMemory, MAX_MEMORY_CHARS } from "@/lib/guard";
import { asFounder, listMemories, purgeExpired, type MemoryRow } from "@/lib/db";
import { currentFounder, ensureFounder } from "@/lib/session";
import { bad, ok, sameOrigin } from "@/lib/http";

const MAX_ITEMS = 100;

export async function GET() {
  const founder = await currentFounder();
  if (!founder) return ok({ memories: [] });
  await purgeExpired();
  return ok({ memories: await listMemories(founder) });
}

const NewMemory = z.object({
  kind: z.enum(["commitment", "assumption", "fact"]),
  text: z.string().trim().min(3).max(MAX_MEMORY_CHARS),
  due: z.string().trim().max(40).nullable().optional(),
});

/** The founder approved one proposed item. The guard runs again here: the browser is not trusted. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return bad(403, "Cross-site request refused.");
  const parsed = NewMemory.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad(400, "Memory item is not valid.");
  const { kind, text } = parsed.data;
  const due = parsed.data.due || null;
  const g = checkMemory(text);
  if (!g.ok) return bad(422, `Not saved: ${g.reasons.join(", ")}.`);
  if (due && !checkMemory(due).ok) return bad(422, "Not saved: the due date text is not allowed.");

  const founder = await ensureFounder();
  const rows = await asFounder<MemoryRow & { n: number }>(founder, (s) => [
    s`INSERT INTO founders (id) VALUES (${founder}::uuid) ON CONFLICT (id) DO NOTHING`,
    s`INSERT INTO memories (founder_id, kind, text, due)
      SELECT ${founder}::uuid, ${kind}, ${text}, ${due}
      WHERE (SELECT count(*) FROM memories) < ${MAX_ITEMS}
      RETURNING id, kind, text, status, due, created_at, expires_at`,
  ]);
  if (!rows.length) return bad(409, `Your notebook is full (${MAX_ITEMS} entries). Delete some first.`);
  return ok({ memory: rows[0] }, 201);
}
