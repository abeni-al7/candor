import { NextResponse } from "next/server";
import { asFounder, listMemories } from "@/lib/db";
import { clearFounder, currentFounder } from "@/lib/session";
import { bad, ok, sameOrigin } from "@/lib/http";

/** Export: everything Candor stores about this founder, as a JSON download. */
export async function GET() {
  const founder = await currentFounder();
  const memories = founder ? await listMemories(founder) : [];
  const body = JSON.stringify(
    { exported_at: new Date().toISOString(), note: "Everything Candor stores about you. Chats are not stored.", memories },
    null,
    2,
  );
  return new NextResponse(body, {
    headers: {
      "content-type": "application/json",
      "content-disposition": 'attachment; filename="candor-notebook.json"',
      "cache-control": "no-store",
    },
  });
}

/** Delete everything: the founder row and, by cascade, every memory. Then forget the session. */
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return bad(403, "Cross-site request refused.");
  const founder = await currentFounder();
  if (founder) await asFounder(founder, (s) => [s`DELETE FROM founders WHERE id = ${founder}::uuid`]);
  await clearFounder();
  return ok({ deleted: true });
}
