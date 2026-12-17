import type { Session } from "@/lib/types";
import { week1 } from "./week1";
import { week2 } from "./week2";
import { week3 } from "./week3";
import { week4 } from "./week4";

// The 12-session curriculum. Edit sessions in week1.ts ... week4.ts.
export const SESSIONS: Session[] = [...week1, ...week2, ...week3, ...week4];

export const WEEK_TITLES: Record<number, { title: string; outcome: string }> = {
  1: { title: "Find the opportunity", outcome: "Find a business with a specific, observable workflow problem; explain who owns it, what it costs, and what evidence you still need." },
  2: { title: "Sell the pilot", outcome: "Run discovery, handle objections, and turn what you learn into a narrowly scoped, value-priced pilot proposal. Practice asking for the sale." },
  3: { title: "Build and test", outcome: "Design and test a small workflow. Decide where a form or rule is enough and where AI earns its place. Plan human review, exceptions, fallbacks and measurement." },
  4: { title: "Hand off and support", outcome: "Onboard the client, document the handoff, report results against the baseline, and decide whether ongoing support is worth offering." },
};
