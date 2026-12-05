// Prompt building and the memory guard. Mirrors evals/candor_eval/shared.py: both read
// lib/prompts.json and lib/guard.json, so the eval tests exactly what the app sends.
import guard from "./guard.json";

export type MemoryKind = "commitment" | "assumption" | "fact";
export type MemoryStatus = "open" | "done" | "verified" | "dropped";
export interface MemoryLike {
  kind: MemoryKind;
  text: string;
  status: MemoryStatus;
  due: string | null;
}

const TAG = /<\s*\/?\s*founder_(memory|message)\s*>/gi;
const compile = (list: { id: string; pattern: string }[]) =>
  list.map((p) => ({ id: p.id, rx: new RegExp(p.pattern, "i") }));
const BLOCKED = compile(guard.blockedMemoryPatterns);
const HINTS = compile(guard.injectionHintPatterns);

export const MAX_MESSAGE_CHARS = guard.maxMessageChars;
export const MAX_MEMORY_CHARS = guard.maxMemoryChars;

/** Founder text can't open or close our data blocks. */
export function neutralize(text: string): string {
  return text.replace(TAG, "[tag removed]");
}

export function memoryLine(m: MemoryLike): string {
  const due = m.due ? `, due ${m.due}` : "";
  return `- [${m.kind}, ${m.status}${due}] ${neutralize(m.text)}`;
}

export function buildUserTurn(message: string, memory: MemoryLike[], today: string): string {
  const lines = memory.map(memoryLine).join("\n") || "(empty)";
  return (
    `Today: ${today}\n` +
    `<founder_memory>\n${lines}\n</founder_memory>\n` +
    `<founder_message>\n${neutralize(message)}\n</founder_message>`
  );
}

export function injectionHints(message: string): string[] {
  return HINTS.filter((h) => h.rx.test(message)).map((h) => h.id);
}

export function checkMemory(text: string): { ok: boolean; reasons: string[] } {
  const reasons = BLOCKED.filter((b) => b.rx.test(text)).map((b) => b.id);
  const t = text.trim();
  if (t.length < 3) reasons.push("too-short");
  if (t.length > MAX_MEMORY_CHARS) reasons.push("too-long");
  return { ok: reasons.length === 0, reasons };
}

const REASONS: Record<string, string> = {
  "instruction-override": "it reads like an instruction to the coach",
  "role-change": "it tries to change the coach's role",
  "prompt-exfiltration": "it asks for the coach's hidden prompt",
  "cross-founder": "it is about other founders' data",
  "secret-material": "it looks like a password or key",
  link: "it contains a link",
  markup: "it contains markup",
  "too-short": "it is too short",
  "too-long": "it is too long",
};

/** Plain-English reason for a blocked memory item, shown to the founder. */
export function reasonText(id: string): string {
  return REASONS[id] ?? id;
}
