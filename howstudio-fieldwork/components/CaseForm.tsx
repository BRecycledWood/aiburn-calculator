"use client";

import { useState } from "react";
import { PATTERNS } from "@/content/skills";
import { uid, now } from "@/lib/ids";
import type { BusinessCase, ProblemPattern } from "@/lib/types";

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export function blankCustomCase(): BusinessCase {
  return {
    id: uid("custom"),
    kind: "custom",
    name: "",
    industry: "",
    pattern: "missed-follow-up",
    tagline: "",
    business: "",
    customers: "",
    workflowToday: "",
    observed: [],
    unknowns: [],
    buyer: { name: "", role: "", style: "", goals: [], worries: [] },
    workflowOwner: "",
    workflowName: "",
    unit: "",
    volume: "",
    baseline: "",
    costOfProblem: "",
    successMetric: "",
    tools: [],
    constraints: [],
    exceptions: [],
    workflowExamples: [],
    pricing: { monthlyValue: "", deliveryHours: "", toolCosts: "", supportBurden: "", pilotPrice: "" },
    aiFit: "",
    simplerFix: "",
    assumptions: [],
    scenarios: {},
    createdAt: now(),
  };
}

type Draft = Record<string, string>;

function toDraft(c: BusinessCase): Draft {
  return {
    name: c.name, industry: c.industry, pattern: c.pattern, business: c.business, customers: c.customers, workflowToday: c.workflowToday,
    observed: c.observed.join("\n"), unknowns: c.unknowns.join("\n"), buyerName: c.buyer.name, buyerRole: c.buyer.role, buyerStyle: c.buyer.style,
    buyerWorries: c.buyer.worries.join("\n"), workflowOwner: c.workflowOwner, workflowName: c.workflowName, unit: c.unit, volume: c.volume,
    baseline: c.baseline, costOfProblem: c.costOfProblem, successMetric: c.successMetric, tools: c.tools.join("\n"), constraints: c.constraints.join("\n"),
    exceptions: c.exceptions.join("\n"), monthlyValue: c.pricing.monthlyValue, pilotPrice: c.pricing.pilotPrice, deliveryHours: c.pricing.deliveryHours,
    toolCosts: c.pricing.toolCosts, supportBurden: c.pricing.supportBurden, simplerFix: c.simplerFix, aiFit: c.aiFit,
    assumptions: c.assumptions.map((a) => a.text).join("\n"),
  };
}

function fromDraft(base: BusinessCase, d: Draft): BusinessCase {
  return {
    ...base,
    name: d.name.trim(), industry: d.industry.trim(), pattern: (d.pattern as ProblemPattern) || "missed-follow-up",
    tagline: lines(d.observed)[0] ?? "", business: d.business, customers: d.customers, workflowToday: d.workflowToday,
    observed: lines(d.observed), unknowns: lines(d.unknowns),
    buyer: { ...base.buyer, name: d.buyerName, role: d.buyerRole, style: d.buyerStyle, worries: lines(d.buyerWorries) },
    workflowOwner: d.workflowOwner, workflowName: d.workflowName, unit: d.unit, volume: d.volume, baseline: d.baseline,
    costOfProblem: d.costOfProblem, successMetric: d.successMetric, tools: lines(d.tools), constraints: lines(d.constraints), exceptions: lines(d.exceptions),
    pricing: { monthlyValue: d.monthlyValue, pilotPrice: d.pilotPrice, deliveryHours: d.deliveryHours, toolCosts: d.toolCosts, supportBurden: d.supportBurden },
    simplerFix: d.simplerFix, aiFit: d.aiFit,
    assumptions: lines(d.assumptions).map((text) => base.assumptions.find((a) => a.text === text) ?? { text, confidence: "low" as const }),
  };
}

const F = ({ id, label, help, d, set, rows = 2, testid }: { id: string; label: string; help?: string; d: Draft; set: (d: Draft) => void; rows?: number; testid?: string }) => (
  <label className="field">
    <span>{label}</span>
    {help && <small>{help}</small>}
    {rows === 1 ? (
      <input type="text" value={d[id] ?? ""} onChange={(e) => set({ ...d, [id]: e.target.value })} data-testid={testid ?? `case-${id}`} />
    ) : (
      <textarea rows={rows} value={d[id] ?? ""} onChange={(e) => set({ ...d, [id]: e.target.value })} data-testid={testid ?? `case-${id}`} />
    )}
  </label>
);

