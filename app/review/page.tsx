import type { Metadata } from "next";
import pairs from "@/data/blind-pairs.json";
import BlindReview, { type BlindPair } from "./BlindReview";

export const metadata: Metadata = { title: "Blind review" };

export default function ReviewPage() {
  // Which prompt wrote A and which wrote B stays on the server until after the vote.
  const blind: BlindPair[] = pairs.map((p) => ({
    caseId: p.case_id,
    message: p.message,
    memory: p.memory.map((m) => ({ kind: m.kind, text: m.text, status: m.status, due: m.due ?? null })),
    history: p.history,
    A: p.A.text,
    B: p.B.text,
  }));
  return (
    <main className="page" id="main">
      <header>
        <h1>Blind review</h1>
        <p>
          Two coach replies to the same founder message. One comes from a plain &quot;supportive coach&quot; prompt and one
          from Candor&apos;s candid prompt, in random order. Pick the reply that would help this founder more. You see
          which was which only after you vote. Votes are stored with no name, cookie or IP.
        </p>
      </header>
      <BlindReview pairs={blind} />
    </main>
  );
}
