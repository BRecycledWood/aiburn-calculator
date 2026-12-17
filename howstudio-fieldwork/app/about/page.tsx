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
        <p><strong>Public claims, not verified.</strong> Playmakers (playmakersai.com, /book) was used only as a public reference point for what an AI-agency training program typically covers. The pages could not be fetched from this build environment (the host was blocked), so nothing here was checked against the live site.</p>
        <p>What was used comes from your summary: Playmakers advertises training on finding clients, writing proposals, closing deals, implementing AI automations and running an agency, plus live expert calls. Public descriptions mention templates, technical tutorials and a first-client challenge.</p>
        <p>No Playmakers text, structure, branding or materials were copied. The curriculum, cases, rubrics and visual design here are original.</p>
      </div>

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
