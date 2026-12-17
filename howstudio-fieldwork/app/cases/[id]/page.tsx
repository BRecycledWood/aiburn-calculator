"use client";

import Link from "next/link";
import { use } from "react";
import { CaseBadges } from "@/components/CaseBadges";
import { NotebookPanel } from "@/components/NotebookPanel";
import { Loading, useStore } from "@/components/Store";
import { PATTERNS } from "@/content/skills";
import { findCase } from "@/lib/content";
import { ensureNotebook } from "@/lib/notebook";
import { useEffect } from "react";

const Gap = ({ v, label }: { v?: string; label: string }) => (v && v.trim() ? <>{v}</> : <span className="tag red">unknown: {label}</span>);

export default function CaseBrief({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { state, ready, activeCase, setActiveCase, update } = useStore();
  const c = ready ? findCase(state, id) : undefined;
  useEffect(() => {
    if (c && !state.notebooks[c.id]) update((s) => ensureNotebook(s, c));
  }, [c, state.notebooks, update]);
  if (!ready) return <Loading />;
  if (!c) return <div className="card">Case not found. <Link href="/cases">Back to cases</Link></div>;
  const list = (xs: string[], label: string) => (xs.length ? <ul className="tight">{xs.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p><span className="tag red">unknown: {label}</span></p>);

  return (
    <div data-testid="case-brief">
      <div className="eyebrow">Case brief</div>
      <div className="spread">
        <h1>{c.name}</h1>
        <div className="row">
          {c.kind === "custom" && <Link className="btn small secondary" href={`/cases/${c.id}/edit`} data-testid="edit-case">Edit details</Link>}
          {activeCase?.id === c.id ? <span className="tag green">Active case</span> : <button className="btn small" onClick={() => setActiveCase(c.id)}>Make active</button>}
        </div>
      </div>
      <div className="row"><span className="tag">{PATTERNS[c.pattern]?.name}</span><CaseBadges c={c} /></div>
      <p className="lede">{c.industry}{c.tagline ? ` — ${c.tagline}` : ""}</p>
      {c.judgment && (
        <div className="callout">
          <strong>Judgment case.</strong>{" "}
          {c.judgment === "simpler-workflow" ? "Work out whether this needs a paid AI pilot at all, or whether a simpler workflow wins." : "Work out whether a pilot is worth selling here — discovery may say no."}
        </div>
      )}
      <div className="grid side">
        <div>
          <section className="card">
            <h2>Buyer brief</h2>
            <p><strong>{c.buyer.name || "Buyer"}</strong>{c.buyer.role ? `, ${c.buyer.role}` : ""}. {c.buyer.style}</p>
            <div className="grid two">
              <div><h3>Goals</h3>{list(c.buyer.goals, "goals")}</div>
              <div><h3>Worries</h3>{list(c.buyer.worries, "worries")}</div>
            </div>
            <h3>The business</h3>
            <p><Gap v={c.business} label="business" /></p>
            <p className="small"><strong>Customers:</strong> <Gap v={c.customers} label="customers" /></p>
          </section>
          <section className="card">
            <h2>The workflow: {c.workflowName || "unnamed"}</h2>
            <p><Gap v={c.workflowToday} label="how it works today" /></p>
            <table className="data">
              <tbody>
                <tr><th>Owner</th><td><Gap v={c.workflowOwner} label="owner" /></td></tr>
                <tr><th>Volume</th><td><Gap v={c.volume} label="volume" /></td></tr>
                <tr><th>Baseline</th><td><Gap v={c.baseline} label="baseline" /></td></tr>
                <tr><th>Cost of problem</th><td><Gap v={c.costOfProblem} label="cost" /></td></tr>
                <tr><th>Success metric</th><td><Gap v={c.successMetric} label="metric" /></td></tr>
              </tbody>
            </table>
            <div className="grid two" style={{ marginTop: 14 }}>
              <div><h3>Observed</h3>{list(c.observed, "observations")}</div>
              <div><h3>Tools</h3>{list(c.tools, "tools")}</div>
              <div><h3>Constraints</h3>{list(c.constraints, "constraints")}</div>
              <div><h3>Exceptions</h3>{list(c.exceptions, "exceptions")}</div>
            </div>
          </section>
          {c.workflowExamples.length > 0 && (
            <section className="card">
              <h2>Workflow examples</h2>
              <div className="grid two">
                {c.workflowExamples.map((ex) => (
                  <div key={ex.title}>
                    <h3>{ex.title}</h3>
                    <ol className="tight">{ex.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                  </div>
                ))}
              </div>
            </section>
          )}
          {c.records && (
            <section className="card">
              <h2>{c.records.title}</h2>
              <p className="small muted">{c.records.note}</p>
              <div className="table-wrap">
                <table className="data">
                  <thead><tr>{c.records.columns.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>{c.records.rows.map((r, i) => <tr key={i}>{r.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
                </table>
              </div>
            </section>
          )}
          <section className="card">
            <h2>Pricing inputs</h2>
            <table className="data">
              <tbody>
                <tr><th>Monthly value</th><td><Gap v={c.pricing.monthlyValue} label="value" /></td></tr>
                <tr><th>Delivery effort</th><td><Gap v={c.pricing.deliveryHours} label="effort" /></td></tr>
                <tr><th>Tool costs</th><td><Gap v={c.pricing.toolCosts} label="tool costs" /></td></tr>
                <tr><th>Support burden</th><td><Gap v={c.pricing.supportBurden} label="support" /></td></tr>
                <tr><th>Pilot price</th><td><Gap v={c.pricing.pilotPrice} label="price" /></td></tr>
              </tbody>
            </table>
            {c.kind === "sample" && <p className="tiny muted" style={{ marginTop: 8 }}>These are a reference answer. Try to reach your own numbers in Week 1–2 before leaning on them.</p>}
          </section>
        </div>
        <NotebookPanel c={c} show={["openQuestions", "assumptions"]} />
      </div>
    </div>
  );
}
