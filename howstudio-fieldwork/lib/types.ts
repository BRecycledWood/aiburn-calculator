// Core content and state types for HOWstudio Fieldwork.
// Curriculum (content/sessions) and business cases (content/cases) are plain data
// typed against these interfaces, so you can edit either without touching the UI.

export type SkillId =
  | "opportunity"
  | "cost-of-problem"
  | "discovery"
  | "objections"
  | "scoping"
  | "pricing"
  | "proposal"
  | "closing"
  | "workflow-design"
  | "ai-judgment"
  | "testing"
  | "measurement"
  | "onboarding"
  | "support-offer";

export interface Skill {
  id: SkillId;
  name: string;
  plain: string; // plain-English description
}

export type ProblemPattern =
  | "incomplete-intake"
  | "missed-follow-up"
  | "slow-handoff"
  | "repetitive-questions"
  | "manual-reporting";

// ---------- Curriculum ----------

export interface TemplateField {
  id: string;
  label: string;
  help: string;
  placeholder?: string;
  rows?: number; // 1 = single line input
}

/** A scripted check is a set of simple, transparent rules. Every rule must pass. */
export interface CheckRule {
  field: string;
  minWords?: number;
  /** case-insensitive regex sources; at least one must match */
  anyOf?: string[];
  needsNumber?: boolean;
  needsMoney?: boolean;
}

export interface Criterion {
  id: string;
  label: string;
  skill: SkillId;
  lookFor: string; // what good looks like
  rules: CheckRule[];
  strong: string; // shown when met
  missing: string; // shown when not met
  evidence: string; // what evidence would change the recommendation
  challenge: string; // office-hours style challenge to a weak assumption
  revision: string; // a concrete revision to make (supports {{tokens}})
}

export interface ScenarioOption {
  id: string;
  text: string;
  feedback: string; // why this option is right or wrong
}

export interface Scenario {
  situation: string;
  question: string;
  options: ScenarioOption[];
  answer: string; // option id
  takeaway: string;
}

export interface Session {
  id: string; // e.g. "w1s1"
  week: 1 | 2 | 3 | 4;
  order: 1 | 2 | 3;
  title: string;
  minutes: number;
  skills: SkillId[];
  objective: string;
  teach: {
    idea: string;
    body: string[];
    jargon?: { term: string; plain: string }[];
    workedExample: { title: string; body: string[] };
  };
  /** Key into a case's `scenarios` map. Falls back to defaultScenario. */
  scenarioSlot: string;
  defaultScenario: Scenario;
  deliverable: {
    id: string;
    title: string;
    purpose: string;
    fields: TemplateField[];
    strongExample: string; // markdown, supports {{tokens}}
    commonFailure: { example: string; why: string };
  };
  rubric: Criterion[];
  fieldAssignment: string;
  transfer: { prompt: string; preferCaseId: string };
  showNotebook: ("openQuestions" | "assumptions")[];
}

// ---------- Business cases ----------

export interface RoleplayFact {
  id: string;
  topic: string;
  triggers: string[]; // lowercase keywords / phrases
  answer: string; // response to a good, open question
  shallow?: string; // response to a closed yes/no question
  key?: boolean; // essential to uncover
  sampleQuestion: string; // shown in the debrief if missed
}

export interface RoleplayObjection {
  id: string;
  text: string;
  goodMoves: { label: string; triggers: string[] }[];
  satisfied: string; // buyer reply when handled well
  unsatisfied: string; // buyer reply when handled poorly
  coaching: string; // debrief advice
}

export interface Roleplay {
  opening: string;
  pricingOpening: string;
  closeOpening: string;
  vague: string[]; // replies to vague or off-topic turns
  pitchPushback: string; // reply when you pitch before understanding
  facts: RoleplayFact[];
  objections: RoleplayObjection[];
  closeYes: string;
  closeMaybe: string;
}

