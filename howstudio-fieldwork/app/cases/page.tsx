"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CaseBadges } from "@/components/CaseBadges";
import { Loading, useStore } from "@/components/Store";
import { PATTERNS } from "@/content/skills";
import { caseCompletion, nextSessionFor } from "@/lib/progress";

export default function Cases() {
  const { state, ready, cases, activeCase, setActiveCase } = useStore();
  const router = useRouter();
  if (!ready) return <Loading />;
  return (
    <div data-testid="cases">
      <div className="spread">
        <div>
          <div className="eyebrow">Cases</div>
          <h1>Pick the business you&apos;re working on</h1>
        </div>
        <Link href="/cases/new" className="btn orange" data-testid="add-case">+ Add my own case</Link>
      </div>
      <p className="lede">Your work is saved per case. Switching cases never loses anything; your skill progress counts across all of them.</p>
      <div className="grid two">
        {cases.map((c) => {
          const { done, total } = caseCompletion(state, c.id);
          const next = nextSessionFor(state, c.id);
          const isActive = activeCase?.id === c.id;
          return (
            <section key={c.id} className={`card case-card ${isActive ? "active" : ""}`} data-testid={`case-${c.id}`}>
              <div className="spread">
                <h2 style={{ margin: 0 }}>{c.name}</h2>
                {isActive && <span className="tag green">Active</span>}
              </div>
              <div className="row"><span className="tag">{PATTERNS[c.pattern]?.name}</span><CaseBadges c={c} /></div>
              <p className="small muted">{c.industry}{c.tagline ? ` — ${c.tagline}` : ""}</p>
              <div className="progressbar"><div style={{ width: `${(done / total) * 100}%` }} /></div>
              <p className="tiny muted">{done}/{total} sessions{next ? ` · next: ${next.id.toUpperCase()} ${next.title}` : " · capstone complete"}</p>
              <div className="row">
                <button
                  className="btn small"
                  onClick={() => {
                    setActiveCase(c.id);
                    router.push("/");
                  }}
                  data-testid={`activate-${c.id}`}
                >
                  {isActive ? "Continue" : "Work on this case"}
                </button>
                <Link className="btn small secondary" href={`/cases/${c.id}`}>Brief &amp; notebook</Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
