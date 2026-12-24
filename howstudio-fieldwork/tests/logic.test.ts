import { describe, expect, it } from "vitest";
import { SAMPLE_CASES } from "@/content/cases";
import { SESSIONS } from "@/content/sessions";
import { blankCustomCase } from "@/components/CaseForm";
import { scenarioFor } from "@/lib/content";
import { versionToMarkdown, caseToMarkdown, safeFilename } from "@/lib/markdown";
import { seedNotebook } from "@/lib/notebook";
import { officeHoursScript, weakestCriterion } from "@/lib/officehours";
import { nextSessionFor, practiceNext, skillProgress } from "@/lib/progress";
import { isPitch, liveBrief, questionKind, roleplayFor, runScript, scriptedDebrief } from "@/lib/roleplay";
import { checkRule, runScriptedCheck, scoreOf } from "@/lib/rubric";
import { emptyState, migrate } from "@/lib/storage/adapter";
import { fill } from "@/lib/tokens";
import type { AppState, BusinessCase, SubmissionVersion } from "@/lib/types";

const ridge = SAMPLE_CASES.find((c) => c.id === "ridgeline-home")!;
const north = SAMPLE_CASES.find((c) => c.id === "northlight-post")!;
const proposal = SESSIONS.find((s) => s.id === "w2s3")!;

function literalFor(pattern: string): string {
  // Turn a rubric regex into a plain phrase that it matches.
  const cands = pattern.split("|").map((alt) => alt.replace(/\\b|\\s[?*+]?|[()^$]/g, " ").replace(/\\(.)/g, "$1").replace(/\[(.)[^\]]*\]/g, "$1").replace(/(.)\?/g, "$1").replace(/\s+/g, " ").trim());
  return cands.find((c) => c && new RegExp(pattern, "i").test(c)) ?? "?";
}

function passingFields(session = proposal): Record<string, string> {
  // Build field text that satisfies every rule of every criterion.
  const out: Record<string, string> = {};
  for (const c of session.rubric)
    for (const r of c.rules) {
      const bits = [out[r.field] ?? ""];
      if (r.anyOf?.length) bits.push(literalFor(r.anyOf[0]));
      if (r.needsMoney) bits.push("$2,400");
      if (r.needsNumber) bits.push("12");
      out[r.field] = bits.join(" ").trim();
      const count = () => out[r.field].trim().split(/\s+/).filter(Boolean).length;
      if (r.minWords) while (count() < r.minWords) out[r.field] = `${out[r.field]} detail`.trim();
    }
  return out;
}

