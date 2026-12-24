"use client";

import Link from "next/link";
import { Loading, useStore } from "@/components/Store";
import { SESSIONS } from "@/content/sessions";
import { findCase } from "@/lib/content";
import { practiceNext, skillProgress } from "@/lib/progress";

const LEVELS = ["Not started", "Practiced", "Demonstrated", "Demonstrated in 2+ cases"];

export default function Progress() {
  const { state, ready } = useStore();
  if (!ready) return <Loading />;
  const skills = skillProgress(state);
  const next = practiceNext(state, 3);
  const name = (id: string) => findCase(state, id)?.name ?? id;
  return (
    <div data-testid="skills">
      <div className="eyebrow">Skills</div>
      <h1>What you&apos;ve shown, not what you&apos;ve read</h1>
      <p className="lede">
        A skill counts as <strong>demonstrated</strong> when a submitted deliverable passes the rules-based check <em>and</em> your self-assessment doesn&apos;t mark it missing — or when an AI review marks it met. Each piece of evidence says which. Showing it in a second case proves it transfers.
      </p>
      {next.length > 0 && (
        <section className="card">
          <h2>Practice next</h2>
          <ul className="tight">
            {next.map((n) => (
              <li key={n.skill.skillId}>
                <strong>{n.skill.name}</strong> — {n.reason} <Link href={`/learn/${n.session.id}`}>{n.session.id.toUpperCase()} {n.session.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="grid two">
        {skills.map((s) => (
          <section key={s.skillId} className="card" data-testid={`skill-${s.skillId}`}>
            <div className="spread">
              <h3 style={{ margin: 0 }}>{s.name}</h3>
              <span className="row" style={{ gap: 6 }} data-testid={`level-${s.skillId}`} data-level={s.level}>
                <span className="level">{[1, 2, 3].map((n) => <i key={n} className={n <= s.level ? "on" : ""} />)}</span>
                <span className="tiny">{LEVELS[s.level]}</span>
              </span>
            </div>
            <p className="small muted">{s.plain}</p>
            {s.demonstrated.length > 0 && (
              <ul className="tight small">
                {s.demonstrated.slice(0, 4).map((d, i) => (
                  <li key={i}>
                    {name(d.caseId)} · {d.sessionId.toUpperCase()} · {d.criterionLabel}{" "}
                    <span className={`tag ${d.source === "ai" ? "blue" : ""}`}>{d.source === "ai" ? "AI review" : "rules + self-assessment"}</span>
                  </li>
                ))}
              </ul>
            )}
            {s.level < 2 && s.gaps.length > 0 && <p className="tiny muted">Gap: {s.gaps[0].criterionLabel} ({name(s.gaps[0].caseId)})</p>}
            {s.level === 0 && <p className="tiny muted">First practiced in {SESSIONS.find((x) => x.rubric.some((c) => c.skill === s.skillId))?.id.toUpperCase()}.</p>}
          </section>
        ))}
      </div>
    </div>
  );
}
