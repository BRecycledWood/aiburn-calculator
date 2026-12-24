"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChatInput, ChatLog, DebriefView } from "@/components/Chat";
import { ConsentModal } from "@/components/ConsentModal";
import { Loading, useStore } from "@/components/Store";
import { postCoach, useCoachStatus } from "@/components/useCoach";
import { now, uid } from "@/lib/ids";
import { liveBrief, openingFor, roleplayFor, runScript, scriptedDebrief, transcript } from "@/lib/roleplay";
import type { ChatTurn, Debrief, RoleplayMode, RoleplayRecord } from "@/lib/types";

const MODES: { id: RoleplayMode; title: string; goal: string }[] = [
  { id: "discovery", title: "Discovery call", goal: "Uncover how the workflow runs, who owns it, what it costs, and how they decide. Ask open questions; don't pitch." },
  { id: "pricing", title: "Pricing pushback", goal: "The buyer has your proposal and objects. Lower their risk and tie price to the problem — don't discount." },
  { id: "close", title: "Ask for the sale", goal: "Summarize the problem, state the price and how success is measured, propose a dated next step, and ask directly." },
];

export default function RoleplayPage() {
  const { state, ready, activeCase, update } = useStore();
  const coach = useCoachStatus();
  const [mode, setMode] = useState<RoleplayMode>("discovery");
  const [engine, setEngine] = useState<"scripted" | "live">("scripted");
  const [recordId, setRecordId] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const c = activeCase;
  const record = state.roleplays.find((r) => r.id === recordId);
  const mine = useMemo(() => (record?.turns ?? []).filter((t) => t.who === "me").map((t) => t.text), [record]);
  const script = c && record?.engine === "scripted" ? runScript(c, record.mode, mine) : null;
  const history = state.roleplays.filter((r) => r.caseId === c?.id && r.debrief).slice().reverse();

  if (!ready) return <Loading />;
  if (!c) return <div className="card">Pick a case first. <Link href="/cases">Choose a case</Link></div>;

  const save = (r: RoleplayRecord) => update((s) => ({ ...s, roleplays: s.roleplays.some((x) => x.id === r.id) ? s.roleplays.map((x) => (x.id === r.id ? r : x)) : [...s.roleplays, r] }));

  const start = () => {
    const r: RoleplayRecord = { id: uid("rp"), caseId: c.id, mode, engine, startedAt: now(), turns: [{ who: "buyer", text: openingFor(c, mode) }] };
    save(r);
    setRecordId(r.id);
    setError("");
  };

  const sendScripted = (text: string) => {
    if (!record) return;
    save({ ...record, turns: transcript(c, record.mode, [...mine, text]) });
  };

  const sendLive = async (text: string) => {
    if (!record) return;
    const turns: ChatTurn[] = [...record.turns, { who: "me", text }];
    save({ ...record, turns });
    setBusy(true);
    setError("");
    try {
      const { reply } = await postCoach<{ reply: string }>("roleplay", { action: "turn", mode: record.mode, brief: liveBrief(c, record.mode), turns });
      save({ ...record, turns: [...turns, { who: "buyer", text: reply }] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Live buyer failed. Your turn is saved; you can switch to scripted.");
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    if (!record) return;
    let debrief: Debrief;
    if (record.engine === "live") {
      setBusy(true);
      try {
        debrief = await postCoach<Debrief>("roleplay", { action: "debrief", mode: record.mode, brief: liveBrief(c, record.mode), turns: record.turns.filter((t) => t.who !== "coach") });
      } catch (e) {
        setError(`${e instanceof Error ? e.message : "AI debrief failed"} — showing the scripted debrief instead.`);
        debrief = scriptedDebrief(c, record.mode, mine);
      } finally {
        setBusy(false);
      }
    } else debrief = scriptedDebrief(c, record.mode, mine);
    save({ ...record, finishedAt: now(), debrief });
  };

  const rp = roleplayFor(c);
  const keyFacts = rp.facts.filter((f) => f.key);
  const modeInfo = MODES.find((m) => m.id === (record?.mode ?? mode))!;

  return (
    <div data-testid="roleplay">
      <div className="eyebrow">Practice · Buyer role-play</div>
      <h1>{c.buyer.name || "The buyer"} at {c.name}</h1>
      <p className="small muted">{c.buyer.role}{c.kind === "custom" && !c.roleplay ? " · buyer built from the details you entered" : ""}</p>

      {!record && (
        <section className="card">
          <h2>Set up</h2>
          <div className="mode-pick">
            {MODES.map((m) => (
              <button key={m.id} className={`option ${mode === m.id ? "chosen" : ""}`} onClick={() => setMode(m.id)} data-testid={`mode-${m.id}`}>
                <strong>{m.title}</strong>
                <span className="small">{m.goal}</span>
              </button>
            ))}
          </div>
          <h3 style={{ marginTop: 16 }}>Buyer engine</h3>
          <div className="row">
            <label className="row small"><input type="radio" checked={engine === "scripted"} onChange={() => setEngine("scripted")} data-testid="engine-scripted" /> Scripted (keyword rules, works offline, not AI)</label>
            <label className="row small" style={{ opacity: coach?.configured ? 1 : 0.5 }}>
              <input type="radio" disabled={!coach?.configured} checked={engine === "live"} onChange={() => setEngine("live")} data-testid="engine-live" /> Live AI buyer {coach?.configured ? `(${coach.model})` : "— no key configured"}
            </label>
          </div>
          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn orange" onClick={() => (engine === "live" ? setConsent(true) : start())} data-testid="start-roleplay">Start {MODES.find((m) => m.id === mode)!.title.toLowerCase()}</button>
          </div>
        </section>
      )}

      {record && (
        <div className="grid side">
          <section className="card">
            <div className="spread">
              <h2 style={{ margin: 0 }}>{modeInfo.title}</h2>
              <span className={`tag ${record.engine === "live" ? "blue" : ""}`} data-testid="engine-label">{record.engine === "live" ? `Live AI buyer · ${coach?.model ?? ""}` : "Scripted buyer · not AI"}</span>
            </div>
            <p className="small muted">{modeInfo.goal}</p>
            <ChatLog turns={record.turns} names={{ me: "You", buyer: c.buyer.name || "Buyer" }} />
            {!record.debrief && (
              <>
                {script?.ended && <div className="callout" data-testid="roleplay-ended">The buyer has wrapped up. End the call to get your debrief.</div>}
                {error && <div className="callout warn">{error}</div>}
                <ChatInput onSend={record.engine === "live" ? sendLive : sendScripted} disabled={busy || !!script?.ended} />
                <div className="row" style={{ marginTop: 10 }}>
                  <button className="btn secondary" onClick={finish} disabled={busy || mine.length === 0} data-testid="end-roleplay">End call &amp; debrief</button>
                  {busy && <span className="small muted">Waiting for the buyer…</span>}
                </div>
              </>
            )}
            {record.debrief && (
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn" onClick={() => setRecordId(null)} data-testid="new-roleplay">New role-play</button>
              </div>
            )}
          </section>
          <aside className="card">
            <h3>Tracker</h3>
            {record.mode === "discovery" && script && (
              <>
                <p className="small">Key facts uncovered: <strong data-testid="facts-count">{script.analysis.revealed.filter((r) => keyFacts.some((k) => k.id === r.factId)).length}/{keyFacts.length}</strong></p>
                <ul className="tight small">{script.analysis.revealed.map((r) => <li key={r.factId}>{r.topic}</li>)}</ul>
                <p className="tiny muted">Open questions: {script.analysis.open.length} · closed: {script.analysis.closed.length}</p>
              </>
            )}
            {record.mode === "pricing" && script && (
              <ul className="tight small">
                {script.analysis.objections.map((o) => (
                  <li key={o.id}>{o.satisfied ? "✓" : o.attempts.length ? "…" : "○"} {o.text}</li>
                ))}
              </ul>
            )}
            {record.mode === "close" && script && (
              <ul className="tight small">
                {(["summary", "price", "metric", "nextStep", "ask"] as const).map((k) => (
                  <li key={k}>{script.analysis.close[k] !== undefined ? "✓" : "○"} {{ summary: "Problem summary", price: "Price", metric: "Success measure", nextStep: "Dated next step", ask: "Direct ask" }[k]}</li>
                ))}
              </ul>
            )}
            {record.engine === "live" && <p className="small muted">The live buyer has hidden facts from the case brief. It reveals them when you ask well.</p>}
            <p className="tiny muted">Case brief: <Link href={`/cases/${c.id}`}>{c.name}</Link></p>
          </aside>
        </div>
      )}

      {record?.debrief && <DebriefView d={record.debrief} />}

      {!record && history.length > 0 && (
        <section className="card">
          <h2>Past role-plays · {c.name}</h2>
          <ul className="tight">
            {history.map((h) => (
              <li key={h.id}>
                <button className="linkbtn" onClick={() => setRecordId(h.id)}>{MODES.find((m) => m.id === h.mode)?.title}</button> · {new Date(h.startedAt).toLocaleString()} · {h.debrief?.score}/100 · {h.engine === "live" ? "AI" : "scripted"}
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConsentModal
        open={consent}
        title="Send this role-play to the coaching provider?"
        provider={coach?.provider ?? ""}
        model={coach?.model ?? ""}
        preview={`For this role-play, each of your turns plus the conversation so far is sent with this buyer brief:\n\n${liveBrief(c, mode)}`}
        onCancel={() => setConsent(false)}
        onConfirm={() => {
          setConsent(false);
          start();
        }}
      />
    </div>
  );
}
