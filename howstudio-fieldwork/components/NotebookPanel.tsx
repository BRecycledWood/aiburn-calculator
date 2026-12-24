"use client";

import { useState } from "react";
import { uid } from "@/lib/ids";
import type { Assumption, BusinessCase, Confidence } from "@/lib/types";
import { useStore } from "./Store";

/** Open questions and assumptions travel with the case through every session. */
export function NotebookPanel({ c, show }: { c: BusinessCase; show: ("openQuestions" | "assumptions")[] }) {
  const { state, update } = useStore();
  const nb = state.notebooks[c.id];
  const [newQ, setNewQ] = useState("");
  const [newA, setNewA] = useState("");
  const [answering, setAnswering] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  if (!nb || !show.length) return null;

  const setNb = (fn: (n: typeof nb) => typeof nb) =>
    update((s) => ({ ...s, notebooks: { ...s.notebooks, [c.id]: fn(s.notebooks[c.id]) } }));

  const open = nb.openQuestions.filter((q) => q.status === "open");
  const answered = nb.openQuestions.filter((q) => q.status === "answered");
  const cycle = (a: Assumption): Assumption["status"] => (a.status === "assumed" ? "confirmed" : a.status === "confirmed" ? "wrong" : "assumed");

  return (
    <aside className="card notebook" data-testid="notebook">
      <div className="eyebrow">Case notebook · {c.name}</div>
      {show.includes("openQuestions") && (
        <>
          <h3>Open questions ({open.length})</h3>
          <ul className="clean">
            {open.map((q) => (
              <li key={q.id}>
                {q.text}
                {answering === q.id ? (
                  <div style={{ marginTop: 6 }}>
                    <textarea rows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="What did you learn?" />
                    <button
                      className="btn small green"
                      style={{ marginTop: 4 }}
                      onClick={() => {
                        setNb((n) => ({ ...n, openQuestions: n.openQuestions.map((x) => (x.id === q.id ? { ...x, status: "answered", answer } : x)) }));
                        setAnswering(null);
                        setAnswer("");
                      }}
                    >
                      Save answer
                    </button>
                  </div>
                ) : (
                  <div><button className="linkbtn tiny" onClick={() => setAnswering(q.id)}>Mark answered</button></div>
                )}
              </li>
            ))}
          </ul>
          <div className="row" style={{ marginTop: 6 }}>
            <input type="text" value={newQ} onChange={(e) => setNewQ(e.target.value)} placeholder="Add an open question" aria-label="Add an open question" style={{ flex: 1 }} />
            <button
              className="btn small secondary"
              disabled={!newQ.trim()}
              onClick={() => {
                setNb((n) => ({ ...n, openQuestions: [...n.openQuestions, { id: uid("q"), text: newQ.trim(), status: "open", source: "Added by me" }] }));
                setNewQ("");
              }}
            >
              Add
            </button>
          </div>
          {answered.length > 0 && (
            <details style={{ marginTop: 8 }}>
              <summary className="small">Answered ({answered.length})</summary>
              <ul className="clean">
                {answered.map((q) => (
                  <li key={q.id}><span className="muted">{q.text}</span><br /><strong className="small">{q.answer}</strong></li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
      {show.includes("assumptions") && (
        <>
          <h3 style={{ marginTop: 14 }}>Assumptions in play</h3>
          <p className="tiny muted">Click a status to cycle: assumed → confirmed → wrong.</p>
          <ul className="clean">
            {nb.assumptions.map((a) => (
              <li key={a.id}>
                {a.text}{" "}
                <span className={`tag ${a.confidence === "low" ? "red" : a.confidence === "medium" ? "orange" : "green"}`}>{a.confidence}</span>{" "}
                <button
                  className={`tag ${a.status === "confirmed" ? "green" : a.status === "wrong" ? "red" : ""}`}
                  style={{ border: 0, cursor: "pointer" }}
                  onClick={() => setNb((n) => ({ ...n, assumptions: n.assumptions.map((x) => (x.id === a.id ? { ...x, status: cycle(x) } : x)) }))}
                >
                  {a.status}
                </button>
              </li>
            ))}
          </ul>
          <div className="row" style={{ marginTop: 6 }}>
            <input type="text" value={newA} onChange={(e) => setNewA(e.target.value)} placeholder="Add an assumption" aria-label="Add an assumption" style={{ flex: 1 }} />
            <button
              className="btn small secondary"
              disabled={!newA.trim()}
              onClick={() => {
                setNb((n) => ({ ...n, assumptions: [...n.assumptions, { id: uid("a"), text: newA.trim(), confidence: "low" as Confidence, status: "assumed" }] }));
                setNewA("");
              }}
            >
              Add
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
