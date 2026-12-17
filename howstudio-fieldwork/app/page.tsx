"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loading, useStore } from "@/components/Store";
import { SAMPLE_CASES } from "@/content/cases";
import { PATTERNS } from "@/content/skills";
import { SESSIONS, WEEK_TITLES } from "@/content/sessions";
import { caseCompletion, nextSessionFor, practiceNext } from "@/lib/progress";
import { CaseBadges } from "@/components/CaseBadges";

export default function Home() {
  const { state, ready, activeCase, setActiveCase } = useStore();
  const router = useRouter();
  if (!ready) return <Loading />;

  if (!activeCase) {
    return (
      <div data-testid="first-screen">
        <div className="eyebrow">HOWstudio Fieldwork</div>
        <h1>Turn what you already build into paid implementation work.</h1>
        <p className="lede">
          Four weeks, twelve 20–30 minute sessions. Each one: a short idea, a real decision, one reusable deliverable, a rubric review, and a field
          assignment. Pick how you want to start.
        </p>
        <div className="choice-grid" style={{ marginTop: 20 }}>
          <section className="card green">
            <div className="eyebrow">Option A</div>
            <h2>Practice on a sample case</h2>
            <p className="muted small">Fictional businesses with synthetic records, a buyer, constraints and messy exceptions. Enough to run the whole capstone.</p>
            <ul className="clean">
              {SAMPLE_CASES.map((c) => (
                <li key={c.id} style={{ marginBottom: 10 }}>
                  <button
                    className="option"
                    data-testid={`pick-${c.id}`}
                    onClick={() => {
                      setActiveCase(c.id);
                      router.push(`/learn/${SESSIONS[0].id}`);
                    }}
                  >
                    <strong>{c.name}</strong> <span className="tag">{PATTERNS[c.pattern].name}</span>
                    <CaseBadges c={c} />
                    <span className="fb">{c.industry} — {c.tagline}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className="card hero">
            <div className="eyebrow">Option B</div>
            <h2>Bring a real opportunity</h2>
            <p className="muted small">
              Describe a business you know, how the workflow runs today, what you&apos;ve seen and what you still don&apos;t know. Partial information is
              fine: gaps become open questions you carry into discovery.
            </p>
            <Link href="/cases/new" className="btn orange" data-testid="start-custom">
              Enter my own case
            </Link>
            <p className="tiny muted" style={{ marginTop: 12 }}>Stays in this browser. Nothing is sent anywhere unless you explicitly request AI coaching.</p>
          </section>
        </div>
      </div>
    );
  }

  const next = nextSessionFor(state, activeCase.id);
  const { done, total } = caseCompletion(state, activeCase.id);
  const suggestions = practiceNext(state);
  const nb = state.notebooks[activeCase.id];
  const openQs = nb?.openQuestions.filter((q) => q.status === "open").length ?? 0;

  return (
    <div data-testid="home">
      <div className="eyebrow">Today</div>
      <h1>Welcome back, Brad.</h1>
      <div className="grid side">
        <div>
          {next ? (
            <section className="card hero" data-testid="next-exercise">
              <div className="eyebrow">
                Next exercise · Week {next.week}: {WEEK_TITLES[next.week].title} · ~{next.minutes} min
              </div>
              <h2>{next.title}</h2>
              <p className="muted">{next.objective}</p>
              <p className="small">
                Case: <strong>{activeCase.name}</strong> · Deliverable: <strong>{next.deliverable.title}</strong>
              </p>
              <Link className="btn orange" href={`/learn/${next.id}`} data-testid="continue-btn">
                {state.progress[activeCase.id]?.[next.id] ? "Resume" : "Start"} session {next.id.toUpperCase()}
              </Link>
            </section>
          ) : (
            <section className="card green">
              <h2>Capstone complete for {activeCase.name}</h2>
              <p>You&apos;ve carried this case from discovery to support. Switch to another case to practice the same skills in a new industry.</p>
              <Link className="btn" href="/cases">Choose another case</Link>
            </section>
          )}
          <section className="card">
            <div className="spread">
              <h3>Capstone progress — {activeCase.name}</h3>
              <span className="tag">{done}/{total} sessions</span>
            </div>
            <div className="progressbar" aria-label={`${done} of ${total} sessions done`}>
              <div style={{ width: `${(done / total) * 100}%` }} />
            </div>
            <p className="small muted" style={{ marginTop: 10 }}>
              {openQs} open question{openQs === 1 ? "" : "s"} carried into discovery ·{" "}
              <Link href={`/cases/${activeCase.id}`}>Open case brief &amp; notebook</Link>
            </p>
          </section>
        </div>
        <aside>
          <section className="card">
            <h3>Practice next</h3>
            <ul className="clean">
              {suggestions.map((s) => (
                <li key={s.skill.skillId} style={{ marginBottom: 12 }}>
                  <strong>{s.skill.name}</strong>
                  <div className="small muted">{s.reason}</div>
                  <Link className="small" href={`/learn/${s.session.id}`}>Session {s.session.id.toUpperCase()}: {s.session.title}</Link>
                </li>
              ))}
            </ul>
            <Link href="/progress" className="small">All skills →</Link>
          </section>
          <section className="card">
            <h3>Practice modes</h3>
            <p className="small"><Link href="/practice/roleplay">Buyer role-play</Link> — discovery, pricing pushback, asking for the sale.</p>
            <p className="small"><Link href="/practice/office-hours">Office hours</Link> — get challenged on a saved deliverable.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
