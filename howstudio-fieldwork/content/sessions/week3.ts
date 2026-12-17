import type { Session } from "@/lib/types";

// WEEK 3: Build and test.

export const week3: Session[] = [
  {
    id: "w3s1",
    week: 3,
    order: 1,
    title: "Design the workflow: rules first, AI where it earns its place",
    minutes: 30,
    skills: ["workflow-design", "ai-judgment"],
    objective: "Map the pilot workflow step by step and label each step as form, rule, AI or human — with a reason for every AI step.",
    teach: {
      idea: "Structure the input you control. Use AI only on the messy input you don't control, where a wrong answer is cheap to catch.",
      body: [
        "You already build automations. The consulting skill is deciding where AI belongs. Use this order: (1) Can a form field or dropdown capture it at the source? (2) Can a rule handle it (if zip code not in list → referral)? (3) Does it need judgment on messy, varied input (free-text emails, PDFs, voicemails)? Only (3) is an AI step.",
        "Every AI step needs three answers: what input it reads, what output it produces (a category, a draft, extracted fields), and what happens when it's wrong. If a wrong answer is expensive and hard to catch, put a rule or a human in front of it.",
        "Prefer AI that drafts or classifies for a human to approve, over AI that acts directly on customers. Drafts are cheap to fix. Sent messages aren't.",
        "Write the design so someone else could build it: trigger, steps, data in and out of each step, the tool doing it, and who owns it. If you can't write it down, you can't hand it off.",
      ],
      jargon: [
        { term: "Trigger", plain: "The event that starts the workflow, like a form submission or a new email." },
        { term: "Rule", plain: "A fixed if-this-then-that instruction. Predictable and cheap." },
        { term: "Classification", plain: "AI sorting an input into one of a few categories you defined." },
      ],
      workedExample: {
        title: "Worked example: where AI fits at {{name}}",
        body: [
          "Trigger: a new {{unit}} arrives.",
          "Form/rules first: {{simplerFix}}",
          "AI where it earns its place: {{aiFit}}",
          "Human: {{workflowOwner}} reviews anything the rules or AI flag as uncertain.",
        ],
      },
    },
    scenarioSlot: "workflow-design",
    defaultScenario: {
      situation: "You're designing intake for {{name}}. Some {{unit}}s arrive through a form you control; others arrive as free-text emails.",
      question: "Where should AI go?",
      options: [
        { id: "a", text: "AI on every step, so the system is 'smart'.", feedback: "Rules are cheaper, faster and predictable. AI everywhere adds cost and failure modes." },
        { id: "b", text: "Required form fields and rules for what you control; AI only to classify or extract from the free-text emails.", feedback: "Right. Structure what you can, and use AI on the messy input you can't." },
        { id: "c", text: "No automation at all; just hire someone.", feedback: "Maybe, but you haven't tested whether the cheap fixes solve most of it." },
      ],
      answer: "b",
      takeaway: "Fix the form first. Use AI on the input you can't structure.",
    },
    deliverable: {
      id: "workflow-design",
      title: "Workflow Design",
      purpose: "A step-by-step design someone else could build, with each step labelled form / rule / AI / human and a reason for every AI step.",
      fields: [
        { id: "trigger", label: "Trigger", help: "What starts the workflow.", rows: 1 },
        { id: "steps", label: "Steps (label each: FORM, RULE, AI, HUMAN)", help: "One step per line. Include the tool and the data passed along.", rows: 8 },
        { id: "aiWhy", label: "Why AI earns its place (or why it doesn't)", help: "For each AI step: input, output, and why a rule or form isn't enough.", rows: 4 },
        { id: "wrong", label: "When the AI is wrong", help: "How a wrong output gets caught, and what it costs.", rows: 3 },
        { id: "tools", label: "Tools and accounts", help: "What each step runs on; whose account.", rows: 2 },
        { id: "owner", label: "Who owns the running workflow", help: "Who changes rules and handles flags after handoff.", rows: 1 },
      ],
      strongExample: `**Trigger:** New {{unit}} arrives (form submission or email).

**Steps:**
1. FORM — required fields capture the basics at the source.
2. RULE — urgent keywords or categories route straight to a human; out-of-scope requests get a polite templated reply.
3. AI — classify free-text {{unit}}s that didn't come through the form into a fixed set of categories; extract key fields.
4. RULE — create the record in {{tools}}, assign by rotation, set a due-by time.
5. RULE — honest acknowledgement to the customer.
6. HUMAN — {{workflowOwner}} reviews anything AI marked low-confidence.
7. RULE — reminder if not handled by the due time; weekly summary.

**Why AI:** {{aiFit}}

**When AI is wrong:** Low-confidence results go to the human review queue. Urgent keywords are checked by a rule *before* AI, so a misclassification can't bury an urgent request.

**Owner:** {{workflowOwner}} owns the rules list.`,
      commonFailure: {
        example: "Step 1: AI reads everything. Step 2: AI decides what to do. Step 3: AI replies to customer. Step 4: Done.",
        why: "No forms, no rules, no human, no failure handling. If the AI misreads one urgent request, it's buried, and nobody can explain why.",
      },
    },
    rubric: [
      {
        id: "trigger-steps",
        label: "Trigger and steps are buildable",
        skill: "workflow-design",
        lookFor: "A trigger and 4+ concrete steps.",
        rules: [{ field: "trigger", minWords: 3 }, { field: "steps", minWords: 40 }],
        strong: "Someone else could build from your steps.",
        missing: "Write a clear trigger and at least four concrete steps with tools and data.",
        evidence: "Walk one real record through your steps on paper. Where do you get stuck?",
        challenge: "Could a contractor build this from your design without calling you?",
        revision: "For each step, add the tool and the data passed to the next step.",
      },
      {
        id: "labelled",
        label: "Each step labelled form / rule / AI / human",
        skill: "ai-judgment",
        lookFor: "Labels on steps, including at least one rule and one human step.",
        rules: [
          { field: "steps", anyOf: ["\\brule\\b"] },
          { field: "steps", anyOf: ["\\bhuman\\b", "review", "approve"] },
        ],
        strong: "Your steps are labelled, and there's a human in the loop.",
        missing: "Label each step FORM, RULE, AI or HUMAN — and include at least one rule and one human step.",
        evidence: "If every step is AI, re-check which could be a form field or a rule.",
        challenge: "Which of your AI steps could be a dropdown on the form instead?",
        revision: "Prefix each step with FORM / RULE / AI / HUMAN; convert at least one AI step into a form field or rule.",
      },
      {
        id: "ai-justified",
        label: "Justifies every AI step (or chooses no AI)",
        skill: "ai-judgment",
        lookFor: "Input, output, and why a rule isn't enough.",
        rules: [{ field: "aiWhy", minWords: 20 }],
        strong: "You justified the AI step. That's the judgment clients pay for.",
        missing: "For each AI step, give the input, the output, and why a rule or form isn't enough. 'No AI needed' is a valid answer if you say why.",
        evidence: "Run 20 real inputs: if a simple keyword rule gets 18 right, you may not need AI.",
        challenge: "If you removed the AI step, what specifically would break?",
        revision: "Write: 'AI reads ___, outputs ___ (one of: ___). A rule can't do this because ___.'",
      },
      {
        id: "failure",
        label: "Handles wrong AI outputs",
        skill: "workflow-design",
        lookFor: "Confidence threshold, review queue, rule-first safety net.",
        rules: [{ field: "wrong", minWords: 15, anyOf: ["review", "queue", "flag", "confidence", "human", "before", "fallback", "default"] }],
        strong: "You planned for the AI being wrong. That's what makes it safe to ship.",
        missing: "Explain how wrong AI outputs get caught (review queue, confidence threshold, rule-first safety net).",
        evidence: "Name the most expensive misclassification and how it's prevented.",
        challenge: "What's the most expensive mistake this AI step could make, and who would notice?",
        revision: "Add a rule that runs before AI for the highest-cost category, and route low-confidence results to {{workflowOwner}}.",
      },
      {
        id: "owner",
        label: "Names who owns the running workflow",
        skill: "workflow-design",
        lookFor: "Owner after handoff.",
        rules: [{ field: "owner", minWords: 2 }],
        strong: "Someone owns it after you leave.",
        missing: "Name who owns rules and flags after handoff.",
        evidence: "If the owner can't edit rules without you, plan training or simplify.",
        challenge: "Can the owner change a rule without calling you?",
        revision: "Name the owner and one thing they'll be able to change themselves.",
      },
    ],
    fieldAssignment:
      "Sketch the workflow for one real process on paper or in a whiteboard tool. Circle every step you labelled AI and ask: could this be a form field or a rule? Change at least one.",
    transfer: {
      prompt: "At {{name}}, name one step that should be a FORM or RULE and one that might genuinely need AI. One line each.",
      preferCaseId: "cascade-supply",
    },
    showNotebook: ["assumptions"],
  },
  {
    id: "w3s2",
    week: 3,
    order: 2,
    title: "Human review, exceptions and fallbacks",
    minutes: 25,
    skills: ["ai-judgment", "workflow-design"],
    objective: "Plan for the messy 20%: exceptions, human review points, and what happens when a tool or model fails.",
    teach: {
      idea: "Clients don't judge your workflow by the happy path. They judge it by the first weird case.",
      body: [
        "List the exceptions before you build. Every case in this app has realistic ones: duplicates, urgent items mixed with routine ones, out-of-scope requests, missing information, spam. Each needs a defined handling: a rule, a human, or a polite templated reply.",
        "Decide where humans review. Good review points are where the cost of a mistake is high (customer-facing messages, money, safety) or where AI confidence is low. Bad review points are everywhere — people stop reading and click approve.",
        "Plan fallbacks for when something breaks: the automation platform is down, the model API times out, a form field changes. The best fallback is usually 'it lands where it used to land, plus an alert' — the client is never worse off than before you arrived.",
        "Write down what never gets automated. Clients relax when you say: 'Refunds, complaints and anything mentioning safety always go to a person.'",
      ],
      jargon: [
        { term: "Exception", plain: "Anything that doesn't fit the normal path." },
        { term: "Fallback", plain: "What happens automatically when a step fails, so nothing gets lost." },
        { term: "Escalation", plain: "Sending a case to a specific person because the system shouldn't decide." },
      ],
      workedExample: {
        title: "Worked example: exceptions at {{name}}",
        body: [
          "Exception: {{firstException}}",
          "Exception: {{secondException}}",
          "Constraint to honor: {{firstConstraint}}",
          "Fallback: if anything fails, the {{unit}} still lands with {{workflowOwner}} as it does today, plus an alert.",
        ],
      },
    },
    scenarioSlot: "exceptions",
    defaultScenario: {
      situation: "In testing at {{name}}, a {{unit}} mixes an urgent issue with a routine request. Your AI classifies it as routine.",
      question: "What's the right design response?",
      options: [
        { id: "a", text: "Accept it — the classifier is right most of the time.", feedback: "Missing an urgent item is the most expensive failure. 'Most of the time' isn't the bar." },
        { id: "b", text: "Add a rule that checks for urgent signals before AI runs, and send any mixed or uncertain case to a human.", feedback: "Right. High-cost exceptions get a deterministic safety net; ambiguity defaults to the safe path." },
        { id: "c", text: "Remove the urgent category so the AI can't get it wrong.", feedback: "Then every urgent item sits in the routine queue." },
      ],
      answer: "b",
      takeaway: "Put a rule-based safety net in front of AI for costly exceptions.",
    },
    deliverable: {
      id: "exception-plan",
      title: "Exception & Fallback Plan",
      purpose: "Every known exception with its handling, where humans review, what happens when something fails, and what never gets automated.",
      fields: [
        { id: "exceptions", label: "Exceptions and how each is handled", help: "One per line: exception → handling (rule / human / template).", rows: 6 },
        { id: "review", label: "Human review points", help: "Where a person checks, who, and why there.", rows: 3 },
        { id: "fallback", label: "Fallback when a tool or model fails", help: "What happens automatically; who gets alerted.", rows: 3 },
        { id: "never", label: "Never automated", help: "Things that always go to a person.", rows: 2 },
        { id: "escalation", label: "Escalation owner", help: "Who gets the hard cases, and how fast.", rows: 1 },
      ],
      strongExample: `**Exceptions:**
- {{firstException}} → RULE runs before AI; routes to a person immediately.
- {{secondException}} → RULE matches on phone/email within 7 days; merges and notes it.
- Out-of-scope request → TEMPLATE: polite reply with a referral.
- Missing information → TEMPLATE asks for the specific missing field; reminder after 2 days.
- Spam → RULE + AI flag; archived, reviewed weekly.

**Human review:** {{workflowOwner}} reviews low-confidence AI results and anything customer-facing that isn't a fixed template.

**Fallback:** If the automation or model fails, the {{unit}} lands in the original inbox as it does today, and {{workflowOwner}} gets an alert. Nobody is worse off than before.

**Never automated:** complaints, refunds, safety issues, anything a customer marks urgent.

**Escalation owner:** {{workflowOwner}}, same business day.`,
      commonFailure: {
        example: "Exceptions: the AI will handle them. Fallback: it won't fail. Human review: not needed, that's the point of AI.",
        why: "Every system fails. 'It won't fail' means the first failure loses a customer and the client loses trust in you.",
      },
    },
    rubric: [
      {
        id: "exceptions",
        label: "Lists exceptions with specific handling",
        skill: "workflow-design",
        lookFor: "3+ exceptions, each with a handling.",
        rules: [{ field: "exceptions", minWords: 30, anyOf: ["→", "->", ":", "route", "reply", "rule", "human", "template"] }],
        strong: "Your exceptions each have a defined handling.",
        missing: "List at least three exceptions, each with how it's handled (rule, human, or template).",
        evidence: "The case brief lists realistic exceptions. Did you cover them all?",
        challenge: "Which exception in the case brief did you leave out?",
        revision: "Add handling for: {{firstException}} and {{secondException}}.",
      },
      {
        id: "review-points",
        label: "Places human review where it matters",
        skill: "ai-judgment",
        lookFor: "Specific review points with a reason.",
        rules: [{ field: "review", minWords: 12 }],
        strong: "Human review is targeted, not everywhere.",
        missing: "Say where humans review, who, and why there.",
        evidence: "If reviewers approve 99% without changes, the review point may be in the wrong place.",
        challenge: "If {{workflowOwner}} is out sick, what happens to the review queue?",
        revision: "Add who covers the review queue when {{workflowOwner}} is away.",
      },
      {
        id: "fallback",
        label: "Defines a safe fallback",
        skill: "workflow-design",
        lookFor: "Fails to today's process + alert.",
        rules: [{ field: "fallback", minWords: 12, anyOf: ["inbox", "alert", "notify", "manual", "default", "today", "original", "email"] }],
        strong: "Failures fall back to today's process. The client is never worse off.",
        missing: "Explain what happens automatically when a tool or model fails, and who's alerted.",
        evidence: "Test the fallback by actually turning off a step before go-live.",
        challenge: "Have you tested what happens when the model API times out?",
        revision: "Add: 'If any step fails, the {{unit}} lands where it does today and {{workflowOwner}} gets an alert.'",
      },
      {
        id: "never",
        label: "States what's never automated",
        skill: "ai-judgment",
        lookFor: "Explicit human-only categories.",
        rules: [{ field: "never", minWords: 4 }],
        strong: "You drew a clear line. Clients trust boundaries.",
        missing: "List what always goes to a person.",
        evidence: "Ask the owner: 'what would embarrass you if a machine handled it?'",
        challenge: "Would the buyer add anything to your 'never automated' list?",
        revision: "Add one category the buyer specifically worried about in discovery.",
      },
    ],
    fieldAssignment:
      "For one real workflow, ask the person who runs it: 'What's the weirdest one you've had this month?' Add it to your exceptions list with a handling.",
    transfer: {
      prompt: "Name the most expensive exception at {{name}} and how you'd catch it before AI touches it.",
      preferCaseId: "northlight-post",
    },
    showNotebook: ["assumptions"],
  },
  {
    id: "w3s3",
    week: 3,
    order: 3,
    title: "Test it, monitor it, measure it",
    minutes: 30,
    skills: ["testing", "measurement"],
    objective: "Write a test plan from synthetic records and exceptions, define go-live criteria, and set up monitoring against the baseline.",
    teach: {
      idea: "Test with ugly data before the client does. Measure with one number they already care about.",
      body: [
        "Build a test set from realistic records: the happy path, every exception type, and a few nasty ones (blank fields, ALL CAPS, two requests in one). Each case in this app ships with synthetic records you can use. Write the expected result next to each.",
        "Go-live criteria: every test record routes as expected, the fallback has been tested by deliberately breaking a step, and the owner has processed a few records themselves.",
        "A miss isn't an acceptable error rate. It's a missing category: fix the class of problem, add tests for it, re-run everything.",
        "Monitoring answers 'is it still working?' (volume in vs. out, items stuck past due, AI low-confidence rate). Measurement answers 'is it helping?' (your success metric vs. the baseline, weekly). Keep both simple enough to read in two minutes.",
      ],
      jargon: [
        { term: "Test set", plain: "A list of example records with the result you expect for each." },
        { term: "Regression", plain: "Something that used to work breaking after a change. Re-running all tests catches it." },
        { term: "Monitoring", plain: "Automatic checks that tell you when something stops working." },
      ],
      workedExample: {
        title: "Worked example: testing at {{name}}",
        body: [
          "Use the synthetic records in the case brief as your starting test set.",
          "Add one test for each exception, e.g. {{firstException}}",
          "Baseline to beat: {{baseline}}",
          "Weekly metric: {{successMetric}}",
        ],
      },
    },
    scenarioSlot: "testing",
    defaultScenario: {
      situation: "You ran 12 test records through the {{name}} workflow. 11 routed correctly; the miss was a duplicate.",
      question: "Are you ready to go live?",
      options: [
        { id: "a", text: "Yes — 92% is good.", feedback: "With 12 records, one miss is one exception type you haven't handled." },
        { id: "b", text: "Not yet: add a duplicate rule, add several duplicate test cases, and re-run the whole set.", feedback: "Right. Fix the class of failure, add tests for it, re-run everything." },
        { id: "c", text: "Go live and let staff catch duplicates manually.", feedback: "That leaves a known failure as a permanent manual chore." },
      ],
      answer: "b",
      takeaway: "Every miss is a missing test category, not an acceptable error rate.",
    },
    deliverable: {
      id: "test-measure-plan",
      title: "Test & Measurement Plan",
      purpose: "Test cases with expected results, go-live criteria, monitoring signals, and how results will be measured against the baseline.",
      fields: [
        { id: "cases", label: "Test cases (record → expected result)", help: "At least 6, including every exception type. Use the case's synthetic records.", rows: 8 },
        { id: "golive", label: "Go-live criteria", help: "What must be true before real customers touch it.", rows: 3 },
        { id: "monitor", label: "Monitoring signals", help: "What tells you it's broken, and who sees it.", rows: 3 },
        { id: "measure", label: "Measurement against baseline", help: "Metric, baseline, target, data source, cadence.", rows: 3 },
        { id: "misses", label: "What I'll do when a test fails", help: "Your process for misses.", rows: 2 },
      ],
      strongExample: `**Test cases:**
1. Normal {{unit}} through the form → routed, acknowledged, assigned.
2. {{firstException}} → urgent rule fires before AI → human within minutes.
3. {{secondException}} → duplicate rule merges records.
4. Out-of-scope request → polite referral template.
5. Blank required field → asks for the missing detail.
6. Spam → archived, not assigned.
7. Two requests in one message → treated as the more urgent one.

**Go-live:** all tests pass; fallback tested by disabling the automation; {{workflowOwner}} has processed 5 test records.

**Monitoring:** daily: items past due; weekly: low-confidence rate and volume in vs. handled.

**Measurement:** {{successMetric}}. Baseline: {{baseline}} Target agreed in proposal. Source: {{tools}}. Weekly for 4 weeks.

**When a test fails:** fix the category, add 3 tests for it, re-run the full set.`,
      commonFailure: {
        example: "Testing: I'll try it a few times and see if it works. Measurement: the client will tell us if they're happy.",
        why: "No test set, no expected results, no baseline comparison. You'll discover the failures in front of the client.",
      },
    },
    rubric: [
      {
        id: "test-cases",
        label: "Test cases with expected results, including exceptions",
        skill: "testing",
        lookFor: "6+ cases with expected outcomes.",
        rules: [{ field: "cases", minWords: 40, anyOf: ["→", "->", "expect", "should"] }],
        strong: "Your test set includes exceptions and expected results.",
        missing: "Write at least six test cases with expected results, including each exception type.",
        evidence: "The case's synthetic records are a ready-made test set.",
        challenge: "Is there a test for two exceptions at once?",
        revision: "Add test cases for {{firstException}} and a message containing two requests.",
      },
      {
        id: "golive",
        label: "Clear go-live criteria",
        skill: "testing",
        lookFor: "Pass criteria including fallback test.",
        rules: [{ field: "golive", minWords: 10, anyOf: ["pass", "all", "fallback", "tested", "owner", "before"] }],
        strong: "You won't ship until it's actually ready.",
        missing: "List what must be true before go-live (all tests pass, fallback tested, owner trained).",
        evidence: "Deliberately breaking one step before launch proves your fallback works.",
        challenge: "Have you tested the fallback, or just designed it?",
        revision: "Add 'Fallback tested by disabling the automation for one test record.'",
      },
      {
        id: "monitor",
        label: "Monitoring signals someone will see",
        skill: "measurement",
        lookFor: "Specific signals and who watches.",
        rules: [{ field: "monitor", minWords: 10 }],
        strong: "You'll know when it breaks before the customer does.",
        missing: "Name what signals breakage and who sees it.",
        evidence: "Items stuck past due is usually the single best signal.",
        challenge: "If it silently stopped running on Friday, when would anyone notice?",
        revision: "Add a daily 'items past due' check sent to {{workflowOwner}}.",
      },
      {
        id: "measure",
        label: "Measures against the baseline",
        skill: "measurement",
        lookFor: "Metric, baseline, target, source, cadence.",
        rules: [{ field: "measure", minWords: 12, anyOf: ["baseline", "before", "compare", "vs", "target"] }],
        strong: "You'll measure against the baseline, so results are provable.",
        missing: "State the metric, baseline, target, data source and cadence.",
        evidence: "Use the client's system as the source, not your own dashboard, so they trust the number.",
        challenge: "Would the client get the same number if they pulled it themselves?",
        revision: "Write: 'Metric ___; baseline ___; target ___; source: their ___; weekly.'",
      },
    ],
    fieldAssignment:
      "Take 10 real (anonymized) records from any workflow you know. Write the expected result for each. Include at least two that are weird. This is the most reusable asset you'll build.",
    transfer: {
      prompt: "Write two test cases for {{name}}: one normal, one exception, with expected results.",
      preferCaseId: "ridgeline-home",
    },
    showNotebook: ["assumptions"],
  },
];
