import { SESSIONS } from "@/content/sessions";
import { scoreOf } from "./rubric";
import type { AppState, BusinessCase, CaseNotebook, Session, SubmissionVersion } from "./types";

const RATING: Record<string, string> = { met: "Met", partial: "Partial", missing: "Missing" };

export function versionToMarkdown(
  session: Session,
  c: BusinessCase,
  v: SubmissionVersion,
  notebook?: CaseNotebook,
): string {
  const lines: string[] = [];
  lines.push(`# ${session.deliverable.title} — ${c.name}`);
  lines.push("");
  lines.push(`_Session ${session.id.toUpperCase()}: ${session.title} · Version ${v.n} · ${new Date(v.createdAt).toLocaleString()}_`);
  lines.push(`_Case: ${c.name} (${c.industry})${c.kind === "sample" ? " — sample case, synthetic data" : " — my case"}_`);
  lines.push("");
  for (const f of session.deliverable.fields) {
    lines.push(`## ${f.label}`);
    lines.push("");
    lines.push((v.fields[f.id] ?? "").trim() || "_(blank)_");
    lines.push("");
  }
  if (notebook && session.showNotebook.length) {
    if (session.showNotebook.includes("openQuestions")) {
      const open = notebook.openQuestions.filter((q) => q.status === "open");
      lines.push("## Open questions (carried from discovery)");
      lines.push("");
      lines.push(open.length ? open.map((q) => `- ${q.text}`).join("\n") : "_None open._");
      lines.push("");
    }
    if (session.showNotebook.includes("assumptions")) {
      lines.push("## Assumptions in play");
      lines.push("");
      lines.push(
        notebook.assumptions.length
          ? notebook.assumptions.map((a) => `- ${a.text} — ${a.confidence} confidence, ${a.status}`).join("\n")
          : "_None recorded._",
      );
      lines.push("");
    }
  }
  lines.push("## Review");
  lines.push("");
  lines.push(`**Scripted checklist (rules, not AI):** ${scoreOf(v.scripted)}% of criteria have the required structure.`);
  lines.push("");
  lines.push("| Criterion | Scripted check | Self-assessment | AI review |");
  lines.push("|---|---|---|---|");
  for (const crit of session.rubric) {
    const s = v.scripted.find((r) => r.criterionId === crit.id);
    const self = v.self?.[crit.id];
    const ai = v.ai?.items.find((i) => i.criterionId === crit.id);
    lines.push(`| ${crit.label} | ${s?.met ? "Pass" : "Needs work"} | ${self ? RATING[self] : "—"} | ${ai ? RATING[ai.status] : "—"} |`);
  }
  lines.push("");
  if (v.ai) {
    lines.push(`**AI review** (${v.ai.provider}, ${v.ai.model}, ${new Date(v.ai.at).toLocaleString()}): ${v.ai.summary}`);
    lines.push("");
    lines.push(`Next revision: ${v.ai.nextRevision}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function caseToMarkdown(state: AppState, c: BusinessCase): string {
  const parts: string[] = [`# Fieldwork portfolio — ${c.name}`, "", `_${c.industry}. Exported ${new Date().toLocaleString()}._`, ""];
  const nb = state.notebooks[c.id];
  let any = false;
  for (const s of SESSIONS) {
    const sub = state.submissions[c.id]?.[s.id];
    const v = sub?.versions[sub.versions.length - 1];
    if (!v) continue;
    any = true;
    parts.push(versionToMarkdown(s, c, v, nb).replace(/^# /, "## ").replace(/\n## /g, "\n### "));
    parts.push("\n---\n");
  }
  if (!any) parts.push("_No submitted deliverables yet._");
  return parts.join("\n");
}

export function safeFilename(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}
