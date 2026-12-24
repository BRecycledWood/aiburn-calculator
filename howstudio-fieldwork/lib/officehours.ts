import { fill } from "./tokens";
import type { BusinessCase, CaseNotebook, ChatTurn, Criterion, Session, SubmissionVersion } from "./types";

// Scripted office hours: asks what you're trying to achieve, challenges one weak assumption
// grounded in your submission and the rubric, then gives one concrete revision.

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const clip = (s: string, n = 160) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function weakestCriterion(session: Session, v: SubmissionVersion): Criterion {
  const failed = session.rubric.find((c) => !v.scripted.find((r) => r.criterionId === c.id)?.met);
  if (failed) return failed;
  const selfWeak = session.rubric.find((c) => v.self?.[c.id] === "missing") ?? session.rubric.find((c) => v.self?.[c.id] === "partial");
  if (selfWeak) return selfWeak;
  const aiWeak = session.rubric.find((c) => v.ai?.items.find((i) => i.criterionId === c.id && i.status !== "met"));
  if (aiWeak) return aiWeak;
  // Everything passes: challenge the thinnest field that a criterion depends on.
  return [...session.rubric].sort((a, b) => fieldWords(a, v) - fieldWords(b, v))[0];
}

function fieldWords(c: Criterion, v: SubmissionVersion) {
  return c.rules.reduce((n, r) => n + words(v.fields[r.field] ?? ""), 0);
}

export function officeHoursScript(session: Session, c: BusinessCase, v: SubmissionVersion, notebook: CaseNotebook | undefined, mine: string[]): { turns: ChatTurn[]; revision?: string; done: boolean } {
  const turns: ChatTurn[] = [
    {
      who: "coach",
      text: `Let's look at your ${session.deliverable.title} for ${c.name} (version ${v.n}). Before I react: what are you trying to achieve with it? Who's going to read it, and what do you want them to do next?`,
    },
  ];
  if (!mine[0]) return { turns, done: false };
  turns.push({ who: "me", text: mine[0] });

  const crit = weakestCriterion(session, v);
  const field = crit.rules[0]?.field;
  const label = session.deliverable.fields.find((f) => f.id === field)?.label ?? field;
  const text = (field && v.fields[field]) || "";
  const goalNote = words(mine[0]) < 8 ? "That's a short answer — if the goal is fuzzy, the document usually is too. " : `OK — so the goal is “${clip(mine[0], 100)}”. `;
  const weakAssumption = notebook?.assumptions.find((a) => a.status === "assumed" && a.confidence === "low");
  const quote = text ? `You wrote under “${label}”: “${clip(text)}”.` : `“${label}” is blank.`;
  turns.push({
    who: "coach",
    text:
      `${goalNote}Here's the assumption I'd push on (rubric: ${crit.label}). ${quote}\n\n${fill(crit.challenge, c)}` +
      (weakAssumption && session.showNotebook.includes("assumptions") ? `\n\nYour notebook also still lists “${weakAssumption.text}” as a low-confidence assumption. Does this deliverable lean on it?` : "") +
      "\n\nHow would you answer that?",
  });
  if (!mine[1]) return { turns, done: false };
  turns.push({ who: "me", text: mine[1] });

  const revision = fill(crit.revision, c);
  const brief = words(mine[1]) < 8 ? "If you can't answer that in a sentence or two, that's the sign this part needs work. " : "Good — now make the document say that, so the buyer doesn't have to ask. ";
  turns.push({
    who: "coach",
    text: `${brief}\n\nConcrete revision: ${revision}\n\nEvidence that would settle it: ${fill(crit.evidence, c)}\n\nMake the change, resubmit, and compare the checklist with version ${v.n}.`,
  });
  return { turns, revision, done: true };
}
