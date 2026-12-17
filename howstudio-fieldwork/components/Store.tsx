"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { allCases, findCase } from "@/lib/content";
import { ensureNotebook } from "@/lib/notebook";
import { LocalStorageAdapter, emptyState, type StorageAdapter } from "@/lib/storage/adapter";
import type { AppState, BusinessCase } from "@/lib/types";

interface StoreValue {
  state: AppState;
  ready: boolean;
  update: (fn: (s: AppState) => AppState) => void;
  activeCase: BusinessCase | undefined;
  cases: BusinessCase[];
  setActiveCase: (id: string) => void;
  replaceAll: (s: AppState) => void;
}

const Ctx = createContext<StoreValue | null>(null);

export function StoreProvider({ children, adapter }: { children: React.ReactNode; adapter?: StorageAdapter }) {
  const storage = useRef<StorageAdapter>(adapter ?? new LocalStorageAdapter());
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(storage.current.load() ?? emptyState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) storage.current.save(state);
  }, [state, ready]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);

  const setActiveCase = useCallback((id: string) => {
    setState((s) => {
      const c = findCase(s, id);
      if (!c) return s;
      return { ...ensureNotebook(s, c), activeCaseId: id };
    });
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      ready,
      update,
      activeCase: findCase(state, state.activeCaseId),
      cases: allCases(state),
      setActiveCase,
      replaceAll: (s) => setState(s),
    }),
    [state, ready, update, setActiveCase],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}

export function Loading() {
  return <div className="loading">Loading your fieldwork…</div>;
}
