import type { BusinessCase } from "./types";
import { PATTERNS } from "@/content/skills";

/** Values available as {{token}} inside curriculum text. Unknown values render visibly as gaps. */
export function caseTokens(c: BusinessCase): Record<string, string> {
  return {
    name: c.name,
    industry: c.industry,
    unit: c.unit,
    workflowName: c.workflowName,
    workflowOwner: c.workflowOwner,
    workflowToday: c.workflowToday,
    business: c.business,
    buyerName: c.buyer.name,
    buyerFirst: c.buyer.name.split(" ")[0] ?? c.buyer.name,
    buyerRole: c.buyer.role,
    customers: c.customers,
    volume: c.volume,
    baseline: c.baseline,
    costOfProblem: c.costOfProblem,
    successMetric: c.successMetric,
    tools: c.tools.join(", "),
    monthlyValue: c.pricing.monthlyValue,
    pilotPrice: c.pricing.pilotPrice,
    deliveryHours: c.pricing.deliveryHours,
    toolCosts: c.pricing.toolCosts,
    supportBurden: c.pricing.supportBurden,
    simplerFix: c.simplerFix,
    aiFit: c.aiFit,
    pattern: PATTERNS[c.pattern]?.name ?? c.pattern,
    firstException: c.exceptions[0] ?? "",
    secondException: c.exceptions[1] ?? "",
    firstConstraint: c.constraints[0] ?? "",
    firstObserved: c.observed[0] ?? "",
    firstUnknown: c.unknowns[0] ?? "",
  };
}

const LABELS: Record<string, string> = {
  workflowOwner: "workflow owner",
  workflowToday: "how it works today",
  baseline: "baseline",
  volume: "volume",
  costOfProblem: "cost of the problem",
  successMetric: "success metric",
  pilotPrice: "pilot price",
  monthlyValue: "monthly value",
};

export function fill(text: string, c: BusinessCase | null | undefined): string {
  if (!c) return text;
  const t = caseTokens(c);
  return text.replace(/\{\{(\w+)\}\}/g, (_m, key: string) => {
    const v = t[key];
    if (v && v.trim()) return v;
    return `[unknown: ${LABELS[key] ?? key}]`;
  });
}
