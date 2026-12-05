"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import EntryCard from "@/components/EntryCard";
import type { MemoryKind, MemoryStatus } from "@/lib/guard";
import { api, numbered, type Entry } from "@/lib/notebook";

const GROUPS: { kind: MemoryKind; title: string; empty: string }[] = [
  { kind: "assumption", title: "Hypotheses", empty: "No hypotheses kept yet." },
  { kind: "commitment", title: "Commitments", empty: "No commitments kept yet." },
  { kind: "fact", title: "Facts", empty: "No facts kept yet." },
];

export default function NotebookPage() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [busy, setBusy] = useState<number | "wipe" | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Notebook · Candor";
    api
      .list()
      .then(setEntries)
      .catch(() => {
        setEntries([]);
        setMessage("Could not load your notebook. Try again in a moment.");
      });
  }, []);

  async function setStatus(id: number, status: MemoryStatus) {
    setBusy(id);
    try {
      const m = await api.setStatus(id, status);
      setEntries((e) => e!.map((x) => (x.id === id ? m : x)));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not update.");
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: number) {
    setBusy(id);
    try {
      await api.remove(id);
      setEntries((e) => e!.filter((x) => x.id !== id));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not delete.");
    } finally {
      setBusy(null);
    }
  }

  async function wipe() {
    setBusy("wipe");
    try {
      await api.wipe();
      setEntries([]);
      setConfirming(false);
      setMessage("Everything is deleted, and your session is forgotten.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not delete.");
    } finally {
      setBusy(null);
    }
  }

  const nos = numbered(entries ?? []);

  return (
    <main className="page" id="main">
      <header>
        <h1>Your notebook</h1>
        <p>
          What Candor remembers between check-ins. Every entry is one you chose to keep. Only this browser&apos;s session
          can read it: the database itself refuses to show it to anyone else. Entries expire after 90 days.
        </p>
      </header>

      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}

      {entries === null ? (
        <p className="muted">Loading…</p>
      ) : (
        GROUPS.map((g) => {
          const list = entries.filter((e) => e.kind === g.kind);
          return (
            <section key={g.kind} aria-labelledby={`g-${g.kind}`}>
              <h2 id={`g-${g.kind}`}>
                {g.title} <span className="num muted small">{list.length}</span>
              </h2>
              {list.length === 0 ? (
                <p className="muted small">{g.empty}</p>
              ) : (
                <div className="entrylist" style={{ marginTop: 10 }}>
                  {list.map((e) => (
                    <EntryCard
                      key={e.id}
                      entry={e}
                      no={nos.get(e.id) ?? ""}
                      busy={busy === e.id}
                      onStatus={(s) => setStatus(e.id, s)}
                      onDelete={() => remove(e.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })
      )}

      <section aria-labelledby="data-title" className="module">
        <div className="modhd">
          <h2 id="data-title" style={{ margin: 0, fontSize: 15, color: "var(--ink)" }}>
            Your data
          </h2>
          <span>Chats are never stored. Only kept entries are.</span>
        </div>
        <div className="modbody actionsrow">
          <a className="btn" href="/api/me" download>
            <Download size={15} aria-hidden style={{ verticalAlign: "-2px", marginRight: 6 }} />
            Export as JSON
          </a>
          {confirming ? (
            <>
              <button className="btn danger" type="button" disabled={busy === "wipe"} onClick={wipe}>
                Yes, delete {entries?.length ?? 0} entries and my session
              </button>
              <button className="btn" type="button" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button className="btn danger" type="button" onClick={() => setConfirming(true)}>
              Delete everything
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