export interface CaseRecords {
  title: string;
  note: string;
  columns: string[];
  rows: string[][];
}

export interface BusinessCase {
  id: string;
  kind: "sample" | "custom";
  /** Sample cases built to teach restraint. */
  judgment?: "simpler-workflow" | "not-worth-a-pilot";
  name: string;
  industry: string;
  pattern: ProblemPattern;
  tagline: string;
  business: string;
  customers: string;
  workflowToday: string;
  observed: string[];
  unknowns: string[];
  buyer: { name: string; role: string; style: string; goals: string[]; worries: string[] };
  workflowOwner: string;
  workflowName: string;
  unit: string; // singular noun for the thing that flows, e.g. "quote request"
  volume: string;
  baseline: string;
  costOfProblem: string;
  successMetric: string;
  tools: string[];
  constraints: string[];
  exceptions: string[];
  workflowExamples: { title: string; steps: string[] }[];
  records?: CaseRecords;
  pricing: {
    monthlyValue: string;
    deliveryHours: string;
    toolCosts: string;
    supportBurden: string;
    pilotPrice: string;
  };
  aiFit: string;
  simplerFix: string;
  assumptions: { text: string; confidence: Confidence }[];
  scenarios: Record<string, Scenario>;
  roleplay?: Roleplay;
  createdAt?: string;
}

export type Confidence = "low" | "medium" | "high";

// ---------- Persistent user state ----------

export type SelfRating = "met" | "partial" | "missing";

export interface CriterionResult {
  criterionId: string;
  met: boolean;
  failedRules: string[];
}

export interface AiReview {
  provider: string;
  model: string;
  at: string;
  summary: string;
  items: { criterionId: string; status: SelfRating; note: string }[];
  nextRevision: string;
}

export interface SubmissionVersion {
  n: number;
  createdAt: string;
  fields: Record<string, string>;
  scripted: CriterionResult[];
  self?: Record<string, SelfRating>;
  ai?: AiReview;
}

export interface Submission {
  draft: Record<string, string>;
  draftSavedAt?: string;
  versions: SubmissionVersion[];
}

export interface SessionProgress {
  step: number;
  decision?: string;
  decidedAt?: string;
  transferAnswer?: string;
  fieldAssignmentDone?: boolean;
  completedAt?: string;
}

export interface OpenQuestion {
  id: string;
  text: string;
  status: "open" | "answered";
  answer?: string;
  source: string;
}

export interface Assumption {
  id: string;
  text: string;
  confidence: Confidence;
  status: "assumed" | "confirmed" | "wrong";
}

export interface CaseNotebook {
  openQuestions: OpenQuestion[];
  assumptions: Assumption[];
  notes: string;
}

export interface ChatTurn {
  who: "me" | "buyer" | "coach";
  text: string;
}

export type RoleplayMode = "discovery" | "pricing" | "close";

export interface RoleplayRecord {
  id: string;
  caseId: string;
  mode: RoleplayMode;
  engine: "scripted" | "live";
  startedAt: string;
  finishedAt?: string;
  turns: ChatTurn[];
  debrief?: Debrief;
}

export interface Debrief {
  engine: "scripted" | "live";
  score: number; // 0-100
  headline: string;
  strengths: { quote?: string; note: string }[];
  gaps: { quote?: string; note: string }[];
  tryNext: string[];
}

export interface OfficeHoursRecord {
  id: string;
  caseId: string;
  sessionId: string;
  versionN: number;
  engine: "scripted" | "live";
  startedAt: string;
  turns: ChatTurn[];
  revision?: string;
}

export interface AppState {
  version: 1;
  activeCaseId: string | null;
  customCases: BusinessCase[];
  notebooks: Record<string, CaseNotebook>;
  progress: Record<string, Record<string, SessionProgress>>;
  submissions: Record<string, Record<string, Submission>>;
  roleplays: RoleplayRecord[];
  officeHours: OfficeHoursRecord[];
}
