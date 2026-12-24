"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { CaseForm, blankCustomCase } from "@/components/CaseForm";
import { Loading, useStore } from "@/components/Store";
import { seedNotebook } from "@/lib/notebook";

export default function NewCase() {
  const { ready, update } = useStore();
  const router = useRouter();
  const initial = useMemo(() => blankCustomCase(), []);
  if (!ready) return <Loading />;
  return (
    <div data-testid="new-case">
      <div className="eyebrow">My case</div>
      <h1>Enter a real opportunity</h1>
      <p className="lede">Describe a business you know. You can start with very little and fill it in as discovery goes on.</p>
      <CaseForm
        initial={initial}
        submitLabel="Save case and start the capstone"
        onSave={(c) => {
          update((s) => ({ ...s, customCases: [...s.customCases, c], notebooks: { ...s.notebooks, [c.id]: seedNotebook(c) }, activeCaseId: c.id }));
          router.push(`/cases/${c.id}`);
        }}
      />
    </div>
  );
}
