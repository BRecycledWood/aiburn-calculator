import { askText, bad, coachConfigured, COACH_VOICE, readJson } from "@/lib/server/coach";

export const dynamic = "force-dynamic";

interface Body {
  context: string; // deliverable text, rubric, scripted check results, case summary
  turns: { who: "me" | "coach"; text: string }[];
}

export async function POST(req: Request) {
  if (!coachConfigured()) return bad("No coaching key configured on the server.", 503);
  let body: Body;
  try {
    body = (await readJson(req)) as Body;
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Bad request");
  }
  if (!body?.context || !Array.isArray(body.turns)) return bad("Missing context or turns");
  const myTurns = body.turns.filter((t) => t.who === "me").length;
  const stage =
    myTurns === 0
      ? "Open by asking what he's trying to achieve with this deliverable: who reads it and what they should do next. One short paragraph."
      : myTurns === 1
        ? "Reflect his goal in one sentence. Then challenge ONE weak assumption, quoting his exact text and naming the rubric criterion it affects. End with a question."
        : "Respond to his answer briefly, then give ONE concrete revision to make (what to change, in which field, with example wording) and the evidence that would settle the question. Close the session.";
  const system = `${COACH_VOICE}\n\nYou are running office hours on a saved deliverable. Ground everything in the submission and rubric below. ${stage}\n\nCONTEXT:\n${body.context}`;
  const messages = body.turns.length
    ? body.turns.map((t) => ({ role: t.who === "me" ? ("user" as const) : ("assistant" as const), content: t.text }))
    : [{ role: "user" as const, content: "Start office hours." }];
  if (messages[0].role !== "user") messages.unshift({ role: "user", content: "Start office hours." });
  try {
    return Response.json({ reply: await askText(system, messages) });
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Coaching failed", 502);
  }
}