describe("tokens", () => {
  it("fills case values and marks unknowns", () => {
    expect(fill("Owner: {{workflowOwner}}", ridge)).toBe(`Owner: ${ridge.workflowOwner}`);
    const blank = blankCustomCase();
    expect(fill("Owner: {{workflowOwner}}", blank)).toMatch(/\[unknown: /);
  });
});

describe("scripted rubric", () => {
  it("rules check numbers, money, words and patterns", () => {
    expect(checkRule({ field: "x", needsMoney: true }, { x: "about $1,200" })).toBe(true);
    expect(checkRule({ field: "x", needsMoney: true }, { x: "about 1200" })).toBe(false);
    expect(checkRule({ field: "x", needsNumber: true }, { x: "twelve" })).toBe(false);
    expect(checkRule({ field: "x", minWords: 3 }, { x: "one two" })).toBe(false);
    expect(checkRule({ field: "x", anyOf: ["\\bowner\\b"] }, { x: "Marisol is the owner" })).toBe(true);
    expect(checkRule({ field: "x" }, {})).toBe(false);
  });

  it("empty proposal scores 0, a complete one scores 100", () => {
    expect(scoreOf(runScriptedCheck(proposal, {}))).toBe(0);
    const res = runScriptedCheck(proposal, passingFields());
    expect(res.filter((r) => !r.met).map((r) => r.failedRules)).toEqual([]);
    expect(scoreOf(res)).toBe(100);
  });
});

describe("case adaptation", () => {
  it("the same session gives different scenarios for different industries", () => {
    const a = scenarioFor(proposal, ridge);
    const b = scenarioFor(proposal, north);
    expect(a.caseSpecific && b.caseSpecific).toBe(true);
    expect(a.scenario.situation).not.toBe(b.scenario.situation);
    expect(fill(proposal.deliverable.strongExample, ridge)).not.toBe(fill(proposal.deliverable.strongExample, north));
  });

  it("custom cases fall back to the generic scenario", () => {
    const c = blankCustomCase();
    expect(scenarioFor(proposal, c).caseSpecific).toBe(false);
  });
});

describe("role-play engine", () => {
  it("classifies questions and pitches", () => {
    expect(questionKind("Walk me through what happens when a quote comes in")).toBe("open");
    expect(questionKind("Do you use a CRM?")).toBe("closed");
    expect(questionKind("I can build you a chatbot")).toBe("statement");
    expect(isPitch("I can build you an AI agent for this")).toBe(true);
  });

  it("reveals facts only for open questions and pushes back on early pitches", () => {
    const rp = roleplayFor(ridge);
    const fact = rp.facts.find((f) => f.key)!;
    const openQ = fact.sampleQuestion;
    const r = runScript(ridge, "discovery", ["I can build you an AI agent that fixes this.", openQ]);
    expect(r.buyerReplies[0]).toBe(rp.pitchPushback);
    expect(r.analysis.pitches).toEqual([0]);
    expect(r.analysis.revealed.map((x) => x.factId)).toContain(fact.id);
  });

  it("every suggested sample question reveals its own fact (all sample cases)", () => {
    for (const c of SAMPLE_CASES) {
      for (const f of roleplayFor(c).facts) {
        const got = runScript(c, "discovery", [f.sampleQuestion]).analysis.revealed[0]?.factId;
        expect(got, `${c.id}/${f.id}: "${f.sampleQuestion}"`).toBe(f.id);
      }
    }
  });

  it("asking every key sample question ends discovery with a high score", () => {
    const rp = roleplayFor(ridge);
    const qs = rp.facts.filter((f) => f.key).map((f) => f.sampleQuestion);
    const r = runScript(ridge, "discovery", qs);
    expect(r.ended).toBe(true);
    const d = scriptedDebrief(ridge, "discovery", qs);
    expect(d.engine).toBe("scripted");
    expect(d.score).toBeGreaterThanOrEqual(80);
    expect(d.strengths[0].quote).toBeTruthy();
  });

  it("pricing: discounting is penalized; risk-lowering moves resolve objections", () => {
    const disc = scriptedDebrief(ridge, "pricing", ["OK, I can do it for less — a 20% discount.", "I can knock off more."]);
    expect(disc.gaps.some((g) => /discount/i.test(g.note))).toBe(true);
    const rp = roleplayFor(ridge);
    const answers = rp.objections.map((o) => o.goodMoves.map((m) => m.triggers[0]).join(" and "));
    const good = runScript(ridge, "pricing", answers);
    expect(good.ended).toBe(true);
    expect(good.analysis.objections.every((o) => o.satisfied)).toBe(true);
  });

  it("close: needs summary, price, metric, dated step and a direct ask", () => {
    const msg = [`Today ${ridge.workflowName} loses jobs every week.`, "The price is $2,400 for the pilot.", "Success is measured against the baseline.", "We can kick off next Tuesday.", "Shall we start?"];
    const r = runScript(ridge, "close", msg);
    expect(r.ended).toBe(true);
    expect(scriptedDebrief(ridge, "close", msg).score).toBe(100);
    const vague = runScript(ridge, "close", ["So what do you think?"]);
    expect(vague.ended).toBe(false);
  });

  it("custom cases get a synthesized buyer and the live brief includes hidden facts", () => {
    const c: BusinessCase = { ...blankCustomCase(), name: "Acme Dental", workflowToday: "Front desk retypes forms.", buyer: { ...blankCustomCase().buyer, name: "Sam" } };
    const rp = roleplayFor(c);
    expect(rp.opening).toContain("Sam");
    expect(liveBrief(c, "discovery")).toContain("Front desk retypes forms.");
  });
});

function stateWith(caseId: string, sessionId: string, v: SubmissionVersion, extra?: Partial<AppState>): AppState {
  return { ...emptyState(), ...extra, submissions: { [caseId]: { [sessionId]: { draft: {}, versions: [v] } } } };
}

describe("progress", () => {
  const fields = passingFields();
  const v: SubmissionVersion = { n: 1, createdAt: new Date().toISOString(), fields, scripted: runScriptedCheck(proposal, fields), self: Object.fromEntries(proposal.rubric.map((c) => [c.id, "met" as const])) };

  it("passing fields work for every session's rubric", () => {
    for (const s of SESSIONS) expect(scoreOf(runScriptedCheck(s, passingFields(s))), s.id).toBe(100);
  });

  it("scripted pass + self-assessment demonstrates; 2 cases reaches level 3", () => {
    const one = skillProgress(stateWith(ridge.id, proposal.id, v));
    const sk = one.find((s) => s.skillId === proposal.rubric[0].skill)!;
    expect(sk.level).toBe(2);
    expect(sk.demonstrated[0].source).toBe("scripted+self");
    const two: AppState = { ...emptyState(), submissions: { [ridge.id]: { [proposal.id]: { draft: {}, versions: [v] } }, [north.id]: { [proposal.id]: { draft: {}, versions: [v] } } } };
    expect(skillProgress(two).find((s) => s.skillId === proposal.rubric[0].skill)!.level).toBe(3);
  });

  it("self-rating 'missing' blocks demonstration; AI 'met' counts on its own", () => {
    const missing = { ...v, self: Object.fromEntries(proposal.rubric.map((c) => [c.id, "missing" as const])) };
    expect(skillProgress(stateWith(ridge.id, proposal.id, missing)).find((s) => s.skillId === proposal.rubric[0].skill)!.level).toBe(1);
    const ai = { ...missing, scripted: runScriptedCheck(proposal, {}), ai: { provider: "test", at: "", model: "m", summary: "", items: proposal.rubric.map((c) => ({ criterionId: c.id, status: "met" as const, note: "" })), nextRevision: "" } };
    const sp = skillProgress(stateWith(ridge.id, proposal.id, ai)).find((s) => s.skillId === proposal.rubric[0].skill)!;
    expect(sp.level).toBe(2);
    expect(sp.demonstrated[0].source).toBe("ai");
  });

  it("next session and practice-next suggestions", () => {
    expect(nextSessionFor(emptyState(), ridge.id)?.id).toBe("w1s1");
    expect(practiceNext(emptyState()).length).toBe(3);
  });
});

describe("office hours", () => {
  it("challenges the weakest criterion and gives one revision after two answers", () => {
    const fields = passingFields();
    const firstRule = proposal.rubric[2].rules[0].field;
    fields[firstRule] = "";
    const v: SubmissionVersion = { n: 2, createdAt: "", fields, scripted: runScriptedCheck(proposal, fields) };
    const weak = weakestCriterion(proposal, v);
    expect(v.scripted.find((r) => r.criterionId === weak.id)?.met).toBe(false);
    const nb = seedNotebook(ridge);
    expect(officeHoursScript(proposal, ridge, v, nb, []).done).toBe(false);
    const step2 = officeHoursScript(proposal, ridge, v, nb, ["Get Dana to sign a pilot this week."]);
    expect(step2.turns[2].text).toContain(weak.label);
    const done = officeHoursScript(proposal, ridge, v, nb, ["Get Dana to sign a pilot this week.", "I'd use the baseline from the inbox audit."]);
    expect(done.done).toBe(true);
    expect(done.revision).toBe(fill(weak.revision, ridge));
  });
});

describe("markdown + storage", () => {
  it("exports a version with fields, notebook and review sources", () => {
    const fields = passingFields();
    const v: SubmissionVersion = { n: 1, createdAt: new Date().toISOString(), fields, scripted: runScriptedCheck(proposal, fields), self: { [proposal.rubric[0].id]: "partial" } };
    const md = versionToMarkdown(proposal, ridge, v, seedNotebook(ridge));
    expect(md).toContain(`# ${proposal.deliverable.title} — ${ridge.name}`);
    for (const f of proposal.deliverable.fields) expect(md).toContain(`## ${f.label}`);
    expect(md).toMatch(/Open questions/);
    expect(md).toMatch(/Assumptions/);
    expect(md).toMatch(/Partial/);
    const st = stateWith(ridge.id, proposal.id, v);
    expect(caseToMarkdown(st, ridge)).toContain(proposal.deliverable.title);
    expect(safeFilename("Ridgeline Home / Quote #1")).toBe("ridgeline-home-quote-1");
  });

  it("migrate rejects junk and fills missing keys", () => {
    expect(migrate(null)).toEqual(emptyState());
    expect(migrate({ version: 2 })).toEqual(emptyState());
    const m = migrate({ version: 1, activeCaseId: "x", roleplays: "bad" });
    expect(m.activeCaseId).toBe("x");
    expect(m.roleplays).toEqual([]);
    expect(m.submissions).toEqual({});
  });
});
