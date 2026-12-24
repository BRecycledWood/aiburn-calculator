// End-to-end verification in a real browser (Playwright + Chromium).
// Usage: start the app (npm run dev), then: npm run e2e
// Env: BASE_URL (default http://localhost:3100). Screenshots → e2e/screenshots, review page → review/index.html
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:3100";
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SHOTS = path.join(ROOT, "screenshots");
const DL = path.join(ROOT, "downloads");
mkdirSync(SHOTS, { recursive: true });
mkdirSync(DL, { recursive: true });

// Generic text that satisfies every rubric's rules-based checks (used for speed in non-showcase sessions).
const SINK = `Owner: Marisol Chen, office manager, owns the workflow and signs off. Baseline today: 19 of 61 requests (31%) waited over 48 hours, measured over two weeks. Success metric: 90% get a callback within 4 hours; acceptance test runs 20 real records and passes if 18 route correctly. Price: $2,400 fixed for a 3-week pilot plus $150/month tools. Out of scope: website, other workflows; boundaries are written. Handoff: training, a one-page runbook, monitoring checklist, and a weekly report. Human review on every exception and urgent emergency; fallback to manual when confidence is low; AI only drafts, rule or form first. Risk: if it fails we stop. Walk me through what happens next, and how does it break? Record 4 → expected: route to dispatch; it should flag urgent. Recommend a monthly retainer. Shall we start on Tuesday?`;

