import type { BusinessCase, ChatTurn, Debrief, Roleplay, RoleplayFact, RoleplayMode, RoleplayObjection } from "./types";

// Scripted buyer role-play. Deterministic: the buyer's replies are recomputed from your
// messages every turn, so the same transcript always produces the same buyer and debrief.
// It recognises keywords and question shapes — it's a practice partner, not an AI.

const OPEN_RE = /^(?:(?:so|and|also|ok|okay|great|thanks|got it|right|roughly|approximately|about|just|quickly|honestly)[,.!]?\s+)*(what|how|why|walk|tell|describe|when|who|where|talk|help me|could you (?:walk|tell|describe|explain)|can you (?:walk|tell|describe|explain)|explain|which)\b/i;
const CLOSED_RE = /^(?:(?:so|and|ok|okay)[,.!]?\s+)*(is|are|do|does|did|can|could|would|will|have|has|should|was|were)\b/i;
const PITCH_RE = /\b(i can build|we can build|i'll build|i will build|i could build|we could build|my solution|our solution|i'd automate|i could automate|we could automate|i'll set up|let me show you|demo|chatbot|ai agent|i built|my platform|our platform)\b/i;
const DISCOUNT_RE = /\b(discount|cut the price|lower the price|knock off|% off|cheaper|do it for less|i can do it for|reduce the price|drop the price)\b/i;

export function questionKind(text: string): "open" | "closed" | "statement" {
  const t = text.trim();
  if (OPEN_RE.test(t) || /walk me through|tell me about|help me understand/i.test(t) || /^(if|when|once)\b[^?]*,\s*(what|how|why|who|which)\b/i.test(t)) return "open";
  if (CLOSED_RE.test(t)) return "closed";
  if (t.includes("?")) return "closed";
  return "statement";
}

export function isPitch(text: string): boolean {
  return PITCH_RE.test(text) && questionKind(text) !== "open";
}

function hits(text: string, triggers: string[]): number {
  const t = text.toLowerCase();
  return triggers.filter((k) => t.includes(k.toLowerCase())).length;
}

/** For a custom case without a written script, build a buyer from what you entered. */
export function roleplayFor(c: BusinessCase): Roleplay {
  if (c.roleplay) return c.roleplay;
  const unknown = "Honestly, I don't know. I'd have to check.";
  const facts: RoleplayFact[] = [
    { id: "process", topic: "How it works today", triggers: ["walk me through", "what happens", "process", "how does", "flow", "step"], answer: c.workflowToday || unknown, shallow: "It works, mostly.", key: true, sampleQuestion: `Walk me through what happens when a ${c.unit || "request"} comes in.` },
    { id: "volume", topic: "Volume", triggers: ["how many", "volume", "a month", "a week", "per"], answer: c.volume || unknown, shallow: "A fair amount.", key: true, sampleQuestion: "Roughly how many come in a month?" },
    { id: "owner", topic: "Who owns it", triggers: ["who", "responsible", "owns", "in charge", "handles"], answer: c.workflowOwner ? `That's ${c.workflowOwner}.` : unknown, shallow: "Someone on the team.", key: true, sampleQuestion: "Who's responsible when this goes wrong?" },
    { id: "cost", topic: "Cost of the problem", triggers: ["cost", "worth", "lose", "money", "value", "how much"], answer: c.costOfProblem || "I've never put a number on it.", shallow: "It costs us something.", key: true, sampleQuestion: "What does it cost you when this goes wrong?" },
    { id: "tools", topic: "Current tools", triggers: ["software", "tool", "system", "use"], answer: c.tools.length ? `We use ${c.tools.join(", ")}.` : unknown, shallow: "The usual tools.", sampleQuestion: "What software do you already pay for?" },
    { id: "constraints", topic: "Constraints", triggers: ["can't", "constraint", "limit", "rule", "worry", "concern", "careful"], answer: c.constraints.length ? c.constraints.join(" ") : "Nothing comes to mind.", shallow: "There are some limits.", sampleQuestion: "Is there anything you'd never want automated, or any rules I should know about?" },
    { id: "exceptions", topic: "Exceptions", triggers: ["exception", "weird", "unusual", "edge", "emergenc", "urgent"], answer: c.exceptions.length ? c.exceptions.join(" ") : "Every now and then something odd comes in.", shallow: "Sometimes.", sampleQuestion: "What are the weird cases that don't fit the normal path?" },
    { id: "decision", topic: "Decision process", triggers: ["decide", "decision", "budget", "approve", "sign"], answer: c.buyer.role ? `I'm the ${c.buyer.role}. I'd make the call.` : unknown, shallow: "I'd decide.", key: true, sampleQuestion: "How do you make decisions about spending like this?" },
  ];
  c.observed.forEach((o, i) => facts.push({ id: `obs-${i}`, topic: "Something you observed", triggers: o.toLowerCase().split(/\W+/).filter((w) => w.length > 5).slice(0, 4), answer: `Yes — ${o}`, sampleQuestion: o }));
  return {
    opening: `Hi, I'm ${c.buyer.name || "the owner"}. You wanted to talk about ${c.workflowName || "how we work"}?`,
    pricingOpening: `I read your proposal. ${c.pricing.pilotPrice || "The price"} — talk me through it.`,
    closeOpening: "OK, I think I understand. What do you need from me?",
    vague: ["Sorry, can you be more specific?", "What exactly are you asking?", "Hmm, I'm not sure what you mean."],
    pitchPushback: "Hang on — you haven't really heard how we work yet.",
    facts,
    objections: GENERIC_OBJECTIONS,
    closeYes: "OK. Send me the agreement and let's schedule a kickoff.",
    closeMaybe: "Let me think about it. Send me something in writing.",
  };
}

const GENERIC_OBJECTIONS: RoleplayObjection[] = [
  { id: "price", text: "That's more than I expected to spend.", goodMoves: [{ label: "Tied price to the cost of the problem", triggers: ["cost", "per month", "a month", "pays for", "value", "losing", "$"] }, { label: "Lowered risk", triggers: ["pilot", "acceptance", "test", "staged", "half", "if it doesn"] }], satisfied: "OK, if it pays for itself and I'm not locked in, that's fair.", unsatisfied: "Can you do it cheaper?", coaching: "Anchor to the monthly cost of the problem and the acceptance test; don't discount." },
  { id: "diy", text: "Couldn't we just do this ourselves?", goodMoves: [{ label: "Conceded what's true", triggers: ["could", "yes", "true", "fair", "part"] }, { label: "Named what DIY misses", triggers: ["exception", "test", "fallback", "maintain", "monitor", "time"] }], satisfied: "Fair, the exceptions and upkeep are the hard part.", unsatisfied: "Sounds like we could manage it.", coaching: "Agree with what they can do themselves; name the exceptions, testing and upkeep they'd be taking on." },
  { id: "timing", text: "Now's not a great time.", goodMoves: [{ label: "Linked timing to cost", triggers: ["every month", "each month", "busy", "cost", "now", "losing"] }, { label: "Minimized disruption", triggers: ["hour", "light", "minimal", "little time", "your time"] }], satisfied: "Alright — if it's light on us, OK.", unsatisfied: "Let's revisit later.", coaching: "Show what waiting costs per month, and how little of their time the pilot needs." },
];

export interface ScriptResult {
  buyerReplies: string[]; // reply after each of my turns
  opening: string;
  ended: boolean;
  analysis: {
    revealed: { factId: string; topic: string; turn: number }[];
    shallow: { factId: string; turn: number }[];
    open: number[];
    closed: number[];
    pitches: number[];
    vague: number[];
    objections: { id: string; text: string; attempts: { turn: number; moves: string[]; discounted: boolean; satisfied: boolean }[]; satisfied: boolean }[];
    close: { summary?: number; price?: number; metric?: number; nextStep?: number; ask?: number };
  };
}

export function runScript(c: BusinessCase, mode: RoleplayMode, mine: string[]): ScriptResult {
  const rp = roleplayFor(c);
  const res: ScriptResult = {
    buyerReplies: [],
    opening: mode === "discovery" ? rp.opening : mode === "pricing" ? `${rp.pricingOpening}\n\n${rp.objections[0]?.text ?? ""}` : rp.closeOpening,
    ended: false,
    analysis: { revealed: [], shallow: [], open: [], closed: [], pitches: [], vague: [], objections: [], close: {} },
  };
  const a = res.analysis;

  if (mode === "discovery") {
    mine.forEach((text, i) => {
      const kind = questionKind(text);
      if (kind === "open") a.open.push(i);
      if (kind === "closed") a.closed.push(i);
      if (isPitch(text) && a.revealed.length < 4) {
        a.pitches.push(i);
        res.buyerReplies.push(rp.pitchPushback);
        return;
      }
      const revealedIds = new Set(a.revealed.map((r) => r.factId));
      const ranked = rp.facts
        .map((f) => ({ f, n: hits(text, f.triggers) }))
        .filter((x) => x.n > 0)
        .sort((x, y) => y.n - x.n || Number(!!y.f.key) - Number(!!x.f.key));
      const fresh = ranked.find((x) => !revealedIds.has(x.f.id));
      const repeat = ranked.find((x) => revealedIds.has(x.f.id));
      if (fresh && kind !== "statement") {
        if (kind === "open") {
          a.revealed.push({ factId: fresh.f.id, topic: fresh.f.topic, turn: i });
          res.buyerReplies.push(fresh.f.answer);
        } else {
          a.shallow.push({ factId: fresh.f.id, turn: i });
          res.buyerReplies.push(fresh.f.shallow ?? "Yes.");
        }
      } else if (fresh && kind === "statement") {
        res.buyerReplies.push(`${fresh.f.shallow ?? "Mm-hm."} …Was there a question in there?`);
      } else if (repeat) {
        res.buyerReplies.push(`Like I said — ${repeat.f.answer.split(". ")[0]}.`);
      } else {
        a.vague.push(i);
        res.buyerReplies.push(rp.vague[a.vague.length % rp.vague.length]);
      }
    });
    const keys = rp.facts.filter((f) => f.key);
    if (keys.every((k) => a.revealed.some((r) => r.factId === k.id))) res.ended = true;
  }

  if (mode === "pricing") {
    let idx = 0;
    let attempts = 0;
    a.objections = rp.objections.map((o) => ({ id: o.id, text: o.text, attempts: [], satisfied: false }));
    mine.forEach((text, i) => {
      const obj = rp.objections[idx];
      if (!obj) {
        res.buyerReplies.push("I think I've heard what I need. Thanks.");
        return;
      }
      const moves = obj.goodMoves.filter((m) => hits(text, m.triggers) > 0).map((m) => m.label);
      const discounted = DISCOUNT_RE.test(text);
      const satisfied = moves.length > 0 && !discounted;
      a.objections[idx].attempts.push({ turn: i, moves, discounted, satisfied });
      attempts++;
      if (satisfied || attempts >= 2) {
        a.objections[idx].satisfied = satisfied;
        const next = rp.objections[idx + 1];
        const reply = satisfied ? obj.satisfied : discounted ? "Hm. If you're already dropping the price, I wonder what it's really worth." : obj.unsatisfied;
        res.buyerReplies.push(next ? `${reply}\n\n${next.text}` : `${reply}\n\nOK. That's all my concerns for now.`);
        idx++;
        attempts = 0;
      } else {
        res.buyerReplies.push(discounted ? "So the price was padded? That doesn't make me more confident." : obj.unsatisfied);
      }
    });
    res.ended = idx >= rp.objections.length;
  }

  if (mode === "close") {
    const words = (c.workflowName || "").toLowerCase().split(/\W+/).filter((w) => w.length > 3);
    mine.forEach((text, i) => {
      const t = text.toLowerCase();
      if (a.close.summary === undefined && (words.some((w) => t.includes(w)) || /problem|baseline|today|right now|currently/.test(t))) a.close.summary = i;
      if (a.close.price === undefined && /\$\s?\d|\d+\s?(k|dollars)|price|fee|investment/.test(t)) a.close.price = i;
      if (a.close.metric === undefined && /success|metric|measure|acceptance|test|baseline|target|%|percent/.test(t)) a.close.metric = i;
      if (a.close.nextStep === undefined && /kickoff|kick off|kick-off|start|monday|tuesday|wednesday|thursday|friday|next week|calendar|schedule|agreement|sign|date/.test(t)) a.close.nextStep = i;
      if (a.close.ask === undefined && text.includes("?") && /shall we|can we|would you like|ready to|are you ok|do you want|should we|are we good|does that work|can i send|okay to|ok to|good to go/.test(t)) a.close.ask = i;
      const cl = a.close;
      let reply: string;
      if (cl.price === undefined) reply = "What's the investment, exactly?";
      else if (cl.metric === undefined) reply = "And how will we know it actually worked?";
      else if (cl.nextStep === undefined) reply = "What would the first step be, and when?";
      else if (cl.ask === undefined) reply = "OK… so what are you asking me to do?";
      else {
        reply = rp.closeYes;
        res.ended = true;
      }
      if (!res.ended && i >= 5) {
        reply = rp.closeMaybe;
        res.ended = true;
      }
      res.buyerReplies.push(reply);
    });
  }
  return res;
}

export function transcript(c: BusinessCase, mode: RoleplayMode, mine: string[]): ChatTurn[] {
  const r = runScript(c, mode, mine);
  const turns: ChatTurn[] = [{ who: "buyer", text: r.opening }];
  mine.forEach((m, i) => {
    turns.push({ who: "me", text: m });
    if (r.buyerReplies[i]) turns.push({ who: "buyer", text: r.buyerReplies[i] });
  });
  return turns;
}

const q = (s: string) => (s.length > 120 ? `${s.slice(0, 117)}…` : s);

export function scriptedDebrief(c: BusinessCase, mode: RoleplayMode, mine: string[]): Debrief {
  const rp = roleplayFor(c);
  const r = runScript(c, mode, mine);
  const a = r.analysis;
  const strengths: Debrief["strengths"] = [];
  const gaps: Debrief["gaps"] = [];
  const tryNext: string[] = [];
  let score = 0;
  let headline = "";

  if (mode === "discovery") {
    const keys = rp.facts.filter((f) => f.key);
    const keyFound = keys.filter((k) => a.revealed.some((x) => x.factId === k.id));
    const openRatio = mine.length ? a.open.length / mine.length : 0;
    score = Math.round((keys.length ? (keyFound.length / keys.length) * 70 : 0) + openRatio * 20 + (a.pitches.length ? 0 : 10));
    headline = `You uncovered ${keyFound.length} of ${keys.length} key facts in ${mine.length} turns, with ${a.open.length} open question${a.open.length === 1 ? "" : "s"}.`;
    for (const x of a.revealed) strengths.push({ quote: q(mine[x.turn]), note: `Uncovered: ${x.topic}.` });
    for (const k of keys.filter((k) => !keyFound.includes(k))) gaps.push({ note: `Missed: ${k.topic}. Try: “${k.sampleQuestion}”` });
    for (const t of a.closed.slice(0, 3)) gaps.push({ quote: q(mine[t]), note: "Closed question — it invites a one-word answer. Rephrase starting with 'What', 'How' or 'Walk me through'." });
    for (const t of a.pitches) gaps.push({ quote: q(mine[t]), note: "Pitching before you understood the problem. The buyer pushed back." });
    for (const t of a.vague.filter((v) => !a.closed.slice(0, 3).includes(v)).slice(0, 2)) gaps.push({ quote: q(mine[t]), note: "Too vague for the buyer to answer. Ask about one specific thing." });
    if (!keyFound.some((k) => /cost|value|worth/i.test(k.topic))) tryNext.push("Ask what the problem costs in their own numbers.");
    if (!keyFound.some((k) => /owner|who/i.test(k.topic))) tryNext.push("Find out who owns the workflow.");
    tryNext.push("Ask one disqualifying question: 'What would make this not worth fixing?'");
    if (c.kind === "custom") tryNext.push("Facts the buyer couldn't answer match open questions in your notebook — find those answers in the real business.");
  }

  if (mode === "pricing") {
    const handled = a.objections.filter((o) => o.satisfied).length;
    score = Math.round((rp.objections.length ? handled / rp.objections.length : 0) * 100);
    headline = `You resolved ${handled} of ${rp.objections.length} objections.`;
    a.objections.forEach((o, oi) => {
      const obj = rp.objections[oi];
      const last = o.attempts[o.attempts.length - 1];
      if (!last) {
        gaps.push({ note: `Not reached: “${o.text}”` });
        return;
      }
      const quote = q(mine[last.turn]);
      if (o.satisfied) strengths.push({ quote, note: `Handled “${o.text}” — ${last.moves.join(" + ")}.` });
      else gaps.push({ quote, note: `${last.discounted ? "You discounted instead of lowering risk. " : ""}${obj.coaching}` });
    });
    tryNext.push("Answer price objections with the cost of the problem and the acceptance test, never with a discount.");
  }

  if (mode === "close") {
    const parts: [keyof ScriptResult["analysis"]["close"], string][] = [
      ["summary", "Summarized the problem in their terms"],
      ["price", "Stated the price"],
      ["metric", "Named how success is measured"],
      ["nextStep", "Proposed a dated next step"],
      ["ask", "Asked directly"],
    ];
    let got = 0;
    for (const [k, label] of parts) {
      const t = a.close[k];
      if (t !== undefined) {
        got++;
        strengths.push({ quote: q(mine[t]), note: label + "." });
      } else gaps.push({ note: `Missing: ${label.toLowerCase()}.` });
    }
    score = Math.round((got / parts.length) * 100);
    headline = r.ended && a.close.ask !== undefined ? "The buyer said yes." : "The buyer didn't commit.";
    tryNext.push("One message: problem in their words → result → price → 'Shall we start on [date]?' Then stop talking.");
  }

  if (!mine.length) {
    headline = "No turns yet.";
    score = 0;
  }
  return { engine: "scripted", score: Math.min(100, score), headline, strengths, gaps, tryNext };
}

/** Persona and hidden facts sent to the live coach (only after you confirm). */
export function liveBrief(c: BusinessCase, mode: RoleplayMode): string {
  const rp = roleplayFor(c);
  const lines = [
    `You are ${c.buyer.name || "the owner"}${c.buyer.role ? `, ${c.buyer.role}` : ""} at ${c.name} (${c.industry}).`,
    c.buyer.style ? `Style: ${c.buyer.style}` : "",
    c.buyer.goals.length ? `Goals: ${c.buyer.goals.join("; ")}` : "",
    c.buyer.worries.length ? `Worries: ${c.buyer.worries.join("; ")}` : "",
    "",
    "HIDDEN FACTS (reveal only when asked well):",
    ...rp.facts.map((f) => `- ${f.topic}: ${f.answer}`),
  ];
  if (mode === "pricing") {
    lines.push("", `Proposed pilot price: ${c.pricing.pilotPrice || "not stated"}.`, "OBJECTIONS, in order:", ...rp.objections.map((o) => `- ${o.text}`));
  }
  if (mode === "close") lines.push("", `Proposed pilot price: ${c.pricing.pilotPrice || "not stated"}. Success metric they should name: ${c.successMetric || "not stated"}.`);
  lines.push("", "If asked something not covered here, say you'd have to check rather than inventing specifics.");
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

export function openingFor(c: BusinessCase, mode: RoleplayMode): string {
  return runScript(c, mode, []).opening;
}
