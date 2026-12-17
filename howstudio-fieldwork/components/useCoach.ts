"use client";

import { useEffect, useState } from "react";

export interface CoachStatus {
  configured: boolean;
  provider: string;
  model: string;
}

/** Asks the server whether a coaching key is configured. The key itself never reaches the browser. */
export function useCoachStatus(): CoachStatus | null {
  const [s, setS] = useState<CoachStatus | null>(null);
  useEffect(() => {
    fetch("/api/coach/status")
      .then((r) => r.json())
      .then(setS)
      .catch(() => setS({ configured: false, provider: "none", model: "" }));
  }, []);
  return s;
}

export async function postCoach<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`/api/coach/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? `Coaching request failed (${r.status})`);
  return j as T;
}