const results = [];
const shots = [];
let failures = 0;
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
}
async function shot(page, name, caption) {
  const file = `${String(shots.length + 1).padStart(2, "0")}-${name}.png`;
  await page.screenshot({ path: path.join(SHOTS, file), fullPage: true });
  shots.push({ file, caption });
}
const t = (page, id) => page.getByTestId(id);
// Wait (up to 5s) for an element to appear; false if it never does.
const appears = (loc) => loc.first().waitFor({ timeout: 5000 }).then(() => true, () => false);
// Wait (up to 5s) for an element's text to match.
async function textMatches(loc, re) {
  for (let i = 0; i < 25; i++) {
    if (re.test(await loc.innerText().catch(() => ""))) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

async function fillAllFields(page, text = SINK) {
  const fields = page.locator('[data-testid^="field-"]');
  const n = await fields.count();
  for (let i = 0; i < n; i++) await fields.nth(i).fill(text);
  return n;
}
async function rateAllMet(page) {
  const btns = page.locator('[data-testid^="self-"][data-testid$="-met"]');
  const n = await btns.count();
  for (let i = 0; i < n; i++) await btns.nth(i).click();
  return n;
}
async function runSessionQuick(page, sessionId, { complete = false } = {}) {
  await page.goto(`${BASE}/learn/${sessionId}`);
  await page.locator('[data-testid="step-teach"], [data-testid="step-decide"]').first().waitFor();
  if (await t(page, "to-decide").isVisible()) await t(page, "to-decide").click();
  await t(page, "option-a").click();
  await t(page, "lock-decision").click();
  await t(page, "to-create").click();
  await fillAllFields(page);
  await page.waitForTimeout(700);
  await t(page, "submit-deliverable").click();
  await rateAllMet(page);
  if (complete) {
    await t(page, "to-export").click();
    await t(page, "to-field").click();
    await t(page, "field-done").check();
    await t(page, "complete-session").click();
  }
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

try {
  // ---------- 1. First screen + no-key status ----------
  await page.goto(BASE);
  await t(page, "first-screen").waitFor();
  check("First screen offers sample cases and 'enter my own'", (await page.locator('[data-testid^="pick-"]').count()) >= 3 && (await t(page, "start-custom").isVisible()));
  await shot(page, "first-screen", "First screen: pick a sample case or enter a real opportunity.");
  const status = await (await page.request.get(`${BASE}/api/coach/status`)).json();
  check("No coaching key configured (no-key flow)", status.configured === false, JSON.stringify(status));

  // ---------- 2. Complete lesson 1 end to end (Ridgeline) ----------
  await t(page, "pick-ridgeline-home").click();
  await t(page, "step-teach").waitFor();
  check("Session shows the selected case", (await t(page, "session-case-name").innerText()).includes("Ridgeline"));
  await shot(page, "w1s1-teach", "W1S1 Teach step with case-specific worked example (Ridgeline).");
  await t(page, "to-decide").click();
  await t(page, "option-b").click();
  await t(page, "lock-decision").click();
  check("Decision locked before answer key revealed", (await t(page, "decision-result").innerText()).length > 10);
  await shot(page, "w1s1-decide", "Decision revealed only after locking an answer.");
  await t(page, "to-create").click();
  const w1 = {
    business: "Ridgeline Home Services — residential HVAC and plumbing, about 14 staff.",
    workflow: "Quote request arrives by web form, phone or marketplace; Marisol copies it into the job software and texts an estimator; done when the estimator calls back and books a visit.",
    symptom: "19 of 61 web requests had no reply within 48 hours in a two-week sample.",
    owner: "Marisol Chen, office manager",
    pattern: "Missed follow-up",
    evidenceSeen: "Two weeks of inbox timestamps reviewed with Dana.",
    evidenceNeeded: "Booked-job rate by response speed, and what the job software can already do.",
  };
  for (const [k, v] of Object.entries(w1)) await t(page, `field-${k}`).fill(v);
  await t(page, "show-strong").click();
  check("Strong example visible on demand", await t(page, "strong-example").isVisible());
  await page.waitForTimeout(900);
  check("Draft autosaves", /saved/i.test(await t(page, "draft-status").innerText()));
  await shot(page, "w1s1-create", "Create step: deliverable template with strong example shown.");
  await t(page, "submit-deliverable").click();
  await t(page, "step-review").waitFor();
  check("No-key note shown in review", await t(page, "no-key-note").isVisible());
  await rateAllMet(page);
  await shot(page, "w1s1-review", "Review: rules-based checks, self-assessment, missing/evidence notes. No-key note visible.");
  // Revise → v2
  await t(page, "revise-btn").click();
  await t(page, "field-evidenceNeeded").fill(w1.evidenceNeeded + " Also: how many requests arrive after 4:30pm.");
  await page.waitForTimeout(700);
  await t(page, "submit-deliverable").click();
  await rateAllMet(page);
  await t(page, "to-export").click();
  const md = await t(page, "markdown-preview").innerText();
  check("Revision saved as version 2", /Version 2/.test(md), md.match(/Version \d/)?.[0]);
  check("Export includes revised text", md.includes("after 4:30pm"));
  const [dl] = await Promise.all([page.waitForEvent("download"), t(page, "export-md").click()]);
  const dlPath = path.join(DL, dl.suggestedFilename());
  await dl.saveAs(dlPath);
  check("Markdown export downloads a file", readFileSync(dlPath, "utf8").includes("# "), dl.suggestedFilename());
  await shot(page, "w1s1-export", "Revise & export: Markdown preview of version 2.");
  await t(page, "to-field").click();
  await t(page, "field-done").check();
  await t(page, "transfer-answer").fill("At Northlight the same pattern shows up as client notes scattered across email and the review tool; Ana owns reconciling them.");
  await t(page, "save-transfer").click();
  check("Transfer drill reveals answer key after saving", await t(page, "transfer-key").isVisible());
  await t(page, "complete-session").click();
  check("Lesson marked complete", await t(page, "session-complete").isVisible());

  // ---------- 3. Reload and resume ----------
  await page.goto(BASE);
  check("Home shows next exercise W1S2", /cost/i.test(await t(page, "next-exercise").innerText()));
  await shot(page, "home", "Home after lesson 1: next exercise, progress and practice suggestions.");
  await t(page, "continue-btn").click();
  await t(page, "to-decide").click();
  await t(page, "option-a").click();
  await t(page, "lock-decision").click();
  await t(page, "to-create").click();
  const firstField = page.locator('[data-testid^="field-"]').first();
  await firstField.fill("Draft written before reload — should survive.");
  await page.waitForTimeout(900);
  await page.reload();
  await page.locator('[data-testid^="field-"]').first().waitFor();
  check("Reload resumes at the Create step with draft intact", (await page.locator('[data-testid^="field-"]').first().inputValue()).includes("survive"));

  // ---------- 4. Same exercise, two industries ----------
  // Fresh session: capture the Teach worked example, then the Decide scenario.
  const caseText = async () => {
    await page.goto(`${BASE}/learn/w2s3`);
    const worked = await t(page, "worked-example").innerText();
    await t(page, "to-decide").click();
    return { worked, situation: await t(page, "scenario-situation").innerText() };
  };
  const ridge = await caseText();
  const ridgeSit = ridge.situation, ridgeWorked = ridge.worked;
  await runSessionQuick(page, "w2s3");
  const ridgeReview = await t(page, "step-review").innerText();
  await shot(page, "w2s3-ridgeline-review", "Pilot proposal review — Ridgeline (home services).");
  await page.goto(`${BASE}/cases`);
  await t(page, "activate-northlight-post").click();
  await page.waitForURL(BASE + "/");
  const north = await caseText();
  const northSit = north.situation, northWorked = north.worked;
  check("Scenario differs by industry", ridgeSit !== northSit && northSit.length > 20);
  check("Worked example adapts to case", ridgeWorked !== northWorked, `${ridgeWorked.slice(0, 50)} | ${northWorked.slice(0, 50)}`);
  await shot(page, "w2s3-northlight-decide", "Same session (W2S3) for Northlight Post — the decision scenario uses post-production details.");
  await runSessionQuick(page, "w2s3");
  const northReview = await t(page, "step-review").innerText();
  check("Review feedback adapts to case", ridgeReview !== northReview && /Northlight|Ana|Theo|version|review/i.test(northReview));
  await shot(page, "w2s3-northlight-review", "Pilot proposal review — Northlight (post-production).");

  // ---------- 5. Buyer role-play (scripted) ----------
  await page.goto(`${BASE}/cases`);
  await t(page, "activate-ridgeline-home").click();
  await page.waitForURL(BASE + "/");
  await page.goto(`${BASE}/practice/roleplay`);
  await t(page, "mode-discovery").click();
  await t(page, "start-roleplay").click();
  check("Role-play is labelled scripted", /Scripted/i.test(await t(page, "engine-label").innerText()));
  const qs = [
    "I can build you an AI agent for this.",
    "Walk me through what happens when a quote request comes in.",
    "Roughly how many quote requests come in a month?",
    "Who's responsible for making sure each request gets a callback?",
    "How long do late-day or Friday requests wait for a callback?",
    "Do you track this anywhere?",
  ];
  for (const q of qs) {
    await t(page, "chat-input").fill(q);
    await t(page, "chat-send").click();
  }
  const buyerTurns = await page.locator('[data-testid="turn-buyer"]').count();
  check("Buyer answers one turn at a time", buyerTurns === qs.length + 1, `${buyerTurns} buyer turns`);
  const pushback = await page.locator('[data-testid="turn-buyer"]').nth(1).innerText();
  check("Buyer pushes back on an early pitch", /haven't|hang on|slow down|hold on/i.test(pushback), pushback.slice(0, 80));
  check("Facts revealed by good questions", /^[3-9]\//.test(await t(page, "facts-count").innerText()), await t(page, "facts-count").innerText());
  await shot(page, "roleplay-discovery", "Scripted discovery role-play with tracker.");
  await t(page, "end-roleplay").click();
  const debrief = await t(page, "debrief").innerText();
  check("Debrief quotes my answers", debrief.includes("Walk me through what happens when a quote request comes in"));
  check("Debrief flags the pitch", /pitch/i.test(debrief));
  await shot(page, "roleplay-debrief", "Role-play debrief quoting your own lines.");
  // close mode quick
  await t(page, "new-roleplay").click();
  await t(page, "mode-close").click();
  await t(page, "start-roleplay").click();
  for (const m of ["Right now quote requests sit for days and you lose replacement jobs.", "The pilot price is $2,400.", "Success is measured against the baseline: 90% called back within 4 hours.", "We can kick off next Tuesday.", "Shall we start?"]) {
    await t(page, "chat-input").fill(m);
    await t(page, "chat-send").click();
  }
  await t(page, "end-roleplay").click();
  check("Close role-play ends with a yes", /said yes/i.test(await t(page, "debrief").innerText()));

  // ---------- 6. Office hours (scripted) ----------
  await page.goto(`${BASE}/practice/office-hours`);
  await t(page, "start-oh").click();
  await t(page, "chat-input").fill("I want Dana to approve a three-week pilot this week.");
  await t(page, "chat-send").click();
  await t(page, "chat-input").fill("I'd point to the inbox audit as the baseline and the 20-record acceptance test.");
  await t(page, "chat-send").click();
  check("Office hours ends with one concrete revision", /Concrete revision/.test(await page.locator('[data-testid="chat-log"]').innerText()) && (await t(page, "oh-done").isVisible()));
  await shot(page, "office-hours", "Scripted office hours: goal → one challenge → one revision.");

  // ---------- 7. Custom case → work → switch back → reload ----------
  await page.goto(`${BASE}/cases/new`);
  const custom = {
    name: "Harbor Street Dental",
    industry: "Dental practice",
    workflowName: "new-patient intake",
    workflowToday: "Patients fill a paper form; front desk retypes it into the practice software.",
    unknowns: "How many new patients a month?\nWho fixes missing insurance info?",
    buyerName: "Dr. Lee",
    workflowOwner: "",
  };
  for (const [k, v] of Object.entries(custom)) if (v) await t(page, `case-${k}`).fill(v);
  await t(page, "save-case").click();
  await t(page, "case-brief").waitFor();
  const brief = await t(page, "case-brief").innerText();
  check("Custom case saved with visible unknowns", /unknown: owner/i.test(brief) && /How many new patients/i.test(brief));
  await shot(page, "custom-case-brief", "Custom case brief: partial info allowed, gaps flagged, unknowns become open questions.");
  check("Custom case is now active", await textMatches(t(page, "active-case-chip"), /Harbor Street/));
  await runSessionQuick(page, "w1s1", { complete: true });
  await page.goto(`${BASE}/learn/w1s1`);
  await page.goto(`${BASE}/cases`);
  await t(page, "activate-ridgeline-home").click();
  await page.waitForURL(BASE + "/");
  await page.reload();
  check("Active case after reload is Ridgeline", await textMatches(t(page, "active-case-chip"), /Ridgeline/));
  await page.goto(`${BASE}/work`);
  check("Library keeps Ridgeline work", await appears(t(page, "work-case-ridgeline-home")));
  check("Library keeps custom case work", (await page.locator('[data-testid^="work-case-custom"]').count()) === 1);
  check("Library keeps Northlight work", await appears(t(page, "work-case-northlight-post")));
  await shot(page, "work-library", "Deliverables library: work saved per case, all versions, Markdown export.");
  const [dl2] = await Promise.all([page.waitForEvent("download"), t(page, "export-case-ridgeline-home").click()]);
  const p2 = path.join(DL, dl2.suggestedFilename());
  await dl2.saveAs(p2);
  check("Case portfolio exports to Markdown", readFileSync(p2, "utf8").includes("Fieldwork portfolio"), dl2.suggestedFilename());
  await page.goto(`${BASE}/progress`);
  const lv = await t(page, "level-opportunity").getAttribute("data-level").catch(() => null);
  const anyL3 = await page.locator('[data-level="3"]').count();
  check("Skill progress shows a skill demonstrated in 2+ cases", anyL3 > 0, `level-3 skills: ${anyL3}${lv ? ", opportunity=" + lv : ""}`);
  await shot(page, "skills", "Skills: levels from submitted work, each piece of evidence labelled by source.");
  await page.goto(`${BASE}/settings`);
  check("Settings shows coaching off", await appears(t(page, "coach-off")));

  // ---------- 8. Mobile layout ----------
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const state = await page.evaluate(() => localStorage.getItem("howstudio-fieldwork:v1"));
  const mp = await m.newPage();
  mp.on("pageerror", (e) => errors.push("mobile: " + e.message));
  await mp.goto(BASE);
  await mp.evaluate((s) => localStorage.setItem("howstudio-fieldwork:v1", s), state);
  for (const [route, name] of [["/", "home"], ["/learn/w2s3", "session"], ["/practice/roleplay", "roleplay"], ["/work", "work"], ["/progress", "skills"], ["/cases", "cases"]]) {
    await mp.goto(BASE + route);
    await mp.waitForTimeout(400);
    const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`Mobile ${route} has no horizontal overflow`, overflow <= 1, `overflow ${overflow}px`);
    await shot(mp, `mobile-${name}`, `Mobile 390px: ${route}`);
  }
  await m.close();
} catch (e) {
  check("Script ran to completion", false, e.message.split("\n")[0]);
  await shot(page, "error", "State when the script failed.").catch(() => {});
}

check("No browser console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();

// ---------- Review page: screenshots with a notes box each ----------
const reviewDir = path.join(ROOT, "..", "review");
mkdirSync(reviewDir, { recursive: true });
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const cards = shots
  .map((s, i) => `<section><h2>${i + 1}. ${esc(s.caption)}</h2><img src="data:image/png;base64,${readFileSync(path.join(SHOTS, s.file)).toString("base64")}" alt="${esc(s.caption)}"><textarea data-k="${s.file}" placeholder="Your notes on this screen…"></textarea></section>`)
  .join("\n");
const rows = results.map((r) => `<tr class="${r.ok ? "ok" : "bad"}"><td>${r.ok ? "PASS" : "FAIL"}</td><td>${esc(r.name)}</td><td>${esc(r.detail)}</td></tr>`).join("");
writeFileSync(
  path.join(reviewDir, "index.html"),
  `<!doctype html><meta charset="utf-8"><title>Fieldwork — screenshot review</title><style>body{font:15px/1.5 system-ui;background:#f5f1e8;color:#1c2320;max-width:1100px;margin:0 auto;padding:24px}section{background:#fff;border:1px solid #d9d2c3;border-radius:10px;padding:16px;margin:18px 0}img{max-width:100%;border:1px solid #d9d2c3}textarea{width:100%;min-height:80px;margin-top:10px;font:inherit;padding:8px;box-sizing:border-box}table{border-collapse:collapse;width:100%;background:#fff}td{border:1px solid #d9d2c3;padding:4px 8px;font-size:13px}.ok td:first-child{color:#2c6a4c;font-weight:700}.bad td:first-child{color:#b3261e;font-weight:700}button{font:inherit;padding:8px 14px;border-radius:8px;border:1px solid #1c2320;background:#1c2320;color:#fff;cursor:pointer}</style>
<h1>HOWstudio Fieldwork — screenshot review</h1><p>Generated ${new Date().toLocaleString()} by <code>npm run e2e</code>. ${results.filter((r) => r.ok).length}/${results.length} checks passed. Notes save in this browser as you type; <button onclick="dl()">Download my notes (.md)</button></p>
<table>${rows}</table>${cards}
<script>const K="fieldwork-review-notes";const n=JSON.parse(localStorage.getItem(K)||"{}");document.querySelectorAll("textarea").forEach(t=>{t.value=n[t.dataset.k]||"";t.oninput=()=>{n[t.dataset.k]=t.value;localStorage.setItem(K,JSON.stringify(n))}});function dl(){const md=[...document.querySelectorAll("section")].map(s=>"## "+s.querySelector("h2").textContent+"\\n\\n"+(s.querySelector("textarea").value||"_no notes_")).join("\\n\\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["# Fieldwork review notes\\n\\n"+md],{type:"text/markdown"}));a.download="fieldwork-review-notes.md";a.click()}</script>`,
);
writeFileSync(path.join(ROOT, "last-run.json"), JSON.stringify({ at: new Date().toISOString(), results }, null, 2));
console.log(`\n${results.length - failures}/${results.length} checks passed. Review page: review/index.html`);
process.exit(failures ? 1 : 0);
