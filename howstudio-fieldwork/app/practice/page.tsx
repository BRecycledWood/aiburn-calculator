"use client";

import Link from "next/link";
import { Loading, useStore } from "@/components/Store";
import { useCoachStatus } from "@/components/useCoach";

export default function Practice() {
  const { state, ready, activeCase } = useStore();
  const coach = useCoachStatus();
  if (!ready) return <Loading />;
  return (
    <div data-testid="practice">
      <div className="eyebrow">Practice</div>
      <h1>Rehearse before it&apos;s real</h1>
      <p className="lede">
        Both modes use your active case{activeCase ? <> — <strong>{activeCase.name}</strong></> : ""}.{" "}
        {coach?.configured ? `Live AI coaching is available (${coach.model}); you confirm every send.` : "No coaching key is configured, so both run as clearly labelled scripted practice."}
      </p>
      <div className="grid two">
        <section className="card">
          <h2>Buyer role-play</h2>
          <p>Run a discovery call, handle pricing pushback, or ask for the sale. One turn at a time. The buyer only reveals details when you ask good questions. The debrief quotes your words.</p>
          <Link className="btn" href="/practice/roleplay" data-testid="go-roleplay">Start a role-play</Link>
          <p className="tiny muted" style={{ marginTop: 10 }}>{state.roleplays.filter((r) => r.debrief).length} finished so far.</p>
        </section>
        <section className="card">
          <h2>Office hours</h2>
          <p>Bring a saved deliverable. The coach asks what you&apos;re trying to achieve, challenges one weak assumption, and gives you one concrete revision — grounded in your submission and the rubric.</p>
          <Link className="btn" href="/practice/office-hours" data-testid="go-office-hours">Open office hours</Link>
          <p className="tiny muted" style={{ marginTop: 10 }}>{state.officeHours.length} sessions so far.</p>
        </section>
      </div>
    </div>
  );
}
