"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use } from "react";
import { CaseForm } from "@/components/CaseForm";
import { Loading, useStore } from "@/components/Store";
import { findCase } from "@/lib/content";
import { uid } from "@/lib/ids";

export default function EditCase({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { state, ready, update } = useStore();
  const router = useRouter();
  if (!ready) return <Loading />;
  const c = findCase(state, id);
  if (!c || c.kind !== "custom")
    return <div className="card">Only your own cases can be edited here. Sample cases live in <code>content/cases/</code>. <Link href="/cases">Back</Link></div>;
  return (
    <div>
      <div className="eyebrow">Edit my case</div>
      <h1>{c.name}</h1>
      <CaseForm
        initial={c}
        submitLabel="Save changes"
        onSave={(next) => {
          update((s) => {
            const nb = s.notebooks[c.id];
            const known = new Set(nb?.openQuestions.map((q) => q.text));
            const knownA = new Set(nb?.assumptions.map((a) => a.text));
            const notebooks = nb
              ? {
                  ...s.notebooks,
                  [c.id]: {
                    ...nb,
                    openQuestions: [...nb.openQuestions, ...next.unknowns.filter((u) => !known.has(u)).map((text) => ({ id: uid("q"), text, status: "open" as const, source: "Case details" }))],
                    assumptions: [...nb.assumptions, ...next.assumptions.filter((a) => !knownA.has(a.text)).map((a) => ({ id: uid("a"), text: a.text, confidence: a.confidence, status: "assumed" as const }))],
                  },
                }
              : s.notebooks;
            return { ...s, customCases: s.customCases.map((x) => (x.id === c.id ? next : x)), notebooks };
          });
          router.push(`/cases/${c.id}`);
        }}
      />
    </div>
  );
}
