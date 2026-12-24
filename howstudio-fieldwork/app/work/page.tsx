"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loading, useStore } from "@/components/Store";
import { SESSIONS } from "@/content/sessions";
import { downloadText } from "@/lib/download";
import { caseToMarkdown, safeFilename, versionToMarkdown } from "@/lib/markdown";
import { scoreOf } from "@/lib/rubric";

export default function Work() {
  const { state, ready, cases, setActiveCase } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  if (!ready) return <Loading />;

  const withWork = cases.filter((c) => Object.values(state.submissions[c.id] ?? {}).some((s) => s.versions.length || Object.values(s.draft ?? {}).some((v) => v?.trim())));
  const total = withWork.reduce((n, c) => n + Object.values(state.submissions[c.id] ?? {}).filter((s) => s.versions.length).length, 0);

  return (
    <div data-testid="work">
      <div className="spread">
        <div>
          <div className="eyebrow">My work</div>
          <h1>Deliverables library</h1>
        </div>
        <button className="btn secondary" onClick={() => downloadText(`fieldwork-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2), "application/json")} data-testid="backup-json">
          Download full backup (JSON)
        </button>
      </div>
      <p className="lede">{total} submitted deliverable{total === 1 ? "" : "s"} across {withWork.length} case{withWork.length === 1 ? "" : "s"}. Every version is kept. Everything exports to Markdown.</p>
      {withWork.length === 0 && (
        <div className="card">Nothing submitted yet. <Link href="/">Start with today&apos;s exercise</Link>.</div>
      )}
      {withWork.map((c) => (
        <section key={c.id} className="card" data-testid={`work-case-${c.id}`}>
          <div className="spread">
            <h2 style={{ margin: 0 }}>{c.name} <span className="small muted">· {c.industry}</span></h2>
            <button className="btn small" onClick={() => downloadText(`${safeFilename(c.name)}-portfolio.md`, caseToMarkdown(state, c))} data-testid={`export-case-${c.id}`}>Export case (.md)</button>
          </div>
          <div className="table-wrap" style={{ marginTop: 10 }}>
            <table className="data">
              <thead>
                <tr><th>Session</th><th>Deliverable</th><th>Versions</th><th>Latest check</th><th>Self</th><th>AI</th><th></th></tr>
              </thead>
              <tbody>
                {SESSIONS.map((s) => {
                  const sub = state.submissions[c.id]?.[s.id];
                  if (!sub) return null;
                  const v = sub.versions[sub.versions.length - 1];
                  const hasDraft = Object.values(sub.draft ?? {}).some((x) => x?.trim());
                  if (!v && !hasDraft) return null;
                  const key = `${c.id}:${s.id}`;
                  const selfMet = v?.self ? Object.values(v.self).filter((r) => r === "met").length : 0;
                  return (
                    <tr key={s.id}>
                      <td>{s.id.toUpperCase()}</td>
                      <td>
                        {s.deliverable.title}
                        {open === key && v && <pre className="md" style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{versionToMarkdown(s, c, v, state.notebooks[c.id])}</pre>}
                      </td>
                      <td>{v ? sub.versions.map((x) => `v${x.n}`).join(", ") : "draft only"}</td>
                      <td>{v ? `${scoreOf(v.scripted)}% rules` : "—"}</td>
                      <td>{v?.self ? `${selfMet}/${s.rubric.length} met` : "—"}</td>
                      <td>{v?.ai ? `${v.ai.items.filter((i) => i.status === "met").length}/${s.rubric.length}` : "—"}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {v && <button className="linkbtn" onClick={() => setOpen(open === key ? null : key)}>{open === key ? "Hide" : "View"}</button>}{" "}
                        {v && <button className="linkbtn" onClick={() => downloadText(`${safeFilename(c.name)}-${s.id}-v${v.n}.md`, versionToMarkdown(s, c, v, state.notebooks[c.id]))} data-testid={`export-${c.id}-${s.id}`}>.md</button>}{" "}
                        <button
                          className="linkbtn"
                          onClick={() => {
                            setActiveCase(c.id);
                            router.push(v ? `/learn/${s.id}?revise=1` : `/learn/${s.id}`);
                          }}
                          data-testid={`revise-${c.id}-${s.id}`}
                        >
                          {v ? "Revise" : "Resume"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
