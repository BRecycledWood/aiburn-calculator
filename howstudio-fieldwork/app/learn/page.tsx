"use client";

import Link from "next/link";
import { Loading, useStore } from "@/components/Store";
import { SESSIONS, WEEK_TITLES } from "@/content/sessions";
import { SKILLS } from "@/content/skills";
import { latestVersion, sessionStatus } from "@/lib/progress";
import { scoreOf } from "@/lib/rubric";

export default function Curriculum() {
  const { state, ready, activeCase } = useStore();
  if (!ready) return <Loading />;
  return (
    <div data-testid="curriculum">
      <div className="eyebrow">Curriculum · 4 weeks · 12 sessions · 20–30 minutes each</div>
      <h1>The Fieldwork curriculum</h1>
      <p className="lede">
        Every session follows the same loop: learn one idea with a worked example → make a decision before seeing the answer key → create a reusable
        deliverable → review it against a rubric → revise, save and export → do a field assignment.
      </p>
      {activeCase ? (
        <p className="small">Showing progress for <strong>{activeCase.name}</strong>. <Link href="/cases">Switch case</Link></p>
      ) : (
        <p className="small"><Link href="/">Pick a case</Link> to start.</p>
      )}
      {[1, 2, 3, 4].map((w) => (
        <section key={w} className="card">
          <div className="week-head">
            <span className="tag orange">Week {w}</span>
            <h2 style={{ margin: 0 }}>{WEEK_TITLES[w].title}</h2>
          </div>
          <p className="small muted" style={{ marginTop: 6 }}>By the end: {WEEK_TITLES[w].outcome}</p>
          {SESSIONS.filter((s) => s.week === w).map((s) => {
            const st = activeCase ? sessionStatus(state, activeCase.id, s.id) : "not-started";
            const v = activeCase ? latestVersion(state, activeCase.id, s.id) : undefined;
            return (
              <div key={s.id} className="session-row" data-testid={`row-${s.id}`}>
                <div>
                  <div className="eyebrow">{s.id.toUpperCase()} · ~{s.minutes} min · {s.deliverable.title}</div>
                  <strong>{s.title}</strong>
                  <div className="row tiny" style={{ marginTop: 4 }}>
                    {s.skills.map((k) => <span key={k} className="tag">{SKILLS.find((x) => x.id === k)?.name}</span>)}
                  </div>
                </div>
                <div className="row">
                  {st === "done" && <span className="tag green">Done</span>}
                  {st === "in-progress" && <span className="tag orange">In progress</span>}
                  {v && <span className="tag">v{v.n} · {scoreOf(v.scripted)}%</span>}
                  <Link className="btn small secondary" href={`/learn/${s.id}`}>{st === "not-started" ? "Open" : st === "done" ? "Review" : "Resume"}</Link>
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
