import { z } from "zod";
import { asFounder, type MemoryRow } from "@/lib/db";
import { currentFounder } from "@/lib/session";
import { bad, ok, sameOrigin } from "@/lib/http";

const Id = z.coerce.number().int().positive();
const Patch = z.object({ status: z.enum(["open", "done", "verified", "dropped"]) });

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return bad(403, "Cross-site request refused.");
  const founder = await currentFounder();
  const id = Id.safeParse((await ctx.params).id);
  const body = Patch.safeParse(await req.json().catch(() => null));
  if (!founder || !id.success || !body.success) return bad(400, "Request is not valid.");
  // No founder_id filter on purpose: row-level security is what limits this to the caller's rows.
  const rows = await asFounder<MemoryRow>(founder, (s) => [
    s`UPDATE memories SET status = ${body.data.status} WHERE id = ${id.data}
      RETURNING id, kind, text, status, due, created_at, expires_at`,
  ]);
  return rows.length ? ok({ memory: rows[0] }) : bad(404, "Entry not found.");
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return bad(403, "Cross-site request refused.");
  const founder = await currentFounder();
  const id = Id.safeParse((await ctx.params).id);
  if (!founder || !id.success) return bad(400, "Request is not valid.");
  const rows = await asFounder(founder, (s) => [s`DELETE FROM memories WHERE id = ${id.data} RETURNING id`]);
  return rows.length ? ok({ deleted: id.data }) : bad(404, "Entry not found.");
}
