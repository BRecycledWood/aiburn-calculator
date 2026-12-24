import type { CheckRule, Criterion, CriterionResult, Session } from "./types";

// Scripted checks: transparent, deterministic rules. They are NOT an AI review.
// They catch missing structure (no number, no price, too short), not quality of thinking.

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export function describeRule(r: CheckRule, fieldLabel: string): string {
  const parts: string[] = [];
  if (r.minWords) parts.push(`at least ${r.minWords} words`);
  if (r.needsNumber) parts.push("a number");
  if (r.needsMoney) parts.push("a dollar amount");
  if (r.anyOf?.length) parts.push(`a mention of ${r.anyOf.slice(0, 4).map((p) => p.replace(/\\b|\\|\[|\]/g, "")).join(" / ")}`);
  return `"${fieldLabel}" needs ${parts.join(", ")}`;
}

export function checkRule(r: CheckRule, fields: Record<string, string>): boolean {
  const v = (fields[r.field] ?? "").trim();
  if (!v) return false;
  if (r.minWords && words(v) < r.minWords) return false;
  if (r.needsNumber && !/\d/.test(v)) return false;
  if (r.needsMoney && !/(\$\s?\d|\d\s?(usd|dollars|k\b))/i.test(v)) return false;
  if (r.anyOf?.length && !r.anyOf.some((p) => new RegExp(p, "i").test(v))) return false;
  return true;
}

export function checkCriterion(c: Criterion, fields: Record<string, string>, session: Session): CriterionResult {
  const labelOf = (id: string) => session.deliverable.fields.find((f) => f.id === id)?.label ?? id;
  const failed = c.rules.filter((r) => !checkRule(r, fields)).map((r) => describeRule(r, labelOf(r.field)));
  return { criterionId: c.id, met: failed.length === 0, failedRules: failed };
}

export function runScriptedCheck(session: Session, fields: Record<string, string>): CriterionResult[] {
  return session.rubric.map((c) => checkCriterion(c, fields, session));
}

export function scoreOf(results: CriterionResult[]): number {
  if (!results.length) return 0;
  return Math.round((results.filter((r) => r.met).length / results.length) * 100);
}
