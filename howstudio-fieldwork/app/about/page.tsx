import Link from "next/link";
import { WEEK_TITLES } from "@/content/sessions";

export default function About() {
  return (
    <div className="prose" data-testid="about">
      <div className="eyebrow">About this curriculum</div>
      <h1>How Fieldwork is put together</h1>

      <h2>What it is</h2>
      <p>
        A private, four-week practice program for turning app-building, automation, demo and AI-coding-agent skills into paid implementation work for small and midsize businesses. Twelve sessions, three a week, 20–30 minutes each. Every session runs the same loop: one idea with a worked example → a decision before you see the answer → one reusable deliverable → rubric review → revise and export → one field assignment.
      </p>
      <ul>
        {[1, 2, 3, 4].map((n) => (
          <li key={n}><strong>Week {n}: {WEEK_TITLES[n].title}.</strong> {WEEK_TITLES[n].outcome}</li>
        ))}
      </ul>

      <h2>Reference material — labelled</h2>
      <div className="callout orange">
        <p><strong>Public claims, not checked.</strong> Playmakers (playmakersai.com) is used only as a public reference for what an AI-agency training program usually covers. This build couldn&apos;t load the site (the host was blocked), so the notes below come from a screenshot of the landing page you shared in December 2026, plus your earlier summary.</p>
        <p><strong>What the landing page claims (from the screenshot):</strong></p>
        <ul>
          <li>Promise: start your own AI implementation and automation agency, find clients, deliver results, and charge $500–$5K per month.</li>
          <li>Curriculum headings: find and close high-value clients (spot businesses that need AI, write proposals, close at premium prices); deliver $500–$5K/month services (implementation frameworks); build and scale the agency (systems and processes from first client to full agency).</li>
          <li>Support: 3–5 live expert calls per week.</li>
          <li>Market claim: 400 million small businesses worldwide, all of which need AI solutions.</li>
          <li>Sign-up is through a booked strategy call or an inquiry form. Prices aren&apos;t on the page.</li>
          <li>It mentions LazyBooks, bookkeeping software built by the same team.</li>
        </ul>
        <p><strong>Still unconfirmed:</strong> templates, technical tutorials and a first-client challenge (from your summary) don&apos;t appear on that page. They may be inside the program. Nothing here was checked against the paid content, and nothing was taken from it.</p>
        <p>No Playmakers text, structure, branding or materials were copied. The curriculum, cases, rubrics and visual design here are original.</p>
      </div>

      <h3>Where Fieldwork deliberately differs</h3>
      <ul>
        <li><strong>Not every business needs AI.</strong> Two sample cases are designed so the right answer is a simpler workflow, or no pilot at all. Weeks 1 and 3 test whether AI earns its place.</li>
        <li><strong>Pilot first, retainer second.</strong> You sell a small, priced pilot with an acceptance test. A monthly fee comes up only in Week 4, and only when there&apos;s ongoing work to cover. You don&apos;t open with a $500–$5K/month retainer.</li>
        <li><strong>Evidence over market size.</strong> Opportunities are sized from one business&apos;s own baseline and cost, not from how many small businesses exist.</li>
        <li><strong>No live calls.</strong> Office hours and buyer role-play are self-paced stand-ins, with optional AI coaching. They don&apos;t replace a human expert.</li>
        <li><strong>Not covered yet:</strong> growing from one client into an agency (hiring, delivery systems, pipeline). The four weeks end at one client&apos;s handoff and support decision.</li>
      </ul>

      <h2>Design choices — labelled</h2>
      <ul>
        <li><strong>Organized by problem pattern, not industry:</strong> incomplete intake, missed follow-ups, slow handoffs, repetitive questions, manual reporting. The same session runs against any case.</li>
        <li><strong>Judgment cases on purpose:</strong> one sample case where a simpler workflow beats an AI pilot, and one where a pilot isn&apos;t worth selling. Saying no is a skill.</li>
        <li><strong>Three kinds of feedback, never mixed:</strong> rules-based checks (deterministic, not AI), your self-assessment, and optional AI review. Skill progress records which one produced the evidence.</li>
        <li><strong>Assumptions stay visible:</strong> unknowns from your case become open questions; assumptions carry a confidence level and follow you into pricing, delivery and evaluation.</li>
        <li><strong>Drafts only:</strong> outreach exercises produce drafts. Nothing in the app sends email or messages to anyone.</li>
        <li><strong>Sample data is synthetic.</strong> The distributor case is inspired by real-world sample-request work but uses fictional companies, people and numbers.</li>
        <li><strong>Look:</strong> a field-notebook style (paper, ink, green and orange), system fonts so it works offline. Deliberately unlike typical agency-course sites.</li>
      </ul>

      <h2>Editing content</h2>
      <p>Curriculum lives in <code>content/sessions/</code>; cases in <code>content/cases/</code>; skills and patterns in <code>content/skills.ts</code>. They&apos;re plain typed data, separate from the UI. <code>npm test</code> validates them. See the README.</p>
      <p><Link href="/">Back to today</Link></p>
    </div>
  );
}
