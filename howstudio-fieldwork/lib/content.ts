import { SAMPLE_CASES } from "@/content/cases";
import { SESSIONS } from "@/content/sessions";
import type { AppState, BusinessCase, Scenario, Session } from "./types";

export function allCases(state: AppState): BusinessCase[] {
  return [...SAMPLE_CASES, ...state.customCases];
}

export function findCase(state: AppState, id: string | null | undefined): BusinessCase | undefined {
  if (!id) return undefined;
  return allCases(state).find((c) => c.id === id);
}

export function findSession(id: string): Session | undefined {
  return SESSIONS.find((s) => s.id === id);
}

/** Case-specific scenario if the case provides one, otherwise the session's generic one. */
export function scenarioFor(session: Session, c: BusinessCase): { scenario: Scenario; caseSpecific: boolean } {
  const s = c.scenarios?.[session.scenarioSlot];
  return s ? { scenario: s, caseSpecific: true } : { scenario: session.defaultScenario, caseSpecific: false };
}

export function transferCase(session: Session, current: BusinessCase): BusinessCase {
  const pref = SAMPLE_CASES.find((c) => c.id === session.transfer.preferCaseId);
  if (pref && pref.id !== current.id) return pref;
  return SAMPLE_CASES.find((c) => c.id !== current.id && c.industry !== current.industry) ?? SAMPLE_CASES[0];
}
