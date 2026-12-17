import { MODEL, PROVIDER, coachConfigured } from "@/lib/server/coach";

export const dynamic = "force-dynamic";

export function GET() {
  const configured = coachConfigured();
  return Response.json({ configured, provider: configured ? PROVIDER : "none", model: configured ? MODEL : "" });
}
