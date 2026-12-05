"use client";

import { Trash2 } from "lucide-react";
import type { MemoryStatus } from "@/lib/guard";
import { kindLabel, stamp, type Entry } from "@/lib/notebook";

const ACTIONS: Record<string, { status: MemoryStatus; label: string }[]> = {
  assumption: [
    { status: "verified", label: "Supported" },
    { status: "dropped", label: "Refuted" },
  ],
  commitment: [
    { status: "done", label: "Done" },
    { status: "dropped", label: "Drop" },
  ],
  fact: [],
};

export default function EntryCard({
  entry,
  no,
  onStatus,
  onDelete,
  busy,
}: {
  entry: Entry;
  no: string;
  onStatus?: (s: MemoryStatus) => void;
  onDelete?: () => void;
  busy?: boolean;
}) {
  const s = stamp(entry);
  const closed = entry.status !== "open";
  return (
    <article className="entry" aria-busy={busy || undefined}>
      <header className="entryhd">
        <span className="num">
          {no} · {kindLabel(entry.kind)}
          {entry.due ? ` · due ${entry.due}` : ""}
        </span>
        <span className={`stamp ${s.tone}`}>{s.label}</span>
      </header>
      <p>{entry.text}</p>
      {(onStatus || onDelete) && (
        <div className="entryacts">
          {onStatus &&
            (closed ? (
              <button type="button" className="mini" disabled={busy} onClick={() => onStatus("open")}>
                Reopen
              </button>
            ) : (
              ACTIONS[entry.kind].map((a) => (
                <button key={a.status} type="button" className="mini" disabled={busy} onClick={() => onStatus(a.status)}>
                  {a.label}
                </button>
              ))
            ))}
          {onDelete && (
            <button type="button" className="mini quiet" disabled={busy} onClick={onDelete} aria-label={`Delete ${no}`}>
              <Trash2 size={13} aria-hidden /> Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
