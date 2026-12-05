// Client helpers for the founder's notebook (memory) and how entries are labelled.
"use client";

import type { MemoryKind, MemoryStatus } from "./guard";

export interface Entry {
  id: number;
  kind: MemoryKind;
  text: string;
  status: MemoryStatus;
  due: string | null;
  created_at: string;
  expires_at: string;
}

const PREFIX: Record<MemoryKind, string> = { assumption: "H", commitment: "C", fact: "F" };
const KIND: Record<MemoryKind, string> = { assumption: "Hypothesis", commitment: "Commitment", fact: "Fact" };

/** Notebook numbers: H-1, H-2… per kind, oldest first, so a number never changes when new entries arrive. */
export function numbered(entries: Entry[]): Map<number, string> {
  const map = new Map<number, string>();
  const count: Record<string, number> = {};
  [...entries]
    .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id - b.id)
    .forEach((e) => {
      count[e.kind] = (count[e.kind] ?? 0) + 1;
      map.set(e.id, `${PREFIX[e.kind]}-${count[e.kind]}`);
    });
  return map;
}

export function nextNumber(entries: Entry[], kind: MemoryKind): string {
  return `${PREFIX[kind]}-${entries.filter((e) => e.kind === kind).length + 1}`;
}

export function kindLabel(kind: MemoryKind): string {
  return KIND[kind];
}

export type Stamp = { label: string; tone: "untested" | "testing" | "ok" | "bad" | "plain" };

function isOverdue(due: string | null): boolean {
  if (!due || !/^\d{4}-\d{2}-\d{2}/.test(due)) return false;
  return due.slice(0, 10) < new Date().toISOString().slice(0, 10);
}

export function stamp(e: Pick<Entry, "kind" | "status" | "due">): Stamp {
  if (e.kind === "assumption") {
    if (e.status === "verified") return { label: "Supported", tone: "ok" };
    if (e.status === "dropped") return { label: "Refuted", tone: "bad" };
    return { label: "Untested", tone: "untested" };
  }
  if (e.kind === "commitment") {
    if (e.status === "done") return { label: "Done", tone: "ok" };
    if (e.status === "dropped") return { label: "Dropped", tone: "plain" };
    return isOverdue(e.due) ? { label: "Overdue", tone: "bad" } : { label: "Open", tone: "untested" };
  }
  return { label: "Fact", tone: "plain" };
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(body.error ?? "Request failed.");
  return body as T;
}

export const api = {
  list: () => call<{ memories: Entry[] }>("/api/memories").then((b) => b.memories),
  keep: (item: { kind: MemoryKind; text: string; due: string | null }) =>
    call<{ memory: Entry }>("/api/memories", { method: "POST", body: JSON.stringify(item) }).then((b) => b.memory),
  setStatus: (id: number, status: MemoryStatus) =>
    call<{ memory: Entry }>(`/api/memories/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }).then((b) => b.memory),
  remove: (id: number) => call(`/api/memories/${id}`, { method: "DELETE" }),
  wipe: () => call("/api/me", { method: "DELETE" }),
};
