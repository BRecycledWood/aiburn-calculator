import { describe, expect, it } from "vitest";
import { SAMPLE_CASES } from "@/content/cases";
import { SESSIONS, WEEK_TITLES } from "@/content/sessions";
import { PATTERNS, SKILLS } from "@/content/skills";
import { caseTokens, fill } from "@/lib/tokens";

const skillIds = new Set(SKILLS.map((s) => s.id));
const TOKEN = /\{\{(\w+)\}\}/g;
const tokenNames = new Set(Object.keys(caseTokens(SAMPLE_CASES[0])));

function tokensIn(text: string) {
  return [...text.matchAll(TOKEN)].map((m) => m[1]);
}

describe("curriculum", () => {
  it("has 12 sessions, 3 per week, unique ids", () => {
    expect(SESSIONS).toHaveLength(12);
    for (const w of [1, 2, 3, 4]) {
      expect(SESSIONS.filter((s) => s.week === w)).toHaveLength(3);
      expect(WEEK_TITLES[w].title).toBeTruthy();
    }
    expect(new Set(SESSIONS.map((s) => s.id)).size).toBe(12);
  });

  for (const s of SESSIONS) {
    describe(s.id, () => {
      it("has every part of the learning loop", () => {
        expect(s.minutes).toBeGreaterThanOrEqual(20);
        expect(s.minutes).toBeLessThanOrEqual(30);
        expect(s.teach.idea.length).toBeGreaterThan(10);
        expect(s.teach.body.length).toBeGreaterThan(0);
        expect(s.teach.workedExample.body.length).toBeGreaterThan(0);
        expect(s.defaultScenario.options.length).toBeGreaterThanOrEqual(2);
        expect(s.defaultScenario.options.map((o) => o.id)).toContain(s.defaultScenario.answer);
        expect(s.deliverable.fields.length).toBeGreaterThan(0);
        expect(s.deliverable.strongExample.length).toBeGreaterThan(50);
        expect(s.deliverable.commonFailure.example.length).toBeGreaterThan(10);
        expect(s.deliverable.commonFailure.why.length).toBeGreaterThan(10);
        expect(s.rubric.length).toBeGreaterThanOrEqual(3);
        expect(s.fieldAssignment.length).toBeGreaterThan(20);
        expect(s.transfer.prompt.length).toBeGreaterThan(10);
        expect(SAMPLE_CASES.map((c) => c.id)).toContain(s.transfer.preferCaseId);
      });

      it("rubric criteria are specific and reference real fields and skills", () => {
        const fieldIds = new Set(s.deliverable.fields.map((f) => f.id));
        for (const c of s.rubric) {
          expect(skillIds.has(c.skill), `${c.id} skill ${c.skill}`).toBe(true);
          expect(c.rules.length).toBeGreaterThan(0);
          for (const r of c.rules) expect(fieldIds.has(r.field), `${c.id} → ${r.field}`).toBe(true);
          for (const k of ["strong", "missing", "evidence", "challenge", "revision"] as const) expect(c[k].length).toBeGreaterThan(10);
          for (const r of c.rules) for (const p of r.anyOf ?? []) expect(() => new RegExp(p, "i")).not.toThrow();
        }
      });

      it("uses only known {{tokens}}", () => {
        const texts = [s.teach.idea, ...s.teach.body, ...s.teach.workedExample.body, s.deliverable.strongExample, s.deliverable.commonFailure.example, s.fieldAssignment, s.transfer.prompt, ...s.rubric.flatMap((c) => [c.challenge, c.revision, c.evidence])];
        for (const t of texts) for (const name of tokensIn(t)) expect(tokenNames.has(name), `unknown token {{${name}}}`).toBe(true);
      });
    });
  }

  it("the pilot proposal rubric covers owner, baseline, metric, acceptance test, price, boundaries and handoff", () => {
    const proposal = SESSIONS.find((s) => s.id === "w2s3")!;
    const labels = proposal.rubric.map((c) => c.label.toLowerCase()).join(" | ");
    for (const k of ["owner", "baseline", "metric", "acceptance", "price", "boundar", "handoff"]) expect(labels).toContain(k);
  });
});

describe("sample cases", () => {
  it("has three full industry cases plus two judgment cases", () => {
    expect(SAMPLE_CASES.filter((c) => !c.judgment)).toHaveLength(3);
    expect(SAMPLE_CASES.filter((c) => c.judgment).map((c) => c.judgment).sort()).toEqual(["not-worth-a-pilot", "simpler-workflow"]);
    expect(new Set(SAMPLE_CASES.map((c) => c.industry)).size).toBe(SAMPLE_CASES.length);
  });

  for (const c of SAMPLE_CASES) {
    describe(c.id, () => {
      it("is complete and synthetic", () => {
        expect(c.kind).toBe("sample");
        expect(PATTERNS[c.pattern]).toBeTruthy();
        expect(c.buyer.name).toBeTruthy();
        expect(c.workflowOwner).toBeTruthy();
        expect(c.constraints.length).toBeGreaterThan(0);
        expect(c.exceptions.length).toBeGreaterThan(0);
        expect(c.unknowns.length).toBeGreaterThan(0);
        expect(c.assumptions.length).toBeGreaterThan(0);
        if (!c.judgment) {
          expect(c.workflowExamples.length).toBeGreaterThan(0);
          expect(c.records?.rows.length ?? 0).toBeGreaterThanOrEqual(8);
          expect(c.roleplay?.facts.length ?? 0).toBeGreaterThanOrEqual(8);
          expect(c.roleplay?.objections.length ?? 0).toBeGreaterThanOrEqual(3);
        }
        expect(JSON.stringify(c)).not.toMatch(/amarco/i);
      });

      it("case scenarios fit their session slot and have a valid answer", () => {
        const slots = new Set(SESSIONS.map((s) => s.scenarioSlot));
        for (const [slot, sc] of Object.entries(c.scenarios ?? {})) {
          expect(slots.has(slot), `unknown slot ${slot}`).toBe(true);
          expect(sc.options.map((o) => o.id)).toContain(sc.answer);
        }
      });

      it("fills every token with a real value", () => {
        for (const s of SESSIONS) expect(fill(s.deliverable.strongExample, c)).not.toMatch(/\{\{|\[unknown:/);
      });
    });
  }

  it("industry cases cover every session with a case-specific scenario", () => {
    for (const c of SAMPLE_CASES.filter((x) => !x.judgment)) for (const s of SESSIONS) expect(c.scenarios?.[s.scenarioSlot], `${c.id}/${s.scenarioSlot}`).toBeTruthy();
  });
});
