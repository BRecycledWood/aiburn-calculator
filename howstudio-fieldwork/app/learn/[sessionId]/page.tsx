"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { Loading, useStore } from "@/components/Store";
import { Markdown } from "@/components/Markdown";
import { NotebookPanel } from "@/components/NotebookPanel";
import { ConsentModal } from "@/components/ConsentModal";
import { postCoach, useCoachStatus } from "@/components/useCoach";
import { SESSIONS, WEEK_TITLES } from "@/content/sessions";
import { SKILLS } from "@/content/skills";
import { findSession, scenarioFor, transferCase } from "@/lib/content";
import { now } from "@/lib/ids";
import { versionToMarkdown, safeFilename } from "@/lib/markdown";
import { runScriptedCheck, scoreOf } from "@/lib/rubric";
import { fill } from "@/lib/tokens";
import { downloadText } from "@/lib/download";
import type { AiReview, AppState, BusinessCase, SelfRating, Session, SessionProgress, Submission } from "@/lib/types";

const STEPS = ["Teach", "Decide", "Create", "Review", "Revise & export", "Field work"];

export default function SessionPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = use(params);
  const { state, ready, activeCase, update } = useStore();
  const session = findSession(sessionId);

  if (!ready) return <Loading />;
  if (!session) return <div className="card">Session not found. <Link href="/learn">Back to curriculum</Link></div>;
  if (!activeCase)
    return (
      <div className="card hero">
        <h2>Pick a case first</h2>
        <p>Every session runs against a business case so the examples and feedback fit. Choose a sample case or enter your own.</p>
        <Link className="btn" href="/">Choose a case</Link>
      </div>
    );
  return <SessionPlayer key={`${activeCase.id}:${session.id}`} session={session} c={activeCase} state={state} update={update} />;
}

