import { SKILLS } from "@/content/skills";
import { SESSIONS } from "@/content/sessions";
import type { AppState, Session, SkillId, SubmissionVersion } from "./types";

export type SessionStatus = "not-started" | "in-progress" | "done";

export function sessionStatus(state: AppState, caseId: string, sessionId: string): SessionStatus {
  const p = state.progress[caseId]?.[sessionId];
  if (p?.completedAt) return "done";
  const sub = state.submissions[caseId]?.[sessionId];
  if (p || sub) return "in-progress";
  return "not-started";
}

export function latestVersion(state: AppState, caseId: string, sessionId: string): SubmissionVersion | undefined {
  const v = state.submissions[caseId]?.[sessionId]?.versions;
  return v?.length ? v[v.length - 1] : undefined;
}

export function nextSessionFor(state: AppState, caseId: string): Session | undefined {
  return (
    SESSIONS.find((s) => sessionStatus(state, caseId, s.id) === "in-progress") ??
    SESSIONS.find((s) => sessionStatus(state, caseId, s.id) === "not-started")
  );
}

export function caseCompletion(state: AppState, caseId: string): { done: number; total: number } {
  const done = SESSIONS.filter((s) => sessionStatus(state, caseId, s.id) === "done").length;
  return { done, total: SESSIONS.length };
}

export type EvidenceSource = "scripted+self" | "ai";

export interface SkillEvidence {
  caseId: string;
  sessionId: string;
  criterionId: string;
  criterionLabel: string;
  source: EvidenceSource;
}

export interface SkillProgress {
  skillId: SkillId;
  name: string;
  plain: string;
  level: 0 | 1 | 2 | 3; // 0 not started, 1 practiced, 2 demonstrated, 3 demonstrated in 2+ cases
  practicedCount: number;
  demonstrated: SkillEvidence[];
  casesDemonstrated: string[];
  gaps: { caseId: string; sessionId: string; criterionLabel: string }[];
}

/**
 * A rubric criterion counts as demonstrated when the scripted check passed AND your own
 * self-assessment didn't mark it missing — or when an AI review marked it met.
 * Reaching level 3 requires showing the skill in two different cases (transfer).
 */
export function skillProgress(state: AppState): SkillProgress[] {
  const map = new Map<SkillId, SkillProgress>();
  for (const s of SKILLS)
    map.set(s.id, { skillId: s.id, name: s.name, plain: s.plain, level: 0, practicedCount: 0, demonstrated: [], casesDemonstrated: [], gaps: [] });

  for (const [caseId, bySession] of Object.entries(state.submissions)) {
    for (const [sessionId, sub] of Object.entries(bySession)) {
      const v = sub.versions[sub.versions.length - 1];
      const session = SESSIONS.find((x) => x.id === sessionId);
      if (!v || !session) continue;
      for (const crit of session.rubric) {
        const sp = map.get(crit.skill);
        if (!sp) continue;
        sp.practicedCount++;
        const scripted = v.scripted.find((r) => r.criterionId === crit.id)?.met ?? false;
        const self = v.self?.[crit.id];
        const ai = v.ai?.items.find((i) => i.criterionId === crit.id)?.status;
        let source: EvidenceSource | null = null;
        if (ai === "met") source = "ai";
        else if (scripted && self && self !== "missing") source = "scripted+self";
        if (source) sp.demonstrated.push({ caseId, sessionId, criterionId: crit.id, criterionLabel: crit.label, source });
        else sp.gaps.push({ caseId, sessionId, criterionLabel: crit.label });
      }
    }
  }
  for (const sp of map.values()) {
    sp.casesDemonstrated = [...new Set(sp.demonstrated.map((d) => d.caseId))];
    sp.level = sp.casesDemonstrated.length >= 2 ? 3 : sp.demonstrated.length > 0 ? 2 : sp.practicedCount > 0 ? 1 : 0;
  }
  return [...map.values()];
}

export function practiceNext(state: AppState, limit = 3): { skill: SkillProgress; session: Session; reason: string }[] {
  const skills = skillProgress(state);
  const out: { skill: SkillProgress; session: Session; reason: string }[] = [];
  const sorted = [...skills].sort((a, b) => a.level - b.level || firstSessionIndex(a.skillId) - firstSessionIndex(b.skillId));
  for (const sk of sorted) {
    if (sk.level === 3) continue;
    const session = SESSIONS.find((s) => s.rubric.some((c) => c.skill === sk.skillId));
    if (!session) continue;
    const reason =
      sk.level === 0
        ? "Not practiced yet."
        : sk.level === 1
          ? `Practiced, not yet demonstrated. Gap: ${sk.gaps[0]?.criterionLabel ?? "see rubric"}.`
          : "Demonstrated in one case. Show it in a second industry to lock it in.";
    out.push({ skill: sk, session, reason });
    if (out.length >= limit) break;
  }
  return out;
}

function firstSessionIndex(skill: SkillId) {
  const i = SESSIONS.findIndex((s) => s.rubric.some((c) => c.skill === skill));
  return i < 0 ? 99 : i;
}
