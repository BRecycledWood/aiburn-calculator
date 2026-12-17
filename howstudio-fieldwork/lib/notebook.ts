import type { AppState, BusinessCase, CaseNotebook } from "./types";
import { uid } from "./ids";

/** First time a case is opened, its unknowns become open questions and its assumptions get tracked. */
export function seedNotebook(c: BusinessCase): CaseNotebook {
  return {
    openQuestions: c.unknowns.map((text) => ({ id: uid("q"), text, status: "open" as const, source: "Case brief" })),
    assumptions: c.assumptions.map((a) => ({ id: uid("a"), text: a.text, confidence: a.confidence, status: "assumed" as const })),
    notes: "",
  };
}

export function ensureNotebook(state: AppState, c: BusinessCase): AppState {
  if (state.notebooks[c.id]) return state;
  return { ...state, notebooks: { ...state.notebooks, [c.id]: seedNotebook(c) } };
}
