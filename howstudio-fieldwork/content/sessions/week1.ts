import type { Session } from "@/lib/types";

// WEEK 1: Find the opportunity.
// Text supports {{tokens}} from the selected case (see lib/tokens.ts).

export const week1: Session[] = [
  {
    id: "w1s1",
    week: 1,
    order: 1,
    title: "Spot a workflow problem you can actually see",
    minutes: 25,
    skills: ["opportunity"],
    objective:
      "Turn a vague 'they could use AI' hunch into one specific, observable workflow problem with a named owner.",
    teach: {
      idea: "You don't sell AI. You sell a fix to a workflow problem someone can point at.",
      body: [
        "Most small businesses don't have an 'AI problem'. They have a handful of recurring workflow problems that leak time or money every week. The five that show up in almost every industry are: incomplete intake (requests arrive missing details), missed follow-ups (nobody owns the next touch), slow handoffs (work stalls between people), repetitive questions (staff answer the same thing again and again), and manual reporting (someone copies numbers between systems).",
        "An opportunity is not 'their marketing could be better'. It's a sentence like: 'Quote requests that arrive after 3pm sit until the next afternoon, and the office manager owns that inbox.' You can see it in an inbox, a spreadsheet, a job board, or a shared drive. Someone can count it.",
        "You already do this when you build demos: you pick one flow and make it work end to end. Consulting is the same move, except you find the flow inside someone else's business and prove it costs them something before you build anything.",
        "Three tests for a real workflow problem: (1) Observable — you can see the symptom in a system, not just hear a complaint. (2) Owned — one role is responsible for it, even if they don't think of it that way. (3) Repeating — it happens weekly, not once a year.",
      ],
      jargon: [
        { term: "Workflow", plain: "The steps a piece of work goes through, from the moment it arrives to the moment it's done." },
        { term: "Workflow owner", plain: "The person who gets blamed when it goes wrong. Not always the boss." },
        { term: "Observable", plain: "You can point at it on a screen or count it, not just hear about it." },
      ],
      workedExample: {
        title: "Worked example: from hunch to observable problem at {{name}}",
        body: [
          "Hunch: '{{name}} should use AI for customer service.' Too vague. Nobody can buy that.",
          "Look for the pattern: at {{name}}, the work that flows is the {{unit}}. What we've seen: {{firstObserved}}",
          "Name the owner: {{workflowOwner}} is responsible for {{workflowName}}, whether or not it's in their job description.",
          "Write it as one sentence: 'At {{name}}, {{workflowName}} breaks down because {{firstObserved}} {{workflowOwner}} owns it.'",
          "Note what you still need: {{firstUnknown}}",
        ],
      },
    },
    scenarioSlot: "spot-problem",
    defaultScenario: {
      situation:
        "You've had a coffee with {{buyerName}} ({{buyerRole}}) at {{name}}. They mentioned three frustrations in passing.",
      question: "Which one is the best starting point for an opportunity?",
      options: [
        { id: "a", text: "\"Honestly, we should probably be using AI more. Everyone else is.\"", feedback: "That's a mood, not a problem. There's nothing to observe, nobody owns it, and no way to measure it." },
        { id: "b", text: "\"Every week someone has to chase details on {{unit}}s that came in half-finished.\"", feedback: "Right. It repeats weekly, you can see it in the inbox or system, and someone does the chasing — that's your owner." },
        { id: "c", text: "\"Our website looks dated.\"", feedback: "Maybe true, but it isn't a workflow. It's hard to tie to cost and it's not your implementation lane." },
      ],
      answer: "b",
      takeaway: "Pick the frustration that repeats, shows up in a system, and has someone doing the cleanup.",
    },
    deliverable: {
      id: "opportunity-snapshot",
      title: "Opportunity Snapshot",
      purpose: "A one-page note that names one workflow problem clearly enough that the business owner would nod and say 'yes, that's us.'",
      fields: [
        { id: "business", label: "Business and who they serve", help: "One or two sentences. What they sell and to whom.", rows: 2 },
        { id: "workflow", label: "The workflow", help: "Name the flow: what arrives, what has to happen, what 'done' looks like.", rows: 3 },
        { id: "symptom", label: "Observable symptom", help: "What you can see or count. Include a number or a concrete example if you have one.", rows: 3 },
        { id: "owner", label: "Who owns it", help: "The role (and person, if known) who's responsible when it goes wrong.", rows: 1 },
        { id: "pattern", label: "Recurring pattern", help: "Which of the five patterns is this? Incomplete intake, missed follow-up, slow handoff, repetitive questions, manual reporting.", rows: 1 },
        { id: "evidenceSeen", label: "Evidence I've seen", help: "What you actually observed, versus what you were told.", rows: 3 },
        { id: "evidenceNeeded", label: "Evidence I still need", help: "What would you need to see before calling this a real opportunity?", rows: 3 },
      ],
      strongExample: `**Business:** {{name}} — {{industry}}. Customers: {{customers}}

**Workflow:** {{workflowName}}. {{workflowToday}}

**Observable symptom:** {{firstObserved}} Volume: {{volume}}.

**Owner:** {{workflowOwner}}

**Pattern:** {{pattern}}

**Evidence seen:** Looked at a sample of recent {{unit}}s with {{buyerFirst}}. {{firstObserved}}

**Evidence needed:** {{firstUnknown}} Also need a rough count for the last 30 days, not a guess.`,
      commonFailure: {
        example: "Business: local company. Workflow: customer service. Symptom: they could be more efficient with AI. Owner: the owner. Evidence needed: none, it's obvious.",
        why: "No specific flow, nothing you can count, 'the owner' is a default not a finding, and 'it's obvious' means you haven't looked. A buyer can't say yes to this because they can't recognize themselves in it.",
      },
    },
    rubric: [
      {
        id: "specific-workflow",
        label: "Names one specific workflow",
        skill: "opportunity",
        lookFor: "A named flow with a start and an end, not a department or a technology.",
        rules: [{ field: "workflow", minWords: 12 }],
        strong: "You named a specific flow with enough detail that someone else could find it in the business.",
        missing: "The workflow is too thin. Say what arrives, what has to happen to it, and what done looks like.",
        evidence: "Watching one {{unit}} move through the business start to finish would confirm or kill this framing.",
        challenge: "If you handed this to a stranger, could they find this exact workflow inside {{name}} tomorrow?",
        revision: "Rewrite 'The workflow' as: 'A {{unit}} arrives via ___, then ___ happens, and it's done when ___.'",
      },
      {
        id: "observable",
        label: "Symptom is observable, with a number or concrete example",
        skill: "opportunity",
        lookFor: "Something you could count or point at in a system.",
        rules: [{ field: "symptom", minWords: 10, needsNumber: true }],
        strong: "Your symptom has a number or concrete instance in it. That makes it testable.",
        missing: "Add a number or a concrete example (a count, a time, a date, a specific case). Without one it's an opinion.",
        evidence: "A 30-day count from their system would replace your estimate with a fact.",
        challenge: "Where did that number come from: something you saw, or something you were told?",
        revision: "Add one line to 'Observable symptom' with a count or timing, e.g. 'X of the last Y {{unit}}s ...'.",
      },
      {
        id: "owner",
        label: "Names a workflow owner",
        skill: "opportunity",
        lookFor: "A role, ideally a person, responsible for the outcome.",
        rules: [{ field: "owner", minWords: 2 }],
        strong: "You named who owns it. That's who you'll actually sell to and work with.",
        missing: "Name the role that owns this workflow. 'The business' or 'everyone' means nobody.",
        evidence: "Asking 'who gets the call when this goes wrong?' usually reveals the real owner.",
        challenge: "Is the person you named the one who feels the pain, or just the one with the budget?",
        revision: "Change 'Who owns it' to a specific role at {{name}} (likely {{workflowOwner}}) and note whether they hold budget.",
      },
      {
        id: "pattern",
        label: "Identifies the recurring pattern",
        skill: "opportunity",
        lookFor: "One of the five recurring problem patterns.",
        rules: [{ field: "pattern", anyOf: ["intake", "follow", "handoff", "hand-off", "repetitive", "question", "report"] }],
        strong: "You tied this to a recurring pattern, so your playbook from other industries applies.",
        missing: "Pick one of the five patterns. It tells you which playbook and examples to reuse.",
        evidence: "If the symptom fits two patterns, the one with the bigger cost wins.",
        challenge: "Could this be a different pattern in disguise, like a handoff problem that looks like a follow-up problem?",
        revision: "State the pattern in one phrase: incomplete intake, missed follow-up, slow handoff, repetitive questions, or manual reporting.",
      },
      {
        id: "evidence-gap",
        label: "Separates what you've seen from what you still need",
        skill: "opportunity",
        lookFor: "Honest list of evidence still needed.",
        rules: [{ field: "evidenceSeen", minWords: 6 }, { field: "evidenceNeeded", minWords: 8 }],
        strong: "You kept facts and gaps separate. That's what keeps you honest in discovery.",
        missing: "Separate what you actually saw from what you still need to see. Both lists need real content.",
        evidence: "Each item in 'evidence needed' becomes a discovery question in Week 2.",
        challenge: "Which item in 'evidence seen' is really something you were told rather than saw?",
        revision: "Move anything you heard but didn't see from 'Evidence I've seen' into 'Evidence I still need'.",
      },
    ],
    fieldAssignment:
      "Pick one real business you know (a past client, a friend's company, a vendor you use). Ask one person there: 'What's something that has to be chased or redone every week?' Write down their exact words. Don't pitch anything.",
    transfer: {
      prompt: "Apply the same three tests (observable, owned, repeating) to {{name}}. In two sentences: what's the workflow problem and who owns it?",
      preferCaseId: "northlight-post",
    },
    showNotebook: ["openQuestions"],
  },
  {
    id: "w1s2",
    week: 1,
    order: 2,
    title: "Put a believable cost on the problem",
    minutes: 25,
    skills: ["cost-of-problem"],
    objective: "Estimate what the problem costs per month with your math and assumptions in plain view.",
    teach: {
      idea: "A problem without a cost is a complaint. Show the math, label the guesses, and keep the number conservative.",
      body: [
        "Owners buy when the cost of the problem is clearly bigger than the cost of the fix. Your job is to make that cost visible and believable, not big.",
        "There are three common ways a workflow problem costs money: staff time (hours × loaded hourly cost), lost revenue (missed deals × close rate × average job value), and risk or rework (errors, refunds, re-shoots, wrong shipments). Use one or two. Don't stack all three into a scary number nobody believes.",
        "Always show the formula: volume × rate × value. Label each input as 'seen' (you saw it in a system), 'told' (someone said it), or 'guess' (your assumption). The labels matter more than the precision — they tell you what to confirm in discovery.",
        "Be conservative. If you're unsure whether the leak is 20% or 40%, use 20% and say so. A buyer who catches you inflating once won't trust the rest.",
      ],
      jargon: [
        { term: "Loaded hourly cost", plain: "Wage plus taxes, benefits and overhead. A rough rule: 1.3× the hourly wage." },
        { term: "Close rate", plain: "Out of every 10 quotes or proposals, how many become paying jobs." },
        { term: "Baseline", plain: "How things perform today, before you change anything. You'll measure against this." },
      ],
      workedExample: {
        title: "Worked example: the cost at {{name}}",
        body: [
          "Volume: {{volume}}.",
          "Today's performance (baseline): {{baseline}}",
          "Cost estimate: {{costOfProblem}}",
          "Notice what's a guess and what was seen. Every guess becomes a discovery question.",
        ],
      },
    },
    scenarioSlot: "size-cost",
    defaultScenario: {
      situation: "You're estimating what {{workflowName}} costs {{name}}. You have a volume figure but you don't know the close rate or how much time each {{unit}} takes.",
      question: "What's the best way to present the cost?",
      options: [
        { id: "a", text: "Use industry averages to produce one precise number, like $14,270 per month.", feedback: "Precision you don't have makes you look like you're selling. Buyers discount it, then discount you." },
        { id: "b", text: "Show a conservative range with the formula and label each input as seen, told, or guess.", feedback: "Right. A visible formula invites the buyer to correct your inputs, and that conversation is discovery." },
        { id: "c", text: "Skip the cost. Talk about how modern and efficient they'll be.", feedback: "Without a cost, there's no way to justify a price and no way to prove success later." },
      ],
      answer: "b",
      takeaway: "Show the formula and label your guesses. Let the buyer correct you.",
    },
    deliverable: {
      id: "problem-cost-sheet",
      title: "Problem Cost Sheet",
      purpose: "Shows what the problem costs per month, how you calculated it, and which inputs you still need to confirm.",
      fields: [
        { id: "owner", label: "Workflow owner", help: "Who owns it and who pays for it (may differ).", rows: 1 },
        { id: "volume", label: "Volume", help: "How many per week or month. Label seen / told / guess.", rows: 2 },
        { id: "mechanism", label: "How it costs money", help: "Staff time, lost revenue, rework or risk. Pick one or two.", rows: 3 },
        { id: "formula", label: "The math", help: "Write the formula with numbers, e.g. 120 × 15% × $900.", rows: 4 },
        { id: "monthlyCost", label: "Monthly cost (conservative)", help: "A dollar figure or range.", rows: 1 },
        { id: "assumptions", label: "Assumptions and confidence", help: "List each guess and how confident you are (low/medium/high).", rows: 4 },
        { id: "confirm", label: "What I'll confirm in discovery", help: "The inputs that would change the number most.", rows: 3 },
      ],
      strongExample: `**Owner:** {{workflowOwner}} (owns the work). Budget sits with {{buyerName}}, {{buyerRole}}.

**Volume:** {{volume}} (told; confirm with a 30-day export).

**How it costs money:** Lost revenue and staff time.

**The math:** {{costOfProblem}}

**Monthly cost (conservative):** about {{monthlyValue}}

**Assumptions:** Close rate (guess, low confidence). Average job value (told, medium). Hours per {{unit}} (guess, low).

**Confirm in discovery:** last 30 days of {{unit}}s with timestamps; how many converted; who touched each one.`,
      commonFailure: {
        example: "They're losing a lot of money, probably $50k a month, because AI could save 80% of their time.",
        why: "No formula, no volume, no labels, and an AI-savings claim posing as a cost. The buyer can't check any of it, so they won't believe any of it.",
      },
    },
    rubric: [
      {
        id: "owner-payer",
        label: "Names the owner (and who pays, if different)",
        skill: "cost-of-problem",
        lookFor: "Role responsible plus budget holder.",
        rules: [{ field: "owner", minWords: 2 }],
        strong: "You know whose problem it is. That's who has to agree the number is real.",
        missing: "Name the workflow owner and the budget holder.",
        evidence: "If the owner and payer disagree about the cost, you have a selling problem before a building problem.",
        challenge: "Would {{workflowOwner}} agree with your cost number, or would they argue it down?",
        revision: "Add 'Budget holder: ___' next to the owner, even if it's the same person.",
      },
      {
        id: "visible-math",
        label: "Shows the math with numbers",
        skill: "cost-of-problem",
        lookFor: "A formula like volume × rate × value with real numbers.",
        rules: [{ field: "formula", minWords: 6, needsNumber: true, anyOf: ["[x×*]", "times", "per", "/"] }],
        strong: "Your math is visible. A buyer can check it and correct it, which builds trust.",
        missing: "Write the formula with numbers (volume × rate × value). A total without the math won't be believed.",
        evidence: "A real conversion count would replace your rate assumption.",
        challenge: "Which input in your formula, if it were half as big, would make this not worth fixing?",
        revision: "Rewrite 'The math' as one line: [volume] × [leak rate] × [value per {{unit}}] = $___/month.",
      },
      {
        id: "monthly-dollars",
        label: "Gives a conservative monthly dollar figure",
        skill: "cost-of-problem",
        lookFor: "A $ amount or range per month.",
        rules: [{ field: "monthlyCost", needsMoney: true }],
        strong: "You landed on a dollar figure. That's what pricing and success will be measured against.",
        missing: "Give a monthly dollar figure or range (use $).",
        evidence: "The buyer's own estimate, if very different, tells you which input is wrong.",
        challenge: "If you cut your number in half, does the opportunity still make sense?",
        revision: "State 'About $___ to $___ per month, using the conservative end.'",
      },
      {
        id: "labelled-assumptions",
        label: "Labels assumptions with confidence",
        skill: "cost-of-problem",
        lookFor: "Each guess called out, with low/medium/high confidence.",
        rules: [{ field: "assumptions", minWords: 8, anyOf: ["low", "medium", "high", "guess", "told", "seen", "confiden"] }],
        strong: "You labelled your guesses. That keeps your pricing honest later.",
        missing: "List each assumption and how confident you are (low/medium/high, or seen/told/guess).",
        evidence: "Every low-confidence assumption is a discovery question.",
        challenge: "Which of these 'assumptions' did you treat as a fact in your math?",
        revision: "For each input in your formula, add '(seen/told/guess, low/medium/high)'.",
      },
      {
        id: "confirm-plan",
        label: "Lists what to confirm next",
        skill: "cost-of-problem",
        lookFor: "Specific data or questions that would change the number.",
        rules: [{ field: "confirm", minWords: 8 }],
        strong: "You know what would change your number. That's your discovery agenda.",
        missing: "List the specific data or questions that would most change the number.",
        evidence: "A 30-day export is usually the single most valuable thing to ask for.",
        challenge: "Is there one record or report that would settle most of these at once?",
        revision: "Add 'Ask for: a 30-day export of {{unit}}s with timestamps and outcomes.'",
      },
    ],
    fieldAssignment:
      "For the business you talked to yesterday, write the cost formula on paper with blanks for the numbers you don't know. Ask one person for one of those numbers, and label it 'told'.",
    transfer: {
      prompt: "Size the problem at {{name}} in one line of math, then name the input you're least sure about.",
      preferCaseId: "cascade-supply",
    },
    showNotebook: ["openQuestions", "assumptions"],
  },
  {
    id: "w1s3",
    week: 1,
    order: 3,
    title: "Qualify it, or walk away",
    minutes: 30,
    skills: ["opportunity", "ai-judgment"],
    objective: "Decide whether this is a paid pilot, a simpler fix you hand them, or not worth pursuing — then draft first outreach.",
    teach: {
      idea: "The best consultants say 'you don't need me for this' early and often. It's how you earn the deals that do need you.",
      body: [
        "Before you sell anything, run three checks. Size: is the monthly cost clearly bigger than what you'd charge? (A rough rule: the problem should cost at least 3× your pilot price over six months.) Fit: does the fix need real implementation, or would a setting, a form, or a template in a tool they already own do it? Readiness: is there an owner with time and authority to work with you for a few weeks?",
        "If the fix is a built-in feature they're not using, tell them. Spend 20 minutes showing them. That builds more trust than any proposal, and they'll call you when there's real work.",
        "If the cost is small or nobody owns it, walk away politely. A pilot that can't show a result hurts your reputation more than no pilot.",
        "When it does qualify, your first outreach should name the specific problem you observed and ask for a short conversation — not pitch a solution. In this app, outreach is always a draft. You decide whether and when to send it.",
      ],
      jargon: [
        { term: "Qualify", plain: "Decide whether a prospect is worth more of your time." },
        { term: "Pilot", plain: "A small, paid, time-boxed first project that proves value before anything bigger." },
      ],
      workedExample: {
        title: "Worked example: qualifying {{name}}",
        body: [
          "Size: {{costOfProblem}} Compare to a pilot around {{pilotPrice}}.",
          "Fit: the simplest fix would be: {{simplerFix}}",
          "Where AI might earn its place: {{aiFit}}",
          "Readiness: {{workflowOwner}} owns it. Constraint to respect: {{firstConstraint}}",
        ],
      },
    },
    scenarioSlot: "qualify",
    defaultScenario: {
      situation: "Discovery at {{name}} so far: the problem is real, but the tool they already use has a built-in setting that would fix most of it. Nobody has turned it on.",
      question: "What do you recommend?",
      options: [
        { id: "a", text: "Propose a custom AI workflow anyway. It'll be more impressive.", feedback: "If they find out later the setting existed, you've lost them. Impressive isn't the goal; fixed is." },
        { id: "b", text: "Show them the setting for free, note what it won't cover, and stay in touch.", feedback: "Right. You trade a small fee for trust and a reason to call you when the bigger problem shows up." },
        { id: "c", text: "Say nothing and walk away.", feedback: "You'd be leaving them with a fixable problem and leaving yourself with no relationship." },
      ],
      answer: "b",
      takeaway: "If a setting or a form fixes it, say so. Sell only what needs building.",
    },
    deliverable: {
      id: "qualification-memo",
      title: "Qualification Memo + Outreach Draft",
      purpose: "Your go / simpler-fix / walk-away decision with the evidence behind it, plus a first outreach draft (never auto-sent).",
      fields: [
        { id: "decision", label: "Decision", help: "Pilot, simpler fix, or walk away. One word plus one sentence why.", rows: 2 },
        { id: "evidenceFor", label: "Evidence for", help: "What makes this worth pursuing.", rows: 3 },
        { id: "evidenceAgainst", label: "Evidence against", help: "What could make it not worth it. Be honest.", rows: 3 },
        { id: "simpler", label: "The simplest fix that might work", help: "A setting, form, template, or rule. Why is or isn't it enough?", rows: 3 },
        { id: "missing", label: "What would change my decision", help: "The evidence that would flip your call.", rows: 3 },
        { id: "outreach", label: "Outreach draft (not sent)", help: "Short message: the specific thing you observed, and a request for 20 minutes. No pitch.", rows: 6 },
      ],
      strongExample: `**Decision:** Pilot — the cost looks well above the fix and there's a clear owner.

**Evidence for:** {{costOfProblem}} {{workflowOwner}} owns it and is frustrated.

**Evidence against:** {{firstConstraint}} Volume is still "told", not seen.

**Simplest fix:** {{simplerFix}}

**What would change it:** {{firstUnknown}} If volume is under half of what we were told, recommend the simpler fix only.

**Outreach draft:**
> Hi {{buyerFirst}} — when we spoke you mentioned {{firstObserved}} I put rough numbers on what that might cost and I'd like to check them with you. Could we take 20 minutes next week? No pitch; if it's not worth fixing I'll tell you.`,
      commonFailure: {
        example: "Decision: Go. Evidence for: AI is the future. Evidence against: none. Outreach: Hi! I build AI automations that can transform your business. Want a demo?",
        why: "No evidence against means you didn't look. The outreach is a generic pitch about you, not about the specific problem you saw. It reads like spam.",
      },
    },
    rubric: [
      {
        id: "clear-decision",
        label: "Makes a clear decision",
        skill: "opportunity",
        lookFor: "Pilot, simpler fix, or walk away — with a reason.",
        rules: [{ field: "decision", anyOf: ["pilot", "simpl", "walk", "no-go", "not worth", "pass", "decline", "go\\b"], minWords: 4 }],
        strong: "You made a call and gave a reason. Fence-sitting wastes everyone's time.",
        missing: "Pick one: pilot, simpler fix, or walk away — and say why in one sentence.",
        evidence: "A real volume count is usually what decides between pilot and simpler fix.",
        challenge: "If {{buyerFirst}} asked 'why should I pay you instead of fixing it myself?', what's your answer?",
        revision: "Start 'Decision' with one of: Pilot / Simpler fix / Walk away, then 'because ___'.",
      },
      {
        id: "two-sided",
        label: "Weighs evidence on both sides",
        skill: "opportunity",
        lookFor: "Real evidence against, not 'none'.",
        rules: [{ field: "evidenceFor", minWords: 6 }, { field: "evidenceAgainst", minWords: 6 }],
        strong: "You listed real evidence against. That's what makes your 'go' believable.",
        missing: "Fill in real evidence against. If you can't think of any, you haven't looked hard enough.",
        evidence: "The strongest evidence against is usually a constraint: {{firstConstraint}}",
        challenge: "What's the single fact that, if true, would make you walk away?",
        revision: "Add at least two items under 'Evidence against', including one constraint from the case brief.",
      },
      {
        id: "simpler-considered",
        label: "Seriously considers a simpler fix",
        skill: "ai-judgment",
        lookFor: "A named setting, form, template or rule, and why it is or isn't enough.",
        rules: [{ field: "simpler", minWords: 10, anyOf: ["form", "setting", "template", "rule", "checklist", "built-in", "feature", "spreadsheet", "required field", "auto", "reminder", "faq"] }],
        strong: "You considered the boring fix. Sometimes it's the right one, and saying so earns trust.",
        missing: "Name a specific simpler fix (a form, a setting, a template, a rule) and say whether it's enough.",
        evidence: "Checking which features their current tools already have takes 15 minutes and often settles this.",
        challenge: "Have you checked whether {{tools}} can already do this?",
        revision: "In 'Simplest fix', name one feature in {{tools}} or one form/rule, and finish with 'This is/isn't enough because ___'.",
      },
      {
        id: "flip-evidence",
        label: "States what would change the decision",
        skill: "opportunity",
        lookFor: "Specific evidence that would flip the call.",
        rules: [{ field: "missing", minWords: 8 }],
        strong: "You know what would change your mind. That's real judgment.",
        missing: "Say what specific evidence would flip your decision.",
        evidence: "Write it as 'If ___ turns out to be under ___, I'll recommend ___ instead.'",
        challenge: "Is your decision falsifiable, or would you recommend a pilot no matter what you learned?",
        revision: "Add one 'If ___, then I'll recommend ___ instead' sentence.",
      },
      {
        id: "outreach-specific",
        label: "Outreach is specific, short, and asks for a conversation",
        skill: "discovery",
        lookFor: "Mentions the observed problem, asks for a short call, no hype.",
        rules: [
          { field: "outreach", minWords: 25 },
          { field: "outreach", anyOf: ["minutes", "call", "chat", "coffee", "meet", "conversation", "talk"] },
        ],
        strong: "Your outreach is about their problem and asks for something small. That gets replies.",
        missing: "Make the outreach mention the specific thing you observed, and ask for a short conversation (e.g. 20 minutes).",
        evidence: "If it would make sense sent to any business, it's too generic.",
        challenge: "Could you send this exact message to any other business? If yes, it's not specific enough.",
        revision: "Rewrite the first line of the outreach to reference {{firstObserved}} and end with a request for 20 minutes.",
      },
    ],
    fieldAssignment:
      "Write (don't send) an outreach draft to one real business about one specific thing you've observed. Read it aloud. Cut every sentence about yourself. Keep it in this app until you decide to send it from your own email.",
    transfer: {
      prompt: "Qualify {{name}}: pilot, simpler fix, or walk away? One sentence with your reason.",
      preferCaseId: "bayview-pt",
    },
    showNotebook: ["openQuestions", "assumptions"],
  },
];
