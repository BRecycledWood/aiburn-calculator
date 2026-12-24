import type { Session } from "@/lib/types";

// WEEK 4: Hand off and support.

export const week4: Session[] = [
  {
    id: "w4s1",
    week: 4,
    order: 1,
    title: "Onboard the client without breaking their week",
    minutes: 25,
    skills: ["onboarding"],
    objective: "Plan kickoff, access, data, training and the first two weeks so the people who run the workflow feel ownership, not ambush.",
    teach: {
      idea: "The workflow owner has to feel like it's theirs before go-live, or it dies after you leave.",
      body: [
        "Onboarding has four parts. Access: accounts and permissions you need (ask for the least access that works, and get it in the client's name). Data: what records you'll use for testing, and how you'll protect them. People: who's affected and what changes for each of them. Rhythm: how you'll communicate during the pilot.",
        "Run a short kickoff with the owner and anyone whose day changes. Walk through one real example, old way versus new way. Ask: 'What would make this annoying for you?' Write it down and act on it.",
        "Let the workflow owner process a few test records themselves before go-live. Hands-on beats any manual.",
        "Agree a simple rhythm: a 15-minute weekly check-in and a single channel for questions. Small businesses hate meetings; keep them short and useful.",
      ],
      jargon: [
        { term: "Least access", plain: "Only the permissions you actually need, nothing more. Safer for everyone." },
        { term: "Kickoff", plain: "The first working meeting where everyone agrees what's happening and when." },
      ],
      workedExample: {
        title: "Worked example: onboarding at {{name}}",
        body: [
          "Owner: {{workflowOwner}} — gets hands-on practice and owns the rules list.",
          "Access: admin or integration access to {{tools}}, in the client's name.",
          "Buyer worry to address: {{firstConstraint}}",
          "Rhythm: 15-minute weekly check-in with {{buyerFirst}} and the owner.",
        ],
      },
    },
    scenarioSlot: "onboarding",
    defaultScenario: {
      situation: "Go-live at {{name}} is next week. The workflow owner seems nervous that the new system changes their job without their input.",
      question: "Best move?",
      options: [
        { id: "a", text: "Email a detailed PDF manual the night before.", feedback: "They'll feel ambushed and won't read it." },
        { id: "b", text: "Run a short walk-through, let them process a few test records, and make them owner of the rules list.", feedback: "Right. Practice plus real ownership turns a skeptic into a champion." },
        { id: "c", text: "Ask the boss to tell them to deal with it.", feedback: "That's how pilots die quietly after you leave." },
      ],
      answer: "b",
      takeaway: "Give the workflow owner hands-on practice and real ownership before launch.",
    },
    deliverable: {
      id: "onboarding-plan",
      title: "Onboarding Plan",
      purpose: "Kickoff agenda, access and data needs, who's affected, training, and the communication rhythm for the pilot.",
      fields: [
        { id: "kickoff", label: "Kickoff agenda (30 min)", help: "Who attends and what you cover.", rows: 4 },
        { id: "access", label: "Access needed", help: "Accounts, permissions, whose name they're in.", rows: 3 },
        { id: "data", label: "Data and privacy", help: "What records you'll use and how you'll handle them.", rows: 2 },
        { id: "people", label: "People affected and what changes", help: "Each role and what's different for them.", rows: 3 },
        { id: "training", label: "Training", help: "How the owner gets hands-on before go-live.", rows: 2 },
        { id: "rhythm", label: "Communication rhythm", help: "Check-ins, channel, response times.", rows: 2 },
      ],
      strongExample: `**Kickoff (30 min):** {{buyerFirst}}, {{workflowOwner}} and anyone whose day changes. Walk one real {{unit}}, old way vs. new. Ask "what would make this annoying?" Confirm go-live date.

**Access:** integration/admin access to {{tools}} in the client's name; I'm removed at handoff.

**Data:** test with the synthetic and anonymized records; no customer data leaves their systems except through the tools they already use.

**People:** {{workflowOwner}} owns rules and reviews flags. Others get clearer assignments and reminders, nothing else changes.

**Training:** {{workflowOwner}} processes 5 test records before go-live.

**Rhythm:** 15-minute weekly check-in; one shared thread for questions; replies within one business day.`,
      commonFailure: {
        example: "Send me all your passwords and I'll set everything up over the weekend. You won't need to do anything!",
        why: "Unsafe access, zero ownership for the client, and nobody knows how it works when you leave.",
      },
    },
    rubric: [
      {
        id: "kickoff",
        label: "Kickoff includes the people whose day changes",
        skill: "onboarding",
        lookFor: "Attendees + agenda.",
        rules: [{ field: "kickoff", minWords: 15 }],
        strong: "Your kickoff includes the people who'll actually run it.",
        missing: "Write who attends and what you'll cover in the kickoff.",
        evidence: "If the owner can't attend, reschedule rather than proceed.",
        challenge: "Is anyone affected left out of the kickoff?",
        revision: "Add the workflow owner and one 'what would make this annoying?' question to the agenda.",
      },
      {
        id: "access",
        label: "Least access, in the client's name",
        skill: "onboarding",
        lookFor: "Specific accounts; client-owned.",
        rules: [{ field: "access", minWords: 8, anyOf: ["client", "their name", "own", "admin", "permission", "least", "remove", "revoke"] }],
        strong: "Access is specific and client-owned. That's professional.",
        missing: "List specific access needed, in the client's name, and when it's removed.",
        evidence: "Never collect passwords in chat or email; use invitations or a password manager share.",
        challenge: "What happens to your access when the pilot ends?",
        revision: "Add 'All accounts in the client's name; my access removed at handoff.'",
      },
      {
        id: "people",
        label: "Says what changes for each person",
        skill: "onboarding",
        lookFor: "Roles and changes.",
        rules: [{ field: "people", minWords: 12 }],
        strong: "You know what changes for each person. That's how you avoid resistance.",
        missing: "For each affected role, say what changes for them.",
        evidence: "The buyer's worries from discovery belong here.",
        challenge: "Who loses something (control, visibility, a task they liked) in this change?",
        revision: "Add one line about what changes (and doesn't) for {{workflowOwner}}.",
      },
      {
        id: "training-rhythm",
        label: "Hands-on training and a light rhythm",
        skill: "onboarding",
        lookFor: "Practice before go-live and a check-in cadence.",
        rules: [{ field: "training", minWords: 6 }, { field: "rhythm", minWords: 6 }],
        strong: "Training is hands-on and the rhythm is light.",
        missing: "Plan hands-on practice before go-live and a simple communication rhythm.",
        evidence: "If the owner hasn't processed a test record, they're not ready.",
        challenge: "Will the owner have actually used it before customers do?",
        revision: "Add 'Owner processes 5 test records before go-live' and a weekly 15-minute check-in.",
      },
    ],
    fieldAssignment:
      "Write the access list for a project you've done or imagined: every account, the permission level, and whose name it's in. Note how you'd remove yourself at the end.",
    transfer: {
      prompt: "Who at {{name}} needs hands-on training before go-live, and what's the one thing they're worried about?",
      preferCaseId: "cascade-supply",
    },
    showNotebook: ["openQuestions"],
  },
  {
    id: "w4s2",
    week: 4,
    order: 2,
    title: "Document the handoff and report results honestly",
    minutes: 30,
    skills: ["onboarding", "measurement"],
    objective: "Write the handoff document and a results readout that compares the metric against the baseline, misses included.",
    teach: {
      idea: "A good handoff means the client can run, change and explain the workflow without you. A good readout tells the truth with numbers.",
      body: [
        "The handoff document answers: what was built, how it runs day to day, who owns what, how to change common things (add a rule, change a template), what to do when it breaks, and what its known limits are.",
        "The results readout compares the success metric to the baseline using the client's own data. Report the target, the actual, and the baseline side by side. If you missed the target, say so and explain why.",
        "Don't over-claim. Four weeks of data is early. Say what's clearly better, what's promising but early, and what didn't change.",
        "End with a recommendation: keep as is, adjust, expand to the next workflow, or stop. The next sale starts here — and only if they trust this report.",
      ],
      jargon: [
        { term: "Runbook", plain: "Step-by-step instructions for running and fixing something." },
        { term: "Known limits", plain: "What the workflow deliberately doesn't handle." },
      ],
      workedExample: {
        title: "Worked example: the readout at {{name}}",
        body: [
          "Baseline: {{baseline}}",
          "Metric: {{successMetric}}",
          "Report actual vs. target vs. baseline, with the misses explained.",
          "Owner going forward: {{workflowOwner}}.",
        ],
      },
    },
    scenarioSlot: "handoff",
    defaultScenario: {
      situation: "After 4 weeks at {{name}}, the metric is close to target but just short. Trends look good, but it's only 4 weeks of data.",
      question: "How do you report it?",
      options: [
        { id: "a", text: "Round up and call it a success.", feedback: "If they check, you've lost their trust over two points." },
        { id: "b", text: "Report actual vs. target vs. baseline, explain the misses, and say the trend is promising but early.", feedback: "Right. Honest numbers against baseline earn the next project." },
        { id: "c", text: "Skip numbers and show a demo.", feedback: "The proposal promised a metric. Report it." },
      ],
      answer: "b",
      takeaway: "Report against the baseline honestly, misses included.",
    },
    deliverable: {
      id: "handoff-readout",
      title: "Handoff & Results Readout",
      purpose: "Everything the client needs to run the workflow without you, plus an honest comparison of results to the baseline.",
      fields: [
        { id: "built", label: "What was built", help: "Plain-English summary of the workflow.", rows: 3 },
        { id: "runbook", label: "How it runs and how to change it", help: "Daily operation, plus how to change common things.", rows: 4 },
        { id: "owner", label: "Who owns what", help: "Roles and responsibilities after handoff.", rows: 2 },
        { id: "breaks", label: "When it breaks", help: "Symptoms, fallback, who to call.", rows: 3 },
        { id: "limits", label: "Known limits", help: "What it deliberately doesn't do.", rows: 2 },
        { id: "results", label: "Results vs. baseline", help: "Metric: baseline → target → actual, source, and the misses explained.", rows: 4 },
        { id: "recommendation", label: "Recommendation", help: "Keep, adjust, expand, or stop — and why.", rows: 2 },
      ],
      strongExample: `**What was built:** a {{workflowName}} workflow: rules and form fields first, AI only where input is messy, human review for low-confidence and customer-facing items.

**Runbook:** It runs on its own. To add a rule, edit the rules sheet (one row per rule). To change a template, edit it in the automation tool. Weekly summary arrives Monday 8am.

**Owner:** {{workflowOwner}} owns rules and the review queue; {{buyerFirst}} receives the weekly summary.

**When it breaks:** items land where they used to, plus an alert. Check the automation tool's run log; call me under the support terms.

**Known limits:** doesn't handle anything outside {{workflowName}}; never sends AI-written messages without review.

**Results:** Baseline: {{baseline}} Target and actual from their own system, with misses explained.

**Recommendation:** Keep; adjust the late-day rules; revisit in 60 days before expanding.`,
      commonFailure: {
        example: "Everything is set up and working great! Results: huge improvement. Let me know if anything breaks.",
        why: "No runbook, no owner, no numbers, no limits. When it breaks (it will), nobody knows what to do, and 'huge improvement' can't be checked.",
      },
    },
    rubric: [
      {
        id: "runbook",
        label: "Runbook covers running and changing it",
        skill: "onboarding",
        lookFor: "Daily operation plus how to change common things.",
        rules: [{ field: "built", minWords: 10 }, { field: "runbook", minWords: 20 }],
        strong: "The client can run and change it without you.",
        missing: "Describe daily operation and how to change common things (rules, templates).",
        evidence: "Have the owner follow the runbook once while you watch silently.",
        challenge: "Could the owner add a new rule tomorrow using only this document?",
        revision: "Add step-by-step instructions for the most common change.",
      },
      {
        id: "ownership",
        label: "Ownership and breakage plan are clear",
        skill: "onboarding",
        lookFor: "Owners and what to do when it breaks.",
        rules: [{ field: "owner", minWords: 5 }, { field: "breaks", minWords: 10 }],
        strong: "Owners and the break plan are clear.",
        missing: "Say who owns what, and what to do when it breaks.",
        evidence: "List the symptom the owner will see first when something fails.",
        challenge: "What will the owner see first when it breaks, and what do they do?",
        revision: "Add 'If you see ___, check ___, then contact ___.'",
      },
      {
        id: "honest-results",
        label: "Results compared to baseline, with numbers",
        skill: "measurement",
        lookFor: "Baseline, target, actual — numbers.",
        rules: [{ field: "results", needsNumber: true, minWords: 15, anyOf: ["baseline", "target", "before", "vs", "→", "->"] }],
        strong: "You compared actual to baseline and target. That's how trust is earned.",
        missing: "Give baseline, target and actual as numbers, with the source.",
        evidence: "If the result is mixed, explain what drove the misses.",
        challenge: "Is there any number here you'd be uncomfortable seeing the client check?",
        revision: "Write 'Baseline ___ → target ___ → actual ___ (source: ___). Misses: ___.'",
      },
      {
        id: "limits-rec",
        label: "States limits and a recommendation",
        skill: "measurement",
        lookFor: "Known limits plus keep/adjust/expand/stop.",
        rules: [{ field: "limits", minWords: 6 }, { field: "recommendation", minWords: 6, anyOf: ["keep", "adjust", "expand", "stop", "continue", "pause", "recommend"] }],
        strong: "You named the limits and made a clear recommendation.",
        missing: "List known limits and recommend keep, adjust, expand, or stop.",
        evidence: "Expansion only makes sense if the first metric clearly moved.",
        challenge: "Are you recommending expansion because the data says so, or because you want the next project?",
        revision: "Add a recommendation that starts with Keep / Adjust / Expand / Stop and gives one reason.",
      },
    ],
    fieldAssignment:
      "Pick something you've built (for a client or yourself). Write a one-page handoff using these headings. Notice what you'd forgotten to write down.",
    transfer: {
      prompt: "Write the one-line results statement you'd want to be able to say at the end of a pilot at {{name}}.",
      preferCaseId: "northlight-post",
    },
    showNotebook: ["assumptions"],
  },
  {
    id: "w4s3",
    week: 4,
    order: 3,
    title: "Decide whether ongoing support is worth offering",
    minutes: 25,
    skills: ["support-offer", "pricing"],
    objective: "Decide whether a retainer makes sense, and if so, spell out exactly what the recurring fee covers and doesn't.",
    teach: {
      idea: "A retainer is only fair when there's real recurring work. Price it to that work and write down what's covered.",
      body: [
        "Recurring work that justifies a fee: monitoring (someone looks at the weekly signals), maintenance (rules, templates, integrations that drift), small changes (a new category, a new team member), model and tool updates, and periodic review against the metric.",
        "If there's very little of that, don't sell a retainer. Offer hourly support or a support block instead. A client paying monthly for nothing eventually notices and stops trusting you.",
        "If you do offer one, write: what's included (monitoring cadence, number of changes per month, response time), what's not (new workflows, emergencies outside hours), the price, and the exit (month-to-month, or 30 days' notice). Also say when you'll revisit the fee.",
        "Remember tool costs belong on the client's accounts. Your fee is for your attention and judgment, not for reselling software.",
      ],
      jargon: [
        { term: "Retainer", plain: "A recurring monthly fee for a defined amount of ongoing help." },
        { term: "Response time", plain: "How quickly you promise to reply or act on a request." },
        { term: "Support block", plain: "Prepaid hours used as needed, instead of a monthly fee." },
      ],
      workedExample: {
        title: "Worked example: support at {{name}}",
        body: [
          "Expected recurring work: {{supportBurden}}",
          "Tool costs on the client's accounts: {{toolCosts}}",
          "Decide: retainer, support block, or hourly as needed.",
        ],
      },
    },
    scenarioSlot: "support",
    defaultScenario: {
      situation: "{{buyerName}} asks whether they should pay you monthly 'to keep an eye on it'. Real recurring work looks like about an hour or two a month.",
      question: "What do you offer?",
      options: [
        { id: "a", text: "A big monthly retainer — it's easy money.", feedback: "They'll notice there's little work and resent it." },
        { id: "b", text: "A small plan priced to the real work, with what's covered written down — or hourly support if they prefer.", feedback: "Right. Proportional support with a written scope keeps trust." },
        { id: "c", text: "No support at all.", feedback: "Rules drift and nobody maintains them. Offer something proportional." },
      ],
      answer: "b",
      takeaway: "Match the fee to real recurring work, and write down what it covers.",
    },
    deliverable: {
      id: "support-offer",
      title: "Support Offer",
      purpose: "Your recommendation on ongoing support, with exactly what a recurring fee covers and doesn't.",
      fields: [
        { id: "recommendation", label: "Recommendation", help: "Retainer, support block, hourly, or none — and why.", rows: 2 },
        { id: "recurring", label: "Real recurring work", help: "What actually needs doing each month, with rough hours.", rows: 3 },
        { id: "included", label: "What the fee covers", help: "Monitoring cadence, number of changes, response time, reviews.", rows: 4 },
        { id: "excluded", label: "What it doesn't cover", help: "New workflows, emergencies, tool costs, etc.", rows: 3 },
        { id: "price", label: "Price, terms and exit", help: "Monthly fee or block price, notice period, when it's reviewed.", rows: 2 },
      ],
      strongExample: `**Recommendation:** Small monthly plan — there's light but real recurring work.

**Recurring work:** {{supportBurden}}

**Covers:** weekly check of the summary and past-due signals; up to 2 rule or template changes a month; replies within 1 business day; a 30-minute quarterly review against the success metric.

**Doesn't cover:** new workflows (quoted separately), out-of-hours emergencies, tool subscriptions ({{toolCosts}}, billed to the client).

**Price:** $250/month, month-to-month, 30 days' notice. Reviewed after 3 months; drop to hourly if changes stay under 1/month.`,
      commonFailure: {
        example: "Ongoing AI management: $1,500/month. Includes: everything you need.",
        why: "'Everything you need' is unlimited scope for you and unclear value for them. No response times, no exclusions, no exit.",
      },
    },
    rubric: [
      {
        id: "decision",
        label: "Makes a clear, justified recommendation",
        skill: "support-offer",
        lookFor: "A choice plus reason.",
        rules: [{ field: "recommendation", minWords: 6, anyOf: ["retainer", "monthly", "block", "hourly", "none", "no ", "plan"] }],
        strong: "You made a clear call on support.",
        missing: "Choose retainer, support block, hourly, or none — and say why.",
        evidence: "Track actual support hours for the first 60 days to confirm.",
        challenge: "Would you still recommend this if it were your money?",
        revision: "Start with the choice, then 'because recurring work is about ___ hours/month.'",
      },
      {
        id: "recurring",
        label: "Grounds it in real recurring work",
        skill: "support-offer",
        lookFor: "Specific tasks and hours.",
        rules: [{ field: "recurring", minWords: 10, needsNumber: true }],
        strong: "The fee is grounded in real work with hours attached.",
        missing: "List actual recurring tasks with rough monthly hours.",
        evidence: "If you can't name monthly tasks, a retainer isn't justified.",
        challenge: "Which of these tasks would the owner do themselves after training?",
        revision: "Add hours next to each recurring task.",
      },
      {
        id: "covers",
        label: "Spells out what's covered and not",
        skill: "support-offer",
        lookFor: "Inclusions and exclusions.",
        rules: [{ field: "included", minWords: 15 }, { field: "excluded", minWords: 8 }],
        strong: "Covered and not-covered are both explicit. That prevents disputes.",
        missing: "List what the fee covers (cadence, changes, response time) and what it doesn't.",
        evidence: "Response time is the line clients care about most.",
        challenge: "What will the client assume is included that isn't?",
        revision: "Add a response time and a limit on changes per month.",
      },
      {
        id: "price-exit",
        label: "Price, terms and exit",
        skill: "pricing",
        lookFor: "$ amount and notice/exit terms.",
        rules: [{ field: "price", needsMoney: true, anyOf: ["notice", "month-to-month", "cancel", "review", "exit", "term"] }],
        strong: "Clear price with an easy exit. That makes yes easier.",
        missing: "Give a price and the exit terms (notice period, review date).",
        evidence: "An easy exit lowers perceived risk and often increases retention.",
        challenge: "How easy is it for the client to stop paying you?",
        revision: "Add 'month-to-month, 30 days' notice, reviewed after 3 months.'",
      },
    ],
    fieldAssignment:
      "List every recurring task on a past project for 60 days after launch. Total the hours. Would a retainer have been fair? Write the support offer you should have made.",
    transfer: {
      prompt: "Would you offer {{name}} a retainer? Yes/no and one sentence on the recurring work.",
      preferCaseId: "hollis-bookkeeping",
    },
    showNotebook: ["assumptions"],
  },
];
