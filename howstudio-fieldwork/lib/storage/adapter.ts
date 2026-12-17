import type { AppState } from "../types";

/**
 * Storage is behind this small interface so it can move to Supabase (or anything else)
 * without touching the UI. See README "Moving to Supabase".
 */
export interface StorageAdapter {
  load(): AppState | null;
  save(state: AppState): void;
  clear(): void;
}

export const STORAGE_KEY = "howstudio-fieldwork:v1";

export function emptyState(): AppState {
  return {
    version: 1,
    activeCaseId: null,
    customCases: [],
    notebooks: {},
    progress: {},
    submissions: {},
    roleplays: [],
    officeHours: [],
  };
}

/** Accepts unknown JSON (from storage or an imported backup) and returns a valid state. */
export function migrate(raw: unknown): AppState {
  const base = emptyState();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<AppState>;
  if (r.version !== 1) return base;
  return {
    ...base,
    ...r,
    customCases: Array.isArray(r.customCases) ? r.customCases : [],
    notebooks: r.notebooks ?? {},
    progress: r.progress ?? {},
    submissions: r.submissions ?? {},
    roleplays: Array.isArray(r.roleplays) ? r.roleplays : [],
    officeHours: Array.isArray(r.officeHours) ? r.officeHours : [],
  };
}

export class LocalStorageAdapter implements StorageAdapter {
  constructor(private key = STORAGE_KEY) {}
  load(): AppState | null {
    if (typeof window === "undefined") return null;
    const s = window.localStorage.getItem(this.key);
    if (!s) return null;
    try {
      return migrate(JSON.parse(s));
    } catch {
      return null;
    }
  }
  save(state: AppState): void {
    window.localStorage.setItem(this.key, JSON.stringify(state));
  }
  clear(): void {
    window.localStorage.removeItem(this.key);
  }
}
