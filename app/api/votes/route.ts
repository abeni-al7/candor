import { z } from "zod";
import pairs from "@/data/blind-pairs.json";
import { sql } from "@/lib/db";
import { bad, ok, sameOrigin } from "@/lib/http";

const CASES = new Set(pairs.map((p) => p.case_id));
const Vote = z.object({ caseId: z.string().max(10), pick: z.enum(["A", "B", "tie"]) });

/** The visitor picks A, B or tie. The server maps that to a prompt variant, so the page never needs to know. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return bad(403, "Cross-site request refused.");
  const v = Vote.safeParse(await req.json().catch(() => null));
  if (!v.success || !CASES.has(v.data.caseId)) return bad(400, "Vote is not valid.");
  const pair = pairs.find((p) => p.case_id === v.data.caseId)!;
  const winner = v.data.pick === "tie" ? "tie" : pair[v.data.pick].variant;
  await sql()`INSERT INTO review_votes (case_id, winner) VALUES (${v.data.caseId}, ${winner})`;
  return ok({ recorded: true, winner, A: pair.A.variant, B: pair.B.variant }, 201);
}

export async function GET() {
  const rows = await sql()`SELECT winner, count(*)::int AS n FROM review_votes GROUP BY winner`;
  const tally = { candid: 0, baseline: 0, tie: 0 } as Record<string, number>;
  for (const r of rows) tally[r.winner as string] = r.n as number;
  return ok({ tally });
}
