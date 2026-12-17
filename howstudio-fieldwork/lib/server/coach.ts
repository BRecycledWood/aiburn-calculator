import "server-only";
import Anthropic from "@anthropic-ai/sdk";

// Server-side only. The API key is read from the environment and never sent to the browser.
// With no key, every coaching feature falls back to the scripted engines in the client.

export const PROVIDER = "Anthropic";
export const MODEL = process.env.FIELDWORK_MODEL?.trim() || "claude-opus-5-5";

export function coachConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY?.trim();
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

const COACH_VOICE =
  "You are a blunt, kind coach for Brad, a solo founder who already builds apps, automations and demos with AI coding agents, and is learning to sell and deliver paid AI implementation work to small and midsize businesses. Use plain English. Explain any jargon in everyday words. Be specific and ground every point in his actual text. Never invent facts about the business that aren't in the provided material; if something is unknown, say it's unknown.";

/** Ask Claude for a JSON object matching `schema`. */
export async function askJson<T>(system: string, user: string, schema: Record<string, unknown>, effort: "low" | "medium" = "low"): Promise<T> {
  const res = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: `${COACH_VOICE}\n\n${system}`,
    messages: [{ role: "user", content: user }],
    output_config: { effort, format: { type: "json_schema", schema } },
  });
  if (res.stop_reason === "refusal") throw new Error("The coaching model declined this request. Use the scripted coach instead.");
  const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("The coaching model returned an unreadable response. Try again or use the scripted coach.");
  }
}

/** Free-text reply, used for one role-play turn. */
export async function askText(system: string, messages: { role: "user" | "assistant"; content: string }[]): Promise<string> {
  const res = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 1200,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages,
    output_config: { effort: "low" },
  });
  if (res.stop_reason === "refusal") throw new Error("The model declined this turn. Switch to scripted role-play.");
  return res.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
}

export { COACH_VOICE };

export function bad(msg: string, status = 400) {
  return Response.json({ error: msg }, { status });
}

/** Light guard: JSON body under a size cap. */
export async function readJson(req: Request, maxBytes = 60_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new Error("Request too large");
  return JSON.parse(text);
}
