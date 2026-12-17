import type { Skill } from "@/lib/types";

// The 14 skills tracked across all submitted work. Each rubric criterion maps to one skill.
export const SKILLS: Skill[] = [
  { id: "opportunity", name: "Spot a real opportunity", plain: "Find a specific, observable workflow problem and say who owns it." },
  { id: "cost-of-problem", name: "Size the problem", plain: "Put a believable monthly cost on the problem, with your math and assumptions shown." },
  { id: "discovery", name: "Run discovery", plain: "Ask open questions that uncover the baseline, the owner, the money, and the deal-breakers." },
  { id: "objections", name: "Handle objections", plain: "Respond to pushback by lowering risk, not by arguing or discounting." },
  { id: "scoping", name: "Scope a pilot", plain: "Keep the first paid project small, bounded, and testable." },
  { id: "pricing", name: "Price the work", plain: "Set a price from value, delivery effort, tool costs, and support burden." },
  { id: "proposal", name: "Write the proposal", plain: "Owner, baseline, success metric, acceptance test, price, boundaries, handoff." },
  { id: "closing", name: "Ask for the sale", plain: "Summarize, state the price, name the next step, and ask directly." },
  { id: "workflow-design", name: "Design the workflow", plain: "Map trigger, steps, data, and tools so someone else could build it." },
  { id: "ai-judgment", name: "Know when AI earns its place", plain: "Use a form or a rule when that's enough. Use AI only where judgment on messy input pays off." },
  { id: "testing", name: "Test before go-live", plain: "Run real-looking records and nasty exceptions through the workflow before the client does." },
  { id: "measurement", name: "Measure results", plain: "Compare against the baseline with one metric the client already cares about." },
  { id: "onboarding", name: "Onboard and hand off", plain: "Get access, train people, document how it runs, and leave the client in control." },
  { id: "support-offer", name: "Decide on ongoing support", plain: "Offer a retainer only when there's real recurring work, and spell out what it covers." },
];

export const PATTERNS: Record<string, { name: string; plain: string }> = {
  "incomplete-intake": { name: "Incomplete intake", plain: "Requests arrive missing the details needed to act, so someone chases them." },
  "missed-follow-up": { name: "Missed follow-ups", plain: "Leads or customers go quiet because nobody owns the next touch." },
  "slow-handoff": { name: "Slow handoffs", plain: "Work stalls between people or teams, and nobody can see where it is." },
  "repetitive-questions": { name: "Repetitive support questions", plain: "Staff answer the same questions again and again by phone or email." },
  "manual-reporting": { name: "Manual reporting", plain: "Someone copies numbers between systems every week to build a report." },
};
