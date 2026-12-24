"use client";

import { useRef, useState } from "react";
import { Loading, useStore } from "@/components/Store";
import { useCoachStatus } from "@/components/useCoach";
import { downloadText } from "@/lib/download";
import { emptyState, migrate } from "@/lib/storage/adapter";

export default function Settings() {
  const { state, ready, replaceAll } = useStore();
  const coach = useCoachStatus();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  if (!ready) return <Loading />;
  const bytes = new Blob([JSON.stringify(state)]).size;

  return (
    <div data-testid="settings">
      <div className="eyebrow">Settings &amp; data</div>
      <h1>Where your work lives</h1>
      <section className="card">
        <h2>AI coaching</h2>
        {coach === null ? (
          <p className="small">Checking…</p>
        ) : coach.configured ? (
          <p data-testid="coach-on">
            Configured: <strong>{coach.provider}</strong> · {coach.model}. The key stays on the local server. Nothing is sent unless you press &ldquo;Send for AI coaching&rdquo; and confirm.
          </p>
        ) : (
          <p data-testid="coach-off">
            Not configured. Everything runs locally with scripted role-play, rules-based rubric checks, self-assessment and answer keys — each labelled. To enable optional AI coaching, put <code>ANTHROPIC_API_KEY=…</code> in <code>.env.local</code> and restart <code>npm run dev</code>.
          </p>
        )}
      </section>
      <section className="card">
        <h2>Local data</h2>
        <p className="small">Stored in this browser&apos;s localStorage under <code>howstudio-fieldwork:v1</code> ({(bytes / 1024).toFixed(1)} KB). No account, no server database. Clearing site data in the browser deletes it, so download backups.</p>
        <div className="row">
          <button className="btn" onClick={() => downloadText(`fieldwork-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2), "application/json")}>Download backup (JSON)</button>
          <button className="btn secondary" onClick={() => file.current?.click()}>Restore from backup…</button>
          <input
            ref={file}
            type="file"
            accept="application/json"
            hidden
            data-testid="restore-input"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                const parsed = JSON.parse(await f.text());
                if (parsed?.version !== 1) throw new Error("Not a Fieldwork backup (version 1).");
                if (!confirm("Replace everything in this browser with the backup?")) return;
                replaceAll(migrate(parsed));
                setMsg("Backup restored.");
              } catch (err) {
                setMsg(err instanceof Error ? err.message : "Could not read that file.");
              } finally {
                e.target.value = "";
              }
            }}
          />
        </div>
        {msg && <p className="small" style={{ marginTop: 8 }}>{msg}</p>}
      </section>
      <section className="card">
        <h2>Start over</h2>
        <p className="small">Deletes all cases you added, submissions, notebooks, role-plays and progress in this browser. Download a backup first.</p>
        <button
          className="btn secondary"
          onClick={() => {
            if (confirm("Delete all Fieldwork data in this browser? This can't be undone.")) {
              replaceAll(emptyState());
              setMsg("All local data cleared.");
            }
          }}
          data-testid="reset-all"
        >
          Delete all local data
        </button>
      </section>
    </div>
  );
}