function SessionPlayer({ session, c, state, update }: { session: Session; c: BusinessCase; state: AppState; update: (fn: (s: AppState) => AppState) => void }) {
  const progress: SessionProgress = state.progress[c.id]?.[session.id] ?? { step: 0 };
  const sub: Submission = state.submissions[c.id]?.[session.id] ?? { draft: {}, versions: [] };
  const [step, setStepLocal] = useState(progress.step ?? 0);
  const idx = SESSIONS.findIndex((s) => s.id === session.id);
  const nextSession = SESSIONS[idx + 1];

  const setProgress = (patch: Partial<SessionProgress>) =>
    update((s) => ({
      ...s,
      progress: { ...s.progress, [c.id]: { ...s.progress[c.id], [session.id]: { ...(s.progress[c.id]?.[session.id] ?? { step: 0 }), ...patch } } },
    }));
  const setSub = (fn: (x: Submission) => Submission) =>
    update((s) => {
      const cur = s.submissions[c.id]?.[session.id] ?? { draft: {}, versions: [] };
      return { ...s, submissions: { ...s.submissions, [c.id]: { ...s.submissions[c.id], [session.id]: fn(cur) } } };
    });
  const goto = (n: number) => {
    setStepLocal(n);
    setProgress({ step: n });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Persist that the session was opened (so Home can "resume").
  useEffect(() => {
    if (!state.progress[c.id]?.[session.id]) setProgress({ step: 0 });
    // Arriving from office hours or the library with ?revise=1: load the latest version into the draft.
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("revise") === "1" && sub.versions.length) {
      setSub((x) => ({ ...x, draft: { ...x.versions[x.versions.length - 1].fields } }));
      goto(2);
      window.history.replaceState(null, "", window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const latest = sub.versions[sub.versions.length - 1];
  const reached = (n: number) => {
    if (n <= 1) return true;
    if (n === 2) return !!progress.decision;
    if (n >= 3) return !!latest;
    return false;
  };

  return (
    <div data-testid="session-player">
      <div className="eyebrow">
        Week {session.week} · {WEEK_TITLES[session.week].title} · Session {session.id.toUpperCase()} · ~{session.minutes} min
      </div>
      <h1>{session.title}</h1>
      <p className="lede">{session.objective}</p>
      <div className="row small">
        Case: <strong data-testid="session-case-name">{c.name}</strong> <span className="muted">({c.industry})</span> · Skills:
        {session.skills.map((sk) => (
          <span key={sk} className="tag green">{SKILLS.find((x) => x.id === sk)?.name}</span>
        ))}
        {progress.completedAt && <span className="tag green">Completed</span>}
      </div>
      <ol className="stepper" aria-label="Session steps">
        {STEPS.map((label, i) => (
          <li key={label} className={i === step ? "current" : i < step || (i <= 1 && progress.decision) ? "done" : ""}>
            <button onClick={() => reached(i) && goto(i)} disabled={!reached(i)} aria-current={i === step ? "step" : undefined}>
              {i + 1}. {label}
            </button>
          </li>
        ))}
      </ol>

      <div className={session.showNotebook.length && step >= 1 ? "grid side" : ""}>
        <div>
          {step === 0 && <TeachStep session={session} c={c} onNext={() => goto(1)} />}
          {step === 1 && (
            <DecideStep
              session={session}
              c={c}
              decision={progress.decision}
              onDecide={(id) => setProgress({ decision: id, decidedAt: now() })}
              onNext={() => goto(2)}
            />
          )}
          {step === 2 && (
            <CreateStep
              session={session}
              c={c}
              sub={sub}
              onDraft={(fields) => setSub((x) => ({ ...x, draft: fields, draftSavedAt: now() }))}
              onSubmit={(fields) => {
                setSub((x) => ({
                  ...x,
                  draft: fields,
                  versions: [...x.versions, { n: x.versions.length + 1, createdAt: now(), fields, scripted: runScriptedCheck(session, fields) }],
                }));
                goto(3);
              }}
            />
          )}
          {step === 3 && latest && (
            <ReviewStep
              session={session}
              c={c}
              sub={sub}
              onSelf={(critId, r) =>
                setSub((x) => {
                  const vs = [...x.versions];
                  const v = vs[vs.length - 1];
                  vs[vs.length - 1] = { ...v, self: { ...v.self, [critId]: r } };
                  return { ...x, versions: vs };
                })
              }
              onAi={(ai) =>
                setSub((x) => {
                  const vs = [...x.versions];
                  vs[vs.length - 1] = { ...vs[vs.length - 1], ai };
                  return { ...x, versions: vs };
                })
              }
              onRevise={() => {
                setSub((x) => ({ ...x, draft: { ...x.versions[x.versions.length - 1].fields } }));
                goto(2);
              }}
              onNext={() => goto(4)}
            />
          )}
          {step === 4 && latest && (
            <ExportStep
              session={session}
              c={c}
              sub={sub}
              notebook={state.notebooks[c.id]}
              onRevise={() => {
                setSub((x) => ({ ...x, draft: { ...x.versions[x.versions.length - 1].fields } }));
                goto(2);
              }}
              onNext={() => goto(5)}
            />
          )}
          {step === 5 && (
            <FieldStep
              session={session}
              c={c}
              progress={progress}
              canComplete={!!latest && !!progress.decision}
              onPatch={setProgress}
              nextSession={nextSession}
            />
          )}
        </div>
        {step >= 1 && <NotebookPanel c={c} show={session.showNotebook} />}
      </div>
    </div>
  );
}

function TeachStep({ session, c, onNext }: { session: Session; c: BusinessCase; onNext: () => void }) {
  const t = session.teach;
  return (
    <section className="card" data-testid="step-teach">
      <div className="eyebrow">Step 1 · The idea</div>
      <h2>{t.idea}</h2>
      <div className="prose">
        {t.body.map((p, i) => (
          <p key={i}>{fill(p, c)}</p>
        ))}
      </div>
      {t.jargon && (
        <div className="callout">
          <strong>Plain English</strong>
          <dl className="jargon" style={{ marginTop: 8 }}>
            {t.jargon.map((j) => (
              <div key={j.term}>
                <dt>{j.term}</dt>
                <dd>{j.plain}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <div className="callout green" data-testid="worked-example">
        <strong>{fill(t.workedExample.title, c)}</strong>
        <ul className="tight" style={{ marginTop: 8 }}>
          {t.workedExample.body.map((p, i) => (
            <li key={i}>{fill(p, c)}</li>
          ))}
        </ul>
        {c.kind === "custom" && <p className="tiny muted">Built from your case details. Anything marked [unknown] is a gap to fill in discovery.</p>}
      </div>
      <button className="btn" onClick={onNext} data-testid="to-decide">I&apos;ve got it — give me the situation</button>
    </section>
  );
}

function DecideStep({ session, c, decision, onDecide, onNext }: { session: Session; c: BusinessCase; decision?: string; onDecide: (id: string) => void; onNext: () => void }) {
  const { scenario, caseSpecific } = scenarioFor(session, c);
  const [pick, setPick] = useState<string | undefined>(decision);
  const locked = !!decision;
  return (
    <section className="card" data-testid="step-decide">
      <div className="eyebrow">Step 2 · Make the call {caseSpecific ? `· ${c.name}` : "· general scenario applied to your case"}</div>
      <p data-testid="scenario-situation">{fill(scenario.situation, c)}</p>
      <h3>{fill(scenario.question, c)}</h3>
      {scenario.options.map((o) => {
        const cls = locked ? (o.id === scenario.answer ? "correct" : o.id === decision ? "wrong" : "") : pick === o.id ? "chosen" : "";
        return (
          <button key={o.id} className={`option ${cls}`} onClick={() => !locked && setPick(o.id)} disabled={locked} data-testid={`option-${o.id}`}>
            <strong>{o.id.toUpperCase()}.</strong> {fill(o.text, c)}
            {locked && <span className="fb">{o.id === scenario.answer ? "✓ Answer key: " : ""}{fill(o.feedback, c)}</span>}
          </button>
        );
      })}
      {!locked ? (
        <button className="btn orange" disabled={!pick} onClick={() => pick && onDecide(pick)} data-testid="lock-decision">
          Lock in my decision, then show the answer key
        </button>
      ) : (
        <>
          <div className={`callout ${decision === scenario.answer ? "green" : "orange"}`} data-testid="decision-result">
            <strong>{decision === scenario.answer ? "Good call." : "Not quite — and that's useful."}</strong> {fill(scenario.takeaway, c)}
          </div>
          <button className="btn" onClick={onNext} data-testid="to-create">Now make the deliverable</button>
        </>
      )}
    </section>
  );
}

function CreateStep({ session, c, sub, onDraft, onSubmit }: { session: Session; c: BusinessCase; sub: Submission; onDraft: (f: Record<string, string>) => void; onSubmit: (f: Record<string, string>) => void }) {
  const d = session.deliverable;
  const [fields, setFields] = useState<Record<string, string>>(sub.draft ?? {});
  const [savedAt, setSavedAt] = useState(sub.draftSavedAt);
  const [show, setShow] = useState<"none" | "strong" | "fail">("none");

  // Autosave the draft shortly after typing stops.
  useEffect(() => {
    const t = setTimeout(() => {
      if (JSON.stringify(fields) !== JSON.stringify(sub.draft ?? {})) {
        onDraft(fields);
        setSavedAt(now());
      }
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields]);

  const filled = d.fields.filter((f) => (fields[f.id] ?? "").trim()).length;
  return (
    <section className="card" data-testid="step-create">
      <div className="eyebrow">Step 3 · Create · reusable deliverable</div>
      <h2>{d.title}</h2>
      <p className="muted">{d.purpose}</p>
      {sub.versions.length > 0 && <div className="callout">Revising version {sub.versions.length}. Submitting creates version {sub.versions.length + 1}; earlier versions are kept.</div>}
      <div className="row" style={{ marginBottom: 14 }}>
        <button className="btn small secondary" onClick={() => setShow(show === "strong" ? "none" : "strong")} data-testid="show-strong">
          {show === "strong" ? "Hide" : "Show"} strong example
        </button>
        <button className="btn small secondary" onClick={() => setShow(show === "fail" ? "none" : "fail")}>
          {show === "fail" ? "Hide" : "Show"} common failure
        </button>
      </div>
      {show === "strong" && (
        <div className="callout green" data-testid="strong-example">
          <strong>Strong example — written for {c.name}</strong>
          <Markdown text={fill(d.strongExample, c)} />
        </div>
      )}
      {show === "fail" && (
        <div className="callout red">
          <strong>Common failure</strong>
          <p style={{ fontStyle: "italic" }}>&ldquo;{d.commonFailure.example}&rdquo;</p>
          <p className="small"><strong>Why it fails:</strong> {d.commonFailure.why}</p>
        </div>
      )}
      {d.fields.map((f) => (
        <label className="field" key={f.id}>
          <span>{f.label}</span>
          <small>{fill(f.help, c)}</small>
          {f.rows === 1 ? (
            <input type="text" value={fields[f.id] ?? ""} placeholder={f.placeholder} onChange={(e) => setFields({ ...fields, [f.id]: e.target.value })} data-testid={`field-${f.id}`} />
          ) : (
            <textarea rows={f.rows ?? 3} value={fields[f.id] ?? ""} placeholder={f.placeholder} onChange={(e) => setFields({ ...fields, [f.id]: e.target.value })} data-testid={`field-${f.id}`} />
          )}
        </label>
      ))}
      <div className="spread">
        <span className="small muted" data-testid="draft-status">{savedAt ? `Draft saved locally ${new Date(savedAt).toLocaleTimeString()}` : "Drafts save automatically."} · {filled}/{d.fields.length} fields</span>
        <button
          className="btn orange"
          disabled={filled === 0}
          onClick={() => {
            onDraft(fields);
            onSubmit(fields);
          }}
          data-testid="submit-deliverable"
        >
          Submit for review
        </button>
      </div>
    </section>
  );
}

function ReviewStep({
  session,
  c,
  sub,
  onSelf,
  onAi,
  onRevise,
  onNext,
}: {
  session: Session;
  c: BusinessCase;
  sub: Submission;
  onSelf: (critId: string, r: SelfRating) => void;
  onAi: (ai: AiReview) => void;
  onRevise: () => void;
  onNext: () => void;
}) {
  const v = sub.versions[sub.versions.length - 1];
  const prev = sub.versions[sub.versions.length - 2];
  const coach = useCoachStatus();
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const score = scoreOf(v.scripted);
  const met = session.rubric.filter((cr) => v.scripted.find((r) => r.criterionId === cr.id)?.met);
  const unmet = session.rubric.filter((cr) => !v.scripted.find((r) => r.criterionId === cr.id)?.met);
  const allSelf = session.rubric.every((cr) => v.self?.[cr.id]);

  const payload = useMemo(
    () => ({
      session: { id: session.id, title: session.title, deliverable: session.deliverable.title, fields: session.deliverable.fields.map((f) => ({ id: f.id, label: f.label })) },
      rubric: session.rubric.map((r) => ({ id: r.id, label: r.label, lookFor: r.lookFor })),
      caseSummary: `${c.name} — ${c.industry}. Workflow: ${c.workflowName}. Owner: ${c.workflowOwner || "unknown"}. Constraints: ${c.constraints.join("; ") || "none recorded"}.`,
      submission: v.fields,
    }),
    [session, c, v.fields],
  );
  const preview = [
    `CASE: ${payload.caseSummary}`,
    "",
    `DELIVERABLE: ${payload.session.deliverable}`,
    ...session.deliverable.fields.map((f) => `\n${f.label}:\n${v.fields[f.id] ?? ""}`),
    "",
    `RUBRIC: ${session.rubric.map((r) => r.label).join(" | ")}`,
  ].join("\n");

  return (
    <section data-testid="step-review">
      <div className="card">
        <div className="eyebrow">Step 4 · Review · version {v.n}</div>
        <div className="spread">
          <h2>Scripted checklist: {score}%</h2>
          <span className="tag">Rules-based · not AI</span>
        </div>
        <p className="small muted">
          The scripted checklist only checks structure (is there a number, a price, an owner, enough detail?). It can&apos;t judge whether your thinking is
          good. {coach?.configured ? "That's what your self-assessment and the optional AI review are for." : "That's what your self-assessment is for."} Each source is labelled separately.
          {prev && ` Previous version scored ${scoreOf(prev.scripted)}%.`}
        </p>
        <div className="grid two">
          <div className="callout green">
            <strong>What&apos;s strong</strong>
            {met.length ? <ul className="tight">{met.map((cr) => <li key={cr.id}>{fill(cr.strong, c)}</li>)}</ul> : <p className="small">Nothing passes the checklist yet — that&apos;s normal on a first draft.</p>}
          </div>
          <div className="callout orange">
            <strong>What&apos;s missing</strong>
            {unmet.length ? <ul className="tight">{unmet.map((cr) => <li key={cr.id}>{fill(cr.missing, c)}</li>)}</ul> : <p className="small">The checklist found nothing missing. Now judge the quality honestly below.</p>}
          </div>
        </div>
        <div className="callout">
          <strong>Evidence that would change the recommendation</strong>
          <ul className="tight">
            {session.rubric.slice(0, 3).map((cr) => <li key={cr.id}>{fill(cr.evidence, c)}</li>)}
          </ul>
        </div>
      </div>

      <div className="card">
        <h3>Rubric — criterion by criterion</h3>
        <p className="small muted">Rate yourself on each. Be strict: a skill only counts as demonstrated when the checklist passes and you don&apos;t rate it missing (or an AI review marks it met).</p>
        {session.rubric.map((cr) => {
          const r = v.scripted.find((x) => x.criterionId === cr.id);
          const ai = v.ai?.items.find((i) => i.criterionId === cr.id);
          return (
            <div key={cr.id} className={`rubric-row ${r?.met ? "met" : "unmet"}`} data-testid={`crit-${cr.id}`}>
              <div className="spread">
                <strong>{cr.label}</strong>
                <span className={`tag ${r?.met ? "green" : "orange"}`}>Checklist: {r?.met ? "pass" : "needs work"}</span>
              </div>
              <div className="small muted">Looks for: {cr.lookFor} · Skill: {SKILLS.find((s) => s.id === cr.skill)?.name}</div>
              {!r?.met && r?.failedRules.length ? <div className="small">Rule not met: {r.failedRules.join("; ")}</div> : null}
              {!r?.met && <div className="small"><strong>Revision:</strong> {fill(cr.revision, c)}</div>}
              <div className="row" style={{ marginTop: 8 }}>
                <span className="tiny muted">Self-assessment:</span>
                <div className="selfrate">
                  {(["met", "partial", "missing"] as SelfRating[]).map((opt) => (
                    <button key={opt} className={v.self?.[cr.id] === opt ? "on" : ""} onClick={() => onSelf(cr.id, opt)} data-testid={`self-${cr.id}-${opt}`}>
                      {opt}
                    </button>
                  ))}
                </div>
                {ai && <span className="tag blue">AI review: {ai.status}</span>}
              </div>
              {ai && <div className="small" style={{ marginTop: 4 }}><em>AI note:</em> {ai.note}</div>}
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3>Compare with the examples</h3>
        <details>
          <summary>Strong example for {c.name}</summary>
          <Markdown text={fill(session.deliverable.strongExample, c)} />
        </details>
        <details>
          <summary>Common failure</summary>
          <p style={{ fontStyle: "italic" }}>&ldquo;{session.deliverable.commonFailure.example}&rdquo;</p>
          <p className="small">{session.deliverable.commonFailure.why}</p>
        </details>
      </div>

      <div className="card">
        <div className="spread">
          <h3>AI review (optional)</h3>
          <span className="tag blue">{coach?.configured ? `Live · ${coach.model}` : "Not configured"}</span>
        </div>
        {coach?.configured ? (
          <>
            <p className="small">Sends this deliverable, the rubric and a short case summary to the coaching provider. You&apos;ll see exactly what&apos;s sent first.</p>
            {v.ai ? (
              <div className="callout" data-testid="ai-review">
                <strong>AI review ({v.ai.provider}, {v.ai.model})</strong>
                <p>{v.ai.summary}</p>
                <p className="small"><strong>Next revision:</strong> {v.ai.nextRevision}</p>
              </div>
            ) : (
              <button className="btn secondary" onClick={() => setConsent(true)} disabled={busy} data-testid="request-ai-review">
                {busy ? "Reviewing…" : "Request AI review"}
              </button>
            )}
            {err && <div className="callout red small">{err}</div>}
          </>
        ) : (
          <p className="small muted" data-testid="no-key-note">
            No coaching key is configured, so reviews use the scripted checklist and your self-assessment. To enable AI review, add ANTHROPIC_API_KEY to
            .env.local (see README). Nothing is ever sent without your confirmation.
          </p>
        )}
      </div>

      <div className="row">
        <button className="btn secondary" onClick={onRevise} data-testid="revise-btn">Revise this deliverable</button>
        <button className="btn" onClick={onNext} disabled={!allSelf} data-testid="to-export">
          {allSelf ? "Save & continue to export" : "Rate every criterion to continue"}
        </button>
      </div>
      <ConsentModal
        open={consent}
        title="Send this deliverable for AI review?"
        provider={coach?.provider ?? ""}
        model={coach?.model ?? ""}
        preview={preview}
        onCancel={() => setConsent(false)}
        onConfirm={async () => {
          setConsent(false);
          setBusy(true);
          setErr(null);
          try {
            onAi(await postCoach<AiReview>("review", payload));
          } catch (e) {
            setErr(e instanceof Error ? e.message : String(e));
          } finally {
            setBusy(false);
          }
        }}
      />
    </section>
  );
}

function ExportStep({ session, c, sub, notebook, onRevise, onNext }: { session: Session; c: BusinessCase; sub: Submission; notebook: AppState["notebooks"][string]; onRevise: () => void; onNext: () => void }) {
  const v = sub.versions[sub.versions.length - 1];
  const md = versionToMarkdown(session, c, v, notebook);
  const [copied, setCopied] = useState(false);
  return (
    <section className="card" data-testid="step-export">
      <div className="eyebrow">Step 5 · Revise, save, export</div>
      <h2>Saved: {session.deliverable.title} v{v.n}</h2>
      <p className="small muted">Saved in this browser under {c.name}. Every version is kept. Find it later in <Link href="/work">My work</Link>.</p>
      <h3>Version history</h3>
      <ul className="tight">
        {sub.versions.map((x) => (
          <li key={x.n}>
            v{x.n} · {new Date(x.createdAt).toLocaleString()} · checklist {scoreOf(x.scripted)}%{x.ai ? " · AI reviewed" : ""}
          </li>
        ))}
      </ul>
      <div className="md" data-testid="markdown-preview">{md}</div>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn green" onClick={() => downloadText(`${safeFilename(c.name)}-${session.deliverable.id}-v${v.n}.md`, md)} data-testid="export-md">
          Download Markdown
        </button>
        <button
          className="btn secondary"
          onClick={async () => {
            await navigator.clipboard?.writeText(md).catch(() => undefined);
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy Markdown"}
        </button>
        <button className="btn secondary" onClick={onRevise}>Revise again</button>
        <button className="btn" onClick={onNext} data-testid="to-field">Field assignment →</button>
      </div>
    </section>
  );
}

function FieldStep({
  session,
  c,
  progress,
  canComplete,
  onPatch,
  nextSession,
}: {
  session: Session;
  c: BusinessCase;
  progress: SessionProgress;
  canComplete: boolean;
  onPatch: (p: Partial<SessionProgress>) => void;
  nextSession?: Session;
}) {
  const other = transferCase(session, c);
  const [transfer, setTransfer] = useState(progress.transferAnswer ?? "");
  // Reveal the answer key only on an explicit save, so blurring the box never shifts the layout under your cursor.
  const [revealed, setRevealed] = useState(!!progress.transferAnswer);
  const otherScenario = scenarioFor(session, other);
  return (
    <section data-testid="step-field">
      <div className="card hero">
        <div className="eyebrow">Step 6 · Field assignment · do this in the real business</div>
        <p>{fill(session.fieldAssignment, c)}</p>
        <p className="tiny muted">Any outreach is a draft. This app never sends messages on your behalf.</p>
        <label className="row small">
          <input type="checkbox" checked={!!progress.fieldAssignmentDone} onChange={(e) => onPatch({ fieldAssignmentDone: e.target.checked })} data-testid="field-done" />
          I&apos;ve done (or scheduled) this field assignment
        </label>
      </div>
      <div className="card">
        <div className="eyebrow">Transfer drill · second industry</div>
        <h3>Same skill, different business: {other.name}</h3>
        <p className="small muted">{other.industry}. {other.tagline}</p>
        <p className="small"><strong>Context:</strong> {other.workflowToday}</p>
        <p>{fill(session.transfer.prompt, other)}</p>
        <textarea rows={3} value={transfer} onChange={(e) => setTransfer(e.target.value)} onBlur={() => onPatch({ transferAnswer: transfer })} data-testid="transfer-answer" />
        {revealed && progress.transferAnswer && (
          <div className="callout green small" data-testid="transfer-key">
            <strong>Check yourself:</strong> {fill(otherScenario.scenario.takeaway, other)} The full {other.name} case is available in <Link href="/cases">Cases</Link> if you want to run it end to end.
          </div>
        )}
        <button
          className="btn small secondary"
          onClick={() => {
            onPatch({ transferAnswer: transfer });
            setRevealed(true);
          }}
          data-testid="save-transfer"
        >
          Save drill answer
        </button>
      </div>
      <div className="card">
        {progress.completedAt ? (
          <div className="callout green" data-testid="session-complete">Session complete for {c.name}. {nextSession && <Link href={`/learn/${nextSession.id}`}>Next: {nextSession.title} →</Link>}</div>
        ) : (
          <button className="btn orange" disabled={!canComplete} onClick={() => onPatch({ completedAt: now(), ...(transfer.trim() ? { transferAnswer: transfer } : {}) })} data-testid="complete-session">
            Mark session complete
          </button>
        )}
      </div>
    </section>
  );
}
