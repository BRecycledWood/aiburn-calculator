// Sketch only — not wired in. Shows how to move storage to Supabase later without touching the UI.
// 1. npm install @supabase/supabase-js
// 2. Create the table in README "Moving to Supabase".
// 3. Pass `new SupabaseAdapter(client, userId)` to <StoreProvider adapter={...}> in app/layout.tsx,
//    and make load/save async (or keep localStorage as a cache and sync in the background).
import type { AppState } from "../types";
import { migrate, type StorageAdapter } from "./adapter";

interface MinimalSupabase {
  from(table: string): {
    upsert(row: Record<string, unknown>): PromiseLike<{ error: unknown }>;
    select(cols: string): { eq(col: string, v: string): { maybeSingle(): PromiseLike<{ data: { state: unknown } | null }> } };
  };
}

export class SupabaseAdapter implements StorageAdapter {
  private cache: AppState | null = null;
  constructor(private db: MinimalSupabase, private userId: string) {}
  async pull(): Promise<AppState | null> {
    const { data } = await this.db.from("fieldwork_state").select("state").eq("user_id", this.userId).maybeSingle();
    this.cache = data ? migrate(data.state) : null;
    return this.cache;
  }
  load(): AppState | null {
    return this.cache;
  }
  save(state: AppState): void {
    this.cache = state;
    void this.db.from("fieldwork_state").upsert({ user_id: this.userId, state, updated_at: new Date().toISOString() });
  }
  clear(): void {
    this.cache = null;
  }
}
