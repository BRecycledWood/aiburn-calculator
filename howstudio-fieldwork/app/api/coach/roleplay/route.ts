import { askJson, askText, bad, coachConfigured, readJson } from "@/lib/server/coach";

export const dynamic = "force-dynamic";

interface Body {
  action: "turn" | "debrief";
  mode: "discovery" | "pricing" | "close";
  brief: string; // buyer persona + hidden facts, built client-side from the case
  turns: { who: "me" | "buyer"; text: string }[];
}

const MODE_RULES: Record<Body["mode"], string> = {
  discovery:
    "This is a discovery call. Reveal a hidden fact ONLY when the consultant asks a specific, open question that targets it. Answer closed yes/no questions briefly without volunteering detail. If the consultant pitches a solution before understanding your process, push back. If a question is vague, ask them to be specific.",
  pricing:
    "The consultant has sent a proposal. Raise your objections one at a time (price first). Accept an answer only if it lowers your risk or ties price to the cost of your problem; if they simply discount, become more suspicious.",
  close:
    "The consultant is asking for the sale. Say yes only once they have summarized the problem, stated the price, explained how success will be measured, proposed a dated next step, and asked you directly. Otherwise ask for whatever is missing.",
};

const debriefSchema = {
  type: "object",
  additionalProperties: false,
  required: ["score", "headline", "strengths", "gaps", "tryNext"],
  properties: {
    score: { type: "integer", minimum: 0, maximum: 100 },
    headline: { type: "string" },
    strengths: { type: "array", items: { type: "object", additionalProperties: false, required: ["quote", "note"], properties: { quote: { type: "string" }, note: { type: "string" } } } },
    gaps: { type: "array", items: { type: "object", additionalProperties: false, required: ["quote", "note"], properties: { quote: { type: "string" }, note: { type: "string" } } } },
    tryNext: { type: "array", items: { type: "string" } },
  },
};

export async function POST(req: Request) {
  if (!coachConfigured()) return bad("No coaching key configured on the server.", 503);
  let body: Body;
  try {
    body = (await readJson(req)) as Body;
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Bad request");
  }
  if (!body?.brief || !Array.isArray(body.turns) || !MODE_RULES[body.mode]) return bad("Missing brief, mode or turns");
  try {
    if (body.action === "turn") {
      const system = `You are role-playing a small-business buyer in a sales training exercise. Stay in character. Reply with ONE short conversational turn (1-4 sentences), no stage directions, no coaching.\n\n${MODE_RULES[body.mode]}\n\nYOUR CHARACTER AND HIDDEN FACTS:\n${body.brief}`;
      const messages = body.turns
        .filter((t, i) => !(i === 0 && t.who === "buyer"))
        .map((t) => ({ role: t.who === "me" ? ("user" as const) : ("assistant" as const), content: t.text }));
      const opening = body.turns[0]?.who === "buyer" ? body.turns[0].text : "";
      if (!messages.length || messages[0].role !== "user") return bad("Conversation must start with your turn");
      if (opening) messages[0] = { role: "user", content: `(You opened the conversation with: "${opening}")\n\n${messages[0].content}` };
      const reply = await askText(system, messages);
      return Response.json({ reply });
    }
    const transcript = body.turns.map((t, i) => `${i}. ${t.who === "me" ? "CONSULTANT" : "BUYER"}: ${t.text}`).join("\n");
    const out = await askJson(
      `Debrief a ${body.mode} role-play. Quote the consultant's exact words in each strength and gap (the 'quote' field; empty string if not applicable). Be specific and constructive. Score 0-100.`,
      `BUYER BRIEF (hidden facts the consultant could have uncovered):\n${body.brief}\n\nTRANSCRIPT:\n${transcript}`,
      debriefSchema,
      "medium",
    );
    return Response.json({ engine: "live", ...(out as object) });
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Coaching failed", 502);
  }
}
