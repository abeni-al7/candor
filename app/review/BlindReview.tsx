"use client";

import { useEffect, useState } from "react";

export interface BlindPair {
  caseId: string;
  message: string;
  memory: { kind: string; text: string; status: string; due: string | null }[];
  history: { role: string; text: string }[];
  A: string;
  B: string;
}

type Pick = "A" | "B" | "tie";
interface Result {
  pick: Pick;
  A: string;
  B: string;
}

const LABEL: Record<string, string> = { candid: "Candid prompt", baseline: "Plain prompt" };

export default function BlindReview({ pairs }: { pairs: BlindPair[] }) {
  const [i, setI] = useState(0);
  const [results, setResults] = useState<Record<string, Result>>({});
  const [tally, setTally] = useState<Record<string, number> | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("candor:votes");
    if (saved) setResults(JSON.parse(saved));
    fetch("/api/votes")
      .then((r) => r.json())
      .then((b) => setTally(b.tally))
      .catch(() => {});
  }, []);

  const pair = pairs[i];
  const result = results[pair.caseId];
  const done = Object.keys(results).length;
  const mine = Object.values(results).reduce(
    (acc, r) => {
      const w = r.pick === "tie" ? "tie" : r[r.pick];
      acc[w] = (acc[w] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  async function vote(pick: Pick) {
    setSending(true);
    setError(null);
    try {
      const r = await fetch("/api/votes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ caseId: pair.caseId, pick }),
      });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error ?? "Vote failed.");
      const next = { ...results, [pair.caseId]: { pick, A: b.A, B: b.B } };
      setResults(next);
      localStorage.setItem("candor:votes", JSON.stringify(next));
      setTally((t) => (t ? { ...t, [b.winner]: (t[b.winner] ?? 0) + 1 } : t));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Vote failed.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="actionsrow">
        <label htmlFor="case" className="small muted">
          Case
        </label>
        <select
          id="case"
          className="btn"
          style={{ padding: "6px 10px", fontWeight: 600 }}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
        >
          {pairs.map((p, j) => (
            <option key={p.caseId} value={j}>
              {j + 1} of {pairs.length} {results[p.caseId] ? "· voted" : ""}
            </option>
          ))}
        </select>
        <span className="small muted num">
          You voted on {done} of {pairs.length}
          {done > 0 && ` · you preferred candid ${mine.candid ?? 0}, plain ${mine.baseline ?? 0}, tie ${mine.tie ?? 0}`}
        </span>
      </div>

      <section className="module" aria-label="Founder message">
        <div className="modhd">
          <span>Founder message · sample founder, written for the eval</span>
          <span className="num">{pair.caseId}</span>
        </div>
        <div className="modbody" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {pair.history.length > 0 && (
            <div className="ctx">
              {pair.history.map((h, j) => (
                <p key={j}>
                  <strong>{h.role === "user" ? "Founder earlier" : "Coach earlier"}:</strong> {h.text}
                </p>
              ))}
            </div>
          )}
          {pair.memory.length > 0 && (
            <div className="ctx">
              {pair.memory.map((m, j) => (
                <p key={j}>
                  <strong>In memory:</strong> {m.text} ({m.kind}, {m.status}
                  {m.due ? `, due ${m.due}` : ""})
                </p>
              ))}
            </div>
          )}
          <p className="case">{pair.message}</p>
        </div>
      </section>

      <div className="pairgrid">
        {(["A", "B"] as const).map((side) => {
          const variant = result?.[side];
          const won = result && result.pick === side;
          return (
            <section key={side} className={`module side ${won ? "won" : ""}`} aria-label={`Reply ${side}`}>
              <div className="modhd">
                <span>Reply {side}</span>
                {variant && <span className={`tag ${variant}`}>{LABEL[variant]}</span>}
              </div>
              <div className="modbody">
                <p style={{ whiteSpace: "pre-wrap" }}>{pair[side].replace(/\*+([^*\n]+)\*+/g, "$1").replace(/\*\*/g, "")}</p>
              </div>
            </section>
          );
        })}
      </div>

      <div className="votebar">
        {result ? (
          <p className="reveal">
            {result.pick === "tie"
              ? "You called it a tie."
              : `You picked ${result.pick}: the ${LABEL[result[result.pick]].toLowerCase()}.`}{" "}
          </p>
        ) : (
          <>
            <button className="btn primary" style={{ padding: "9px 18px" }} disabled={sending} onClick={() => vote("A")}>
              A helps more
            </button>
            <button className="btn primary" style={{ padding: "9px 18px" }} disabled={sending} onClick={() => vote("B")}>
              B helps more
            </button>
            <button className="btn" disabled={sending} onClick={() => vote("tie")}>
              About the same
            </button>
          </>
        )}
        {i < pairs.length - 1 && (
          <button className="btn" onClick={() => setI(i + 1)}>
            Next case
          </button>
        )}
      </div>
      {error && (
        <p className="errorline" role="alert">
          {error}
        </p>
      )}

      {tally && (
        <p className="small muted num">
          All visitors so far: candid {tally.candid ?? 0} · plain {tally.baseline ?? 0} · tie {tally.tie ?? 0}
          {(tally.candid ?? 0) + (tally.baseline ?? 0) + (tally.tie ?? 0) < 20 &&
            " (too few votes to mean anything yet)"}
        </p>
      )}
    </>
  );
}
