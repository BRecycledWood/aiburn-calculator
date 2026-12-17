"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChatInput, ChatLog } from "@/components/Chat";
import { ConsentModal } from "@/components/ConsentModal";
import { Loading, useStore } from "@/components/Store";
import { postCoach, useCoachStatus } from "@/components/useCoach";
import { SESSIONS } from "@/content/sessions";
import { now, uid } from "@/lib/ids";
import { versionToMarkdown } from "@/lib/markdown";
import { officeHoursScript } from "@/lib/officehours";
import type { ChatTurn, OfficeHoursRecord, Session, SubmissionVersion } from "@/lib/types";

export default function OfficeHours() {
  const { state, ready, activeCase, update } = useStore();
  const coach = useCoachStatus();
  const [pick, setPick] = useState<string>("");
  const [engine, setEngine] = useState<"scripted" | "live">("scripted");
  const [recordId, setRecordId] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const c = activeCase;
  const options = useMemo(() => {
    if (!c) return [] as { session: Session; v: SubmissionVersion }[];
    const subs = state.submissions[c.id] ?? {};
    return SESSIONS.flatMap((s) => {
      const vs = subs[s.id]?.versions ?? [];
      return vs.length ? [{ session: s, v: vs[vs.length - 1] }] : [];
    });
  }, [c, state.submissions]);

  const record = state.officeHours.find((r) => r.id === recordId);
  if (!ready) return <Loading />;
  if (!c) return <div className="card">Pick a case first. <Link href="/cases">Choose a case</Link></div>;

  const selected = options.find((o) => o.session.id === (pick || options[options.length - 1]?.session.id));
  const recSession = record ? SESSIONS.find((s) => s.id === record.sessionId) : undefined;
  const recVersion = record ? state.submissions[c.id]?.[record.sessionId]?.versions.find((v) => v.n === record.versionN) : undefined;
  const notebook = state.notebooks[c.id];
  const mine = (record?.turns ?? []).filter((t) => t.who === "me").map((t) => t.text);
  const scripted = record?.engine === "scripted" && recSession && recVersion ? officeHoursScript(recSession, c, recVersion, notebook, mine) : null;
  const done = scripted ? scripted.done : record ? mine.length >= 2 && record.turns[record.turns.length - 1]?.who === "coach" : false;

  const save = (r: OfficeHoursRecord) => update((s) => ({ ...s, officeHours: s.officeHours.some((x) => x.id === r.id) ? s.officeHours.map((x) => (x.id === r.id ? r : x)) : [...s.officeHours, r] }));

  const context = (session: Session, v: SubmissionVersion) =>
    [
      `CASE: ${c.name} (${c.industry}). Buyer: ${c.buyer.name}, ${c.buyer.role}. Workflow: ${c.workflowName}.`,
      "",
      "SUBMISSION:",
      versionToMarkdown(session, c, v, notebook),
      "",
      "RUBRIC:",
      ...session.rubric.map((cr) => `- ${cr.label}: ${cr.lookFor} (scripted check: ${v.scripted.find((r) => r.criterionId === cr.id)?.met ? "pass" : "fail"}; self: ${v.self?.[cr.id] ?? "not rated"})`),
    ].join("\n");

  const liveTurn = async (r: OfficeHoursRecord, turns: ChatTurn[]) => {
    const session = SESSIONS.find((s) => s.id === r.sessionId)!;
    const v = state.submissions[c.id]?.[r.sessionId]?.versions.find((x) => x.n === r.versionN);
    if (!v) return;
    setBusy(true);
    setError("");
    try {
      const { reply } = await postCoach<{ reply: string }>("office-hours", { context: context(session, v), turns });
      save({ ...r, turns: [...turns, { who: "coach", text: reply }] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Live coach failed.");
    } finally {
      setBusy(false);
    }
  };

  const start = (eng: "scripted" | "live") => {
    if (!selected) return;
    const base: OfficeHoursRecord = { id: uid("oh"), caseId: c.id, sessionId: selected.session.id, versionN: selected.v.n, engine: eng, startedAt: now(), turns: [] };
    if (eng === "scripted") base.turns = officeHoursScript(selected.session, c, selected.v, notebook, []).turns;
    save(base);
    setRecordId(base.id);
    if (eng === "live") liveTurn(base, []);
  };

  const send = (text: string) => {
    if (!record || !recSession || !recVersion) return;
    if (record.engine === "scripted") {
      const out = officeHoursScript(recSession, c, recVersion, notebook, [...mine, text]);
      save({ ...record, turns: out.turns, revision: out.revision });
    } else {
      const turns: ChatTurn[] = [...record.turns, { who: "me", text }];
      save({ ...record, turns });
      liveTurn(record, turns);
    }
  };

  return (
    <div data-testid="office-hours">
      <div className="eyebrow">Practice · Office hours</div>
      <h1>Office hours · {c.name}</h1>
      {!record && (
        <section className="card">
          {options.length === 0 ? (
            <p>No saved deliverables for this case yet. <Link href="/learn">Submit one in a session</Link> and bring it here.</p>
          ) : (
            <>
              <label className="small">Which deliverable?</label>
              <select value={selected?.session.id} onChange={(e) => setPick(e.target.value)} data-testid="oh-pick">
                {options.map((o) => (
                  <option key={o.session.id} value={o.session.id}>{o.session.id.toUpperCase()} · {o.session.deliverable.title} (v{o.v.n})</option>
                ))}
              </select>
              <div className="row" style={{ marginTop: 12 }}>
                <label className="row small"><input type="radio" checked={engine === "scripted"} onChange={() => setEngine("scripted")} /> Scripted coach (rubric-driven, not AI)</label>
                <label className="row small" style={{ opacity: coach?.configured ? 1 : 0.5 }}>
                  <input type="radio" disabled={!coach?.configured} checked={engine === "live"} onChange={() => setEngine("live")} /> Live AI coach {coach?.configured ? `(${coach.model})` : "— no key configured"}
                </label>
              </div>
              <button className="btn orange" style={{ marginTop: 12 }} onClick={() => (engine === "live" ? setConsent(true) : start("scripted"))} data-testid="start-oh">Start office hours</button>
            </>
          )}
        </section>
      )}
      {record && recSession && (
        <section className="card">
          <div className="spread">
            <h2 style={{ margin: 0 }}>{recSession.deliverable.title} · v{record.versionN}</h2>
            <span className={`tag ${record.engine === "live" ? "blue" : ""}`}>{record.engine === "live" ? "Live AI coach" : "Scripted coach · not AI"}</span>
          </div>
          <ChatLog turns={record.turns} names={{ me: "You", coach: "Coach" }} />
          {error && <div className="callout warn">{error}</div>}
          {!done && <ChatInput onSend={send} disabled={busy} />}
          {busy && <p className="small muted">Coach is thinking…</p>}
          {done && (
            <div className="callout green" data-testid="oh-done">
              Session complete. {record.revision ? <>Revision to make: <strong>{record.revision}</strong></> : "Apply the revision above."}
              <div className="row" style={{ marginTop: 10 }}>
                <Link className="btn small" href={`/learn/${record.sessionId}?revise=1`} data-testid="oh-revise">Revise this deliverable</Link>
                <button className="btn small secondary" onClick={() => setRecordId(null)}>Another session</button>
              </div>
            </div>
          )}
        </section>
      )}
      <ConsentModal
        open={consent}
        title="Send this deliverable to the coaching provider?"
        provider={coach?.provider ?? ""}
        model={coach?.model ?? ""}
        preview={selected ? context(selected.session, selected.v) : ""}
        onCancel={() => setConsent(false)}
        onConfirm={() => {
          setConsent(false);
          start("live");
        }}
      />
    </div>
  );
}