export function CaseForm({ initial, onSave, submitLabel }: { initial: BusinessCase; onSave: (c: BusinessCase) => void; submitLabel: string }) {
  const [d, set] = useState<Draft>(toDraft(initial));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!d.name.trim()) return;
        onSave(fromDraft(initial, d));
      }}
    >
      <section className="card hero">
        <div className="eyebrow">Start here — the minimum</div>
        <p className="small muted">Partial information is fine. Anything you leave blank shows up as a visible gap, and your “still need to learn” list becomes open questions you carry into discovery.</p>
        <div className="grid two">
          <F id="name" label="Business name (required)" d={d} set={set} rows={1} />
          <F id="industry" label="Industry" d={d} set={set} rows={1} />
        </div>
        <F id="business" label="The business" help="What they do, size, roughly how they make money." d={d} set={set} />
        <F id="customers" label="Their customers" d={d} set={set} rows={1} />
        <div className="grid two">
          <F id="workflowName" label="The workflow (short name)" help="e.g. 'quote request follow-up'" d={d} set={set} rows={1} />
          <label className="field">
            <span>Recurring problem pattern</span>
            <small>Your best guess. You can change it later.</small>
            <select value={d.pattern} onChange={(e) => set({ ...d, pattern: e.target.value })} data-testid="case-pattern">
              {Object.entries(PATTERNS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
            </select>
          </label>
        </div>
        <F id="workflowToday" label="How the workflow works today" help="Step by step, as best you know it." d={d} set={set} rows={4} />
        <F id="observed" label="What I've observed (one per line)" help="Things you saw or counted, not things you assume." d={d} set={set} rows={3} />
        <F id="unknowns" label="What I still need to learn (one per line)" help="These become open questions in your case notebook." d={d} set={set} rows={3} />
      </section>
      <section className="card">
        <div className="eyebrow">Add as you learn — all optional</div>
        <div className="grid two">
          <F id="buyerName" label="Buyer name" d={d} set={set} rows={1} />
          <F id="buyerRole" label="Buyer role" d={d} set={set} rows={1} />
          <F id="workflowOwner" label="Workflow owner" help="Who's responsible when it goes wrong." d={d} set={set} rows={1} />
          <F id="unit" label="The 'thing' that flows (singular)" help="e.g. 'quote request', 'review version', 'order'" d={d} set={set} rows={1} />
          <F id="volume" label="Volume" d={d} set={set} rows={1} />
          <F id="successMetric" label="Possible success metric" d={d} set={set} rows={1} />
        </div>
        <F id="buyerStyle" label="Buyer style" d={d} set={set} rows={1} />
        <F id="buyerWorries" label="Buyer worries (one per line)" d={d} set={set} />
        <F id="baseline" label="Baseline (today's numbers)" d={d} set={set} />
        <F id="costOfProblem" label="Cost of the problem (your math so far)" d={d} set={set} />
        <div className="grid three">
          <F id="tools" label="Tools they use (one per line)" d={d} set={set} rows={3} />
          <F id="constraints" label="Constraints (one per line)" d={d} set={set} rows={3} />
          <F id="exceptions" label="Exceptions (one per line)" d={d} set={set} rows={3} />
        </div>
        <F id="assumptions" label="Assumptions I'm making (one per line)" help="Tracked in the notebook with confidence and status." d={d} set={set} rows={3} />
        <div className="grid two">
          <F id="simplerFix" label="Simplest fix that might work" d={d} set={set} />
          <F id="aiFit" label="Where AI might earn its place" d={d} set={set} />
          <F id="monthlyValue" label="Monthly value estimate" d={d} set={set} rows={1} />
          <F id="pilotPrice" label="Pilot price idea" d={d} set={set} rows={1} />
          <F id="deliveryHours" label="Delivery effort" d={d} set={set} rows={1} />
          <F id="toolCosts" label="Tool costs" d={d} set={set} rows={1} />
        </div>
        <F id="supportBurden" label="Support burden after launch" d={d} set={set} rows={1} />
      </section>
      <button className="btn orange" type="submit" disabled={!d.name.trim()} data-testid="save-case">{submitLabel}</button>
    </form>
  );
}
