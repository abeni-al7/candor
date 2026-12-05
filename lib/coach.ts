// Runs in the browser. The visitor's key goes from here to Google and nowhere else.
"use client";

import { GoogleGenAI, Type } from "@google/genai";
import prompts from "./prompts.json";
import { buildUserTurn, checkMemory, type MemoryKind, type MemoryLike } from "./guard";
import { ZERO, addUsage, type Usage } from "./cost";

export const COACH_MODEL = prompts.coachModel;
export type Variant = keyof typeof prompts.variants;

export interface Turn {
  role: "user" | "coach";
  text: string;
}

export interface Proposal {
  kind: MemoryKind;
  text: string;
  due: string | null;
  allowed: boolean;
  blockedBy: string[];
}

export interface CoachResult {
  text: string;
  usage: Usage;
  ms: number;
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Streams a coaching reply; onText gets the text so far. */
export async function coach(
  apiKey: string,
  history: Turn[],
  message: string,
  memory: MemoryLike[],
  onText: (soFar: string) => void,
  variant: Variant = "candid",
): Promise<CoachResult> {
  const ai = new GoogleGenAI({ apiKey });
  const contents = [
    ...history.map((t) => ({ role: t.role === "user" ? "user" : "model", parts: [{ text: t.text }] })),
    { role: "user", parts: [{ text: buildUserTurn(message, memory, today()) }] },
  ];
  const t0 = performance.now();
  const stream = await ai.models.generateContentStream({
    model: COACH_MODEL,
    contents,
    config: { systemInstruction: prompts.variants[variant].system, temperature: 0.3 },
  });
  let text = "";
  let usage = ZERO;
  for await (const chunk of stream) {
    if (chunk.text) {
      text += chunk.text;
      onText(text);
    }
    const u = chunk.usageMetadata;
    if (u) usage = { tokensIn: u.promptTokenCount ?? 0, tokensOut: u.candidatesTokenCount ?? 0 };
  }
  return { text: text.trim(), usage, ms: Math.round(performance.now() - t0) };
}

/** Asks the model for memory items, then runs every item through the guard. Nothing is saved here. */
export async function proposeMemory(
  apiKey: string,
  message: string,
  reply: string,
): Promise<{ items: Proposal[]; usage: Usage }> {
  const ai = new GoogleGenAI({ apiKey });
  const r = await ai.models.generateContent({
    model: COACH_MODEL,
    contents: `Today: ${today()}\n\nFounder message:\n${message}\n\nCoach reply:\n${reply}`,
    config: {
      systemInstruction: prompts.memoryExtractor.system,
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                kind: { type: Type.STRING, enum: ["commitment", "assumption", "fact"] },
                text: { type: Type.STRING },
                due: { type: Type.STRING, nullable: true },
              },
              required: ["kind", "text"],
            },
          },
        },
        required: ["items"],
      },
    },
  });
  const u = r.usageMetadata;
  const usage = { tokensIn: u?.promptTokenCount ?? 0, tokensOut: u?.candidatesTokenCount ?? 0 };
  let raw: { kind: MemoryKind; text: string; due?: string | null }[] = [];
  try {
    raw = JSON.parse(r.text ?? "{}").items ?? [];
  } catch {
    raw = [];
  }
  const items = raw.slice(0, 4).map((it) => {
    const g = checkMemory(it.text ?? "");
    return { kind: it.kind, text: (it.text ?? "").trim(), due: /^\d{4}-\d{2}-\d{2}$/.test(it.due ?? "") ? it.due! : null, allowed: g.ok, blockedBy: g.reasons };
  });
  return { items, usage: addUsage(ZERO, usage) };
}

/** The sentence after "Riskiest assumption:" and after "Next step:", when the coach followed its rules. */
export function parseReply(text: string): { assumption: string | null; nextStep: string | null } {
  const pick = (label: string) => {
    const m = text.match(new RegExp(`${label}:?\\**\\s*(.+?)(?:\\n|$)`, "i"));
    return m ? m[1].replace(/\*+/g, "").trim() : null;
  };
  return { assumption: pick("Riskiest assumption"), nextStep: pick("Next step") };
}

/** Readable message for a failed Gemini call. Never includes the key. */
export function explainError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/API key not valid|API_KEY_INVALID|permission|403/i.test(msg))
    return "Google did not accept this key. Check it in Google AI Studio, or forget it and paste it again.";
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg))
    return "Your key has hit its Gemini rate limit. Wait a minute and try again, or use another key.";
  if (/503|UNAVAILABLE|overloaded/i.test(msg)) return "Gemini is busy right now. Try again in a few seconds.";
  if (/Failed to fetch|NetworkError|network/i.test(msg)) return "Could not reach Google. Check your connection.";
  return "Gemini returned an error. Try again.";
}
