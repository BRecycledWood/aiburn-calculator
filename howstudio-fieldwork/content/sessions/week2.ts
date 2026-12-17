import type { Session } from "@/lib/types";

// WEEK 2: Sell the pilot.

export const week2: Session[] = [
  {
    id: "w2s1",
    week: 2,
    order: 1,
    title: "Run discovery that uncovers the real numbers",
    minutes: 30,
    skills: ["discovery"],
    objective: "Plan and run a discovery conversation that confirms the baseline, the owner, the money, and what would make this not worth doing.",
    teach: {
      idea: "Discovery is the buyer explaining the problem to you in their own words, with numbers. You talk 30% of the time, at most.",
      body: [
        "Your Week 1 open questions are the agenda. Every 'evidence I still need' item becomes a question. If you finish discovery and those questions are still open, you're not ready to propose.",
        "Ask open questions: 'Walk me through what happens when…', 'What happens if…', 'How do you know when…'. Closed questions ('Is that a problem?') get one-word answers and teach you nothing.",
        "Cover five things every time: the process as it really runs (not as the org chart says), the volume, who owns it, what it costs (in their words and numbers), and how they decide on spending. Then ask the disqualifying question: 'What would make this not worth fixing?'",
        "When a buyer names a solution ('we need a chatbot'), don't agree or argue. Ask what the solution would do that isn't happening now. Their answer is the real requirement.",
        "Don't pitch during discovery. If you catch yourself describing what you'd build, stop and ask another question. You'll pitch better later because you'll be using their words.",
      ],
      jargon: [
        { term: "Discovery", plain: "A structured conversation to understand the problem before proposing anything." },
        { term: "Open question", plain: "A question that can't be answered with yes or no." },
        { term: "Disqualifier", plain: "A fact that would make the project not worth doing. You want to find these early." },
      ],
      workedExample: {
        title: "Worked example: discovery questions for {{buyerName}} at {{name}}",
        body: [
          "Process: 'Walk me through what happens when a {{unit}} comes in on a Friday afternoon.'",
          "Volume: 'Roughly how many {{unit}}s a month? Could we pull last month's to check?'",
          "Owner: 'When one of these falls through the cracks, who hears about it first?'",
          "Money: 'What's a typical one worth? What happens to it if nobody responds for two days?'",
          "Disqualifier: 'What would make this not worth fixing right now?'",
          "Open question carried from Week 1: {{firstUnknown}}",
        ],
      },
    },
    scenarioSlot: "discovery",
    defaultScenario: {
      situation: "Ten minutes into discovery, {{buyerName}} says: 'Honestly, I think we just need some AI to handle it.'",
      question: "What's your best next move?",
      options: [
        { id: "a", text: "Agree and describe the AI system you'd build.", feedback: "You're pitching a solution to a problem you haven't measured yet." },
        { id: "b", text: "Ask: 'What would the AI do that isn't happening now?'", feedback: "Right. Their answer describes the real requirement in their words." },
        { id: "c", text: "Explain that AI is overhyped.", feedback: "Even if you're right, you've made them wrong in their own meeting." },
      ],
      answer: "b",
      takeaway: "When a buyer names a solution, ask what it would do that isn't happening now.",
    },
    deliverable: {
      id: "discovery-guide",
      title: "Discovery Guide",
      purpose: "A reusable call plan: your goal, the questions that close your open questions, and what you'll listen for.",
      fields: [
        { id: "goal", label: "Goal of this conversation", help: "What do you need to know by the end to decide whether to propose?", rows: 2 },
        { id: "process", label: "Process questions", help: "Open questions about how the work really flows today.", rows: 4 },
        { id: "numbers", label: "Baseline and volume questions", help: "Questions that get you a count, a time, or a rate — and where the data lives.", rows: 3 },
        { id: "owner", label: "Owner and decision questions", help: "Who owns it, who decides, how they buy.", rows: 3 },
        { id: "money", label: "Cost questions", help: "How the problem costs them money, in their words.", rows: 3 },
        { id: "disqualify", label: "Disqualifying question", help: "The question that could tell you this isn't worth doing.", rows: 2 },
        { id: "openQs", label: "Open questions this call must close", help: "Copy in the open questions from your notebook you'll target.", rows: 3 },
      ],
      strongExample: `**Goal:** Confirm volume and baseline for {{workflowName}}, confirm {{workflowOwner}} owns it, and learn whether {{buyerFirst}} would pay to fix it.

**Process:** Walk me through what happens when a {{unit}} comes in late Friday? What happens next, and who touches it? What happens when it's urgent?

**Baseline/volume:** Roughly how many {{unit}}s a month? Can we pull last month's to check? How long until the first real response, typically?

**Owner/decision:** When one falls through the cracks, who hears about it first? How do you usually decide on spending like this?

**Money:** What's a typical one worth? What happens to it if nobody responds for two days?

**Disqualifier:** What would make this not worth fixing right now?

**Open questions to close:** {{firstUnknown}}`,
      commonFailure: {
        example: "1. Would you like to save time with AI? 2. Do you think automation could help? 3. Can I show you a demo of what I built?",
        why: "All closed or leading questions, and the third is a pitch. You'd leave with 'yes', 'maybe', and a polite no — and zero numbers.",
      },
    },
    rubric: [
      {
        id: "goal",
        label: "States what you need to learn",
        skill: "discovery",
        lookFor: "A decision-oriented goal for the call.",
        rules: [{ field: "goal", minWords: 10 }],
        strong: "Your goal is about deciding, not just chatting. That keeps the call focused.",
        missing: "State what you need to know by the end to decide whether to propose.",
        evidence: "If you can't name what would make you walk away, the goal isn't sharp enough yet.",
        challenge: "If the call ended in 10 minutes, what's the one thing you'd need to have learned?",
        revision: "Rewrite the goal as 'By the end I'll know ___, ___ and ___, so I can decide whether to propose a pilot.'",
      },
      {
        id: "open-questions",
        label: "Uses open questions about the real process",
        skill: "discovery",
        lookFor: "Walk me through / what happens / how do you…",
        rules: [{ field: "process", minWords: 15, anyOf: ["walk me through", "what happens", "how do", "how does", "tell me", "describe", "what do you do", "who "] }],
        strong: "Your process questions are open. They'll get stories, not one-word answers.",
        missing: "Rewrite process questions as open questions: 'Walk me through…', 'What happens when…'.",
        evidence: "The best process question is about a specific recent example, not 'usually'.",
        challenge: "Which of your questions could be answered with just 'yes'?",
        revision: "Add 'Walk me through the last {{unit}} that went wrong — what happened at each step?'",
      },
      {
        id: "baseline",
        label: "Asks for numbers and where the data lives",
        skill: "discovery",
        lookFor: "Volume, timing, rate, and a data source.",
        rules: [{ field: "numbers", minWords: 10, anyOf: ["how many", "how long", "how often", "count", "number", "export", "report", "data", "pull", "last month"] }],
        strong: "You're asking for numbers and where to find them. That's your baseline.",
        missing: "Ask for a count or timing, and where that data lives (export, report, inbox).",
        evidence: "A 30-day export beats any estimate you'll hear in the room.",
        challenge: "Will you leave with an estimate, or with access to real data?",
        revision: "Add 'Could we pull last month's {{unit}}s from {{tools}} to check that number?'",
      },
      {
        id: "owner-decision",
        label: "Finds the owner and how they decide",
        skill: "discovery",
        lookFor: "Ownership plus buying process.",
        rules: [{ field: "owner", minWords: 8, anyOf: ["who", "decide", "decision", "approve", "budget", "sign"] }],
        strong: "You'll know who owns it and how they buy. That avoids a 'let me check with my partner' surprise.",
        missing: "Ask who owns the workflow and how spending decisions get made.",
        evidence: "If the decider isn't on the call, that changes your next step.",
        challenge: "What happens if the person you're talking to isn't the one who signs?",
        revision: "Add 'Who else would need to be comfortable with this before you'd go ahead?'",
      },
      {
        id: "disqualify",
        label: "Includes a disqualifying question",
        skill: "discovery",
        lookFor: "Invites a reason not to proceed.",
        rules: [{ field: "disqualify", minWords: 6, anyOf: ["not worth", "wouldn't", "stop", "why not", "deal", "prevent", "risk", "against", "no"] }],
        strong: "You're inviting reasons not to proceed. Buyers trust people who can hear 'no'.",
        missing: "Add a question that could tell you this isn't worth doing.",
        evidence: "If their answer is 'nothing', probe: 'what's stopped you fixing it before now?'",
        challenge: "Are you secretly hoping they won't answer this question honestly?",
        revision: "Add 'What's stopped you from fixing this before now?'",
      },
    ],
    fieldAssignment:
      "Run a 20-minute discovery conversation with someone about one workflow (a real prospect, or a friend's business as practice). Use your guide. Afterwards, update your open questions: mark what you learned and add what surprised you.",
    transfer: {
      prompt: "Write the single most important open question you'd ask {{buyerName}} at {{name}} about {{workflowName}}.",
      preferCaseId: "cascade-supply",
    },
    showNotebook: ["openQuestions"],
  },
  {
    id: "w2s2",
    week: 2,
    order: 2,
    title: "Scope a narrow pilot and price it",
    minutes: 30,
    skills: ["scoping", "pricing"],
    objective: "Turn discovery into a small, bounded, testable pilot and set a price from value, effort, tool costs and support burden.",
    teach: {
      idea: "Small scope wins. Price from the value of the fix, then sanity-check it against your effort and what it costs to keep running.",
      body: [
        "A good pilot touches one workflow, has one success metric, takes 3–6 weeks, and ends with an acceptance test you both agreed on in advance. Everything else goes on a written 'later' list.",
        "Four inputs set the price. Value: what the fix is worth per month (from your cost sheet, conservative). Delivery effort: your hours × a rate you'd be happy with. Tool costs: monthly software the client will pay (put these on their card, not yours). Support burden: how often this will need attention after launch.",
        "A practical pilot price usually lands between 2× your delivery cost (your floor) and about 1–2 months of the value (a ceiling that's still an easy yes). If your floor is above their ceiling, the pilot isn't viable — shrink scope or walk away.",
        "Use a fixed fee for pilots. Hourly billing makes the client nervous about every question and punishes you for being fast with AI coding agents. Fixed fee + clear boundaries is safer for both sides.",
        "Keep assumptions visible. If your value estimate rests on a low-confidence guess, say so and price closer to the floor.",
      ],
      jargon: [
        { term: "Scope", plain: "Exactly what's included in the project — and, just as important, what isn't." },
        { term: "Fixed fee", plain: "One price for the defined scope, regardless of hours." },
        { term: "Floor / ceiling", plain: "The least you'd accept, and the most that's still an easy yes for them." },
      ],
      workedExample: {
        title: "Worked example: pricing the {{name}} pilot",
        body: [
          "Value: {{monthlyValue}}.",
          "Delivery effort: {{deliveryHours}}.",
          "Tool costs: {{toolCosts}}.",
          "Support burden: {{supportBurden}}.",
          "Pilot price: {{pilotPrice}}.",
          "Out of scope (later list): anything beyond {{workflowName}}.",
        ],
      },
    },
    scenarioSlot: "scope-price",
    defaultScenario: {
      situation: "{{buyerName}} likes the idea and asks you to 'also fix a few other things while you're in there.'",
      question: "How do you handle the scope?",
      options: [
        { id: "a", text: "Say yes — bigger project, bigger fee.", feedback: "Now there's no clear finish line or success metric, and the risk is all yours." },
        { id: "b", text: "Keep the pilot to {{workflowName}} and write the other items on a 'later' list in the proposal.", feedback: "Right. One workflow, one metric. A clean win earns the next project." },
        { id: "c", text: "Switch to whichever item is easiest to build.", feedback: "Easiest isn't where the cost is. You'd be proving the wrong thing." },
      ],
      answer: "b",
      takeaway: "One workflow, one metric. Everything else goes on a written 'later' list.",
    },
    deliverable: {
      id: "pilot-scope-price",
      title: "Pilot Scope & Price Worksheet",
      purpose: "Defines exactly what the pilot includes and excludes, and shows how you arrived at the price.",
      fields: [
        { id: "inScope", label: "In scope", help: "The one workflow and the specific pieces you'll deliver.", rows: 4 },
        { id: "outScope", label: "Out of scope (later list)", help: "What you're deliberately not doing in this pilot.", rows: 3 },
        { id: "value", label: "Value estimate", help: "Monthly value of the fix, conservative, with its confidence.", rows: 2 },
        { id: "effort", label: "Delivery effort", help: "Hours by phase and the rate you're using.", rows: 3 },
        { id: "tools", label: "Tool costs", help: "Monthly costs the client will pay, and who holds the accounts.", rows: 2 },
        { id: "support", label: "Support burden", help: "What will need attention after launch, and how often.", rows: 2 },
        { id: "price", label: "Pilot price and logic", help: "The fixed fee and why: floor, ceiling, where you landed.", rows: 3 },
        { id: "assumptions", label: "Assumptions the price depends on", help: "What, if wrong, would change the price or scope.", rows: 3 },
      ],
      strongExample: `**In scope:** {{workflowName}} only: intake rules, routing, honest acknowledgement, assignment, reminders, weekly summary.

**Out of scope (later):** other workflows, website changes, reporting beyond the weekly summary.

**Value:** {{monthlyValue}} (medium-low confidence).

**Effort:** {{deliveryHours}} at $125/hour → roughly $3,750 cost basis.

**Tool costs:** {{toolCosts}}. Accounts in the client's name.

**Support burden:** {{supportBurden}}

**Price:** {{pilotPrice}}. Floor ≈ 2× tool-assisted delivery cost; ceiling ≈ 1–2 months of value. Fixed fee, 50% to start, 50% on acceptance.

**Assumptions:** volume holds at {{volume}}; the client's systems allow the integration; the owner is available 1 hour/week.`,
      commonFailure: {
        example: "Scope: AI transformation of operations. Price: $15,000 or $150/hour, whichever they prefer. Out of scope: nothing, we're flexible.",
        why: "No boundaries, no logic behind the number, and 'whichever they prefer' tells the buyer you don't know what it's worth. 'Nothing out of scope' guarantees scope creep.",
      },
    },
    rubric: [
      {
        id: "narrow",
        label: "Scope is one workflow, with an explicit out-of-scope list",
        skill: "scoping",
        lookFor: "Clear in-scope and out-of-scope lists.",
        rules: [{ field: "inScope", minWords: 10 }, { field: "outScope", minWords: 5 }],
        strong: "Your scope has edges. That's what lets you finish on time and prove the result.",
        missing: "Define in-scope precisely and write an out-of-scope (later) list.",
        evidence: "If the owner keeps adding items, offer a phase 2 rather than growing the pilot.",
        challenge: "Could you finish everything in 'in scope' in 4 weeks with the owner's limited time?",
        revision: "Add three items to 'Out of scope' that the buyer is likely to ask for.",
      },
      {
        id: "value-based",
        label: "Uses a value estimate",
        skill: "pricing",
        lookFor: "Monthly value in dollars.",
        rules: [{ field: "value", needsMoney: true }],
        strong: "You anchored to value, not just your hours.",
        missing: "Add a monthly value estimate in dollars, from your cost sheet.",
        evidence: "If the value estimate is low confidence, price closer to your floor.",
        challenge: "Would {{buyerFirst}} agree with your value number, or call it inflated?",
        revision: "Write 'Value: about $___/month (confidence: ___)'.",
      },
      {
        id: "effort-tools",
        label: "Accounts for effort, tool costs and support",
        skill: "pricing",
        lookFor: "Hours, monthly tools, and post-launch burden.",
        rules: [{ field: "effort", needsNumber: true, minWords: 5 }, { field: "tools", minWords: 4 }, { field: "support", minWords: 5 }],
        strong: "You priced in the real costs, including what happens after launch.",
        missing: "Fill in delivery hours, monthly tool costs, and support burden.",
        evidence: "Support burden is where solo consultants lose money. Be honest about it.",
        challenge: "What happens to your margin if support takes twice as long as you guessed?",
        revision: "Add hours per phase (setup, build, test, train) and a monthly support estimate in hours.",
      },
      {
        id: "price-logic",
        label: "States a fixed price with clear logic",
        skill: "pricing",
        lookFor: "A $ figure plus why.",
        rules: [{ field: "price", needsMoney: true, minWords: 10 }],
        strong: "Your price has a reason the buyer can follow.",
        missing: "State a fixed fee in dollars and explain the floor, ceiling, and where you landed.",
        evidence: "If your floor is above their ceiling, shrink scope or walk away.",
        challenge: "If they say 'that's too much', what's the scope you'd cut rather than the price?",
        revision: "Add 'Floor $___ (2× delivery cost), ceiling $___ (1–2 months value), price $___ because ___.'",
      },
      {
        id: "visible-assumptions",
        label: "Keeps pricing assumptions visible",
        skill: "scoping",
        lookFor: "Assumptions that would change price or scope.",
        rules: [{ field: "assumptions", minWords: 10 }],
        strong: "Your assumptions are written down, so a change in facts can change the price fairly.",
        missing: "List the assumptions your price depends on.",
        evidence: "Each assumption should become a line in the proposal's boundaries section.",
        challenge: "Which assumption is most likely to be wrong once you see their systems?",
        revision: "Add 'If ___ turns out to be false, price/scope changes by ___.'",
      },
    ],
    fieldAssignment:
      "Price a real or hypothetical pilot three ways: hours × rate, value-based, and a fixed fee in between. Write a sentence on which you'd quote and why. Notice how AI coding agents change your hours — and why that argues for fixed fees.",
    transfer: {
      prompt: "Name one thing that must be out of scope for a first pilot at {{name}}, and give a rough pilot price with one-line logic.",
      preferCaseId: "northlight-post",
    },
    showNotebook: ["assumptions", "openQuestions"],
  },
  {
    id: "w2s3",
    week: 2,
    order: 3,
    title: "Write the proposal and ask for the sale",
    minutes: 30,
    skills: ["proposal", "objections", "closing"],
    objective: "Write a one-page pilot proposal a skeptical owner can say yes to, prepare for objections, and ask directly.",
    teach: {
      idea: "A pilot proposal is a promise you can keep, written so the buyer can hold you to it.",
      body: [
        "Seven things make a pilot proposal strong: the workflow owner (who you'll work with), the baseline (today's number), the success metric (one number that will move), the acceptance test (how you'll both agree it works), the price (fixed, with payment terms), the boundaries (what's out, what you need from them), and the handoff (what they'll own at the end).",
        "Keep it to one page. Use their words from discovery. If they said 'nobody called me back', that phrase belongs in the problem statement.",
        "Objections are requests for less risk. 'Too expensive' usually means 'I'm not sure it'll work'. Answer by lowering risk (a clear acceptance test, staged payment, smaller scope), not by discounting.",
        "Then ask. Summarize the problem and the result, state the price, name the next step with a date, and ask a direct question: 'Shall we start on the 6th?' Then stop talking.",
      ],
      jargon: [
        { term: "Acceptance test", plain: "A specific check you both agree on up front. If it passes, the pilot is done and paid." },
        { term: "Boundaries", plain: "What's not included, and what you need from the client to deliver." },
        { term: "Handoff", plain: "What the client owns and can run without you when the pilot ends." },
      ],
      workedExample: {
        title: "Worked example: the proposal core for {{name}}",
        body: [
          "Owner: {{workflowOwner}}.",
          "Baseline: {{baseline}}",
          "Success metric: {{successMetric}}",
          "Price: {{pilotPrice}}.",
          "Constraint written into boundaries: {{firstConstraint}}",
        ],
      },
    },
    scenarioSlot: "proposal",
    defaultScenario: {
      situation: "{{buyerName}} reads your proposal and asks: 'How will I know if this worked?'",
      question: "Which line answers best?",
      options: [
        { id: "a", text: "'You'll see improved efficiency and happier customers.'", feedback: "Unmeasurable. They can't hold you to it, so they won't trust it." },
        { id: "b", text: "'Baseline today: [number]. Success: [metric] reaches [threshold] for 3 straight weeks, measured from [system].'", feedback: "Right. Baseline, metric, threshold, timeframe and data source." },
        { id: "c", text: "'AI will handle it automatically from now on.'", feedback: "A claim, not a test — and it ignores the exceptions you'll need humans for." },
      ],
      answer: "b",
      takeaway: "Baseline + metric + threshold + timeframe + data source.",
    },
    deliverable: {
      id: "pilot-proposal",
      title: "Pilot Proposal",
      purpose: "A one-page proposal: owner, baseline, success metric, acceptance test, price, boundaries, handoff — plus objection responses and your ask.",
      fields: [
        { id: "problem", label: "The problem (in their words)", help: "Two or three sentences using phrases from discovery.", rows: 3 },
        { id: "owner", label: "Workflow owner", help: "Who you'll work with day to day.", rows: 1 },
        { id: "baseline", label: "Baseline", help: "Today's number and where it came from.", rows: 2 },
        { id: "metric", label: "Success metric", help: "The one number that should move, and the target.", rows: 2 },
        { id: "acceptance", label: "Acceptance test", help: "Exactly how you'll both agree it works.", rows: 3 },
        { id: "price", label: "Price and terms", help: "Fixed fee, payment schedule, what tool costs they pay directly.", rows: 2 },
        { id: "boundaries", label: "Boundaries", help: "What's out of scope, what you need from them, what happens if facts change.", rows: 4 },
        { id: "handoff", label: "Handoff", help: "What they'll own and be able to run at the end.", rows: 3 },
        { id: "objections", label: "Likely objections and my responses", help: "Two or three, answered by lowering risk, not discounting.", rows: 5 },
        { id: "ask", label: "The ask", help: "Your closing words: summary, price, next step with a date, direct question.", rows: 3 },
      ],
      strongExample: `**Problem:** {{costOfProblem}}

**Owner:** {{workflowOwner}}

**Baseline:** {{baseline}}

**Success metric:** {{successMetric}}

**Acceptance test:** We run 20 test records (including every exception type) through the workflow before go-live; all route correctly. Then for 3 consecutive weeks the success metric holds at target, measured from the client's own system.

**Price:** {{pilotPrice}}. 50% at kickoff, 50% when the acceptance test passes. Tool costs ({{toolCosts}}) billed to the client's accounts.

**Boundaries:** Only {{workflowName}}. Requires 1 hour/week from the owner and admin access to {{tools}}. Constraint honored: {{firstConstraint}}

**Handoff:** Written runbook, rules list owned by {{workflowOwner}}, 30-minute training, 2 weeks of email support.

**Objections:** "Too expensive" → one recovered result covers it, and payment is staged on the acceptance test. "Can we do it ourselves?" → you can do part of it; the exceptions and reminders are where it breaks.

**Ask:** "So: we fix {{workflowName}}, measured by the success metric, for {{pilotPrice}}. Shall we start Monday the 6th?"`,
      commonFailure: {
        example: "We'll implement cutting-edge AI to transform your business. Timeline: TBD. Price: $8,000. Results: guaranteed efficiency gains. Let me know what you think!",
        why: "No owner, baseline, metric, acceptance test, boundaries or handoff. 'Let me know what you think' is not an ask; it hands the decision to someone who has no reason to make it.",
      },
    },
    rubric: [
      {
        id: "owner",
        label: "Names the workflow owner",
        skill: "proposal",
        lookFor: "A named role/person.",
        rules: [{ field: "owner", minWords: 2 }],
        strong: "You named who you'll work with. Pilots fail without one.",
        missing: "Name the workflow owner.",
        evidence: "Confirm the owner has an hour a week; if not, the timeline is fiction.",
        challenge: "Does {{workflowOwner}} know they're in this proposal?",
        revision: "Add the owner's name and role, plus 'available ~1 hour/week'.",
      },
      {
        id: "baseline-metric",
        label: "Baseline and success metric with numbers",
        skill: "proposal",
        lookFor: "Today's number and a target number.",
        rules: [{ field: "baseline", needsNumber: true }, { field: "metric", needsNumber: true }],
        strong: "Baseline and target are numbers. You can prove success.",
        missing: "Put a number in both baseline and success metric.",
        evidence: "If the baseline is 'told', confirm it from their system before kickoff.",
        challenge: "Where exactly will the success number come from — their system or your dashboard?",
        revision: "Write 'Baseline: ___ (source: ___). Target: ___ for ___ consecutive weeks.'",
      },
      {
        id: "acceptance",
        label: "Has a concrete acceptance test",
        skill: "proposal",
        lookFor: "A specific test both sides can run.",
        rules: [{ field: "acceptance", minWords: 15, anyOf: ["test", "run", "pass", "check", "record", "week", "consecutive", "accept"] }],
        strong: "Your acceptance test is concrete. It protects you and the client.",
        missing: "Describe exactly how you'll both agree it works (records tested, threshold, time period).",
        evidence: "Include exception cases in the test set, not just happy paths.",
        challenge: "Could the client argue the pilot 'didn't work' even if your test passes?",
        revision: "Add 'We run __ test records including every exception type; all must route correctly before go-live.'",
      },
      {
        id: "price-terms",
        label: "Fixed price with payment terms",
        skill: "proposal",
        lookFor: "$ amount plus when it's paid.",
        rules: [{ field: "price", needsMoney: true, anyOf: ["%", "upfront", "up front", "kickoff", "deposit", "on accept", "completion", "half", "net"] }],
        strong: "Price and payment terms are clear.",
        missing: "Give a fixed fee and payment terms (e.g. 50% at kickoff, 50% on acceptance).",
        evidence: "Tying the second payment to the acceptance test is often what gets a cautious owner to yes.",
        challenge: "Who pays the monthly tool costs, and is that clear?",
        revision: "Add '50% at kickoff, 50% when the acceptance test passes. Tool costs billed directly to you.'",
      },
      {
        id: "boundaries-handoff",
        label: "Boundaries and handoff are explicit",
        skill: "scoping",
        lookFor: "Out of scope, client responsibilities, and what they own at the end.",
        rules: [{ field: "boundaries", minWords: 15 }, { field: "handoff", minWords: 10 }],
        strong: "You've written down the edges and the ending. That prevents most disputes.",
        missing: "Spell out boundaries (out of scope, what you need from them) and the handoff (what they own at the end).",
        evidence: "If a constraint from discovery isn't in the boundaries, add it.",
        challenge: "What happens if their volume doubles mid-pilot?",
        revision: "Add one client responsibility and one 'if facts change' clause to Boundaries.",
      },
      {
        id: "objections",
        label: "Answers objections by lowering risk",
        skill: "objections",
        lookFor: "Responses that reduce risk rather than discount.",
        rules: [{ field: "objections", minWords: 20, anyOf: ["pilot", "test", "stage", "risk", "acceptance", "smaller", "phase", "if it doesn", "covers", "pays for"] }],
        strong: "Your objection responses lower risk instead of cutting price.",
        missing: "Answer each likely objection by reducing risk (acceptance test, staged payment, smaller scope).",
        evidence: "The real objection often isn't the first one they say. Ask 'what else?'",
        challenge: "Which of your responses is actually a discount in disguise?",
        revision: "Rewrite your price objection response to point at the acceptance test and staged payment.",
      },
      {
        id: "ask",
        label: "Asks directly with a next step",
        skill: "closing",
        lookFor: "Summary + price + dated next step + direct question.",
        rules: [{ field: "ask", minWords: 12, anyOf: ["\\?", "shall we", "can we", "would you like", "ready to", "start", "kick"] }],
        strong: "You ask directly and name a next step. Most consultants never actually ask.",
        missing: "End with a direct question and a dated next step.",
        evidence: "A 'maybe' usually means a hidden objection. Ask what's holding them back.",
        challenge: "After you ask, will you stop talking?",
        revision: "End with: 'So that's {{pilotPrice}} to fix {{workflowName}}. Shall we start on [date]?'",
      },
    ],
    fieldAssignment:
      "Practice the ask out loud three times (try Buyer role-play in 'Ask for the sale' mode). Then send nothing — but put a real date on your calendar by which you'll make a real ask to a real prospect.",
    transfer: {
      prompt: "Write the acceptance test for a pilot at {{name}} in two sentences.",
      preferCaseId: "ridgeline-home",
    },
    showNotebook: ["assumptions", "openQuestions"],
  },
];
