import { NextResponse, type NextRequest } from "next/server";
import { checkEmail } from "@/lib/email-check";

/**
 * Brewbot's email check, without a code: POST { email } -> { ok } or { ok: false, error }.
 * Catches typos, placeholders, throwaway inboxes and domains that can't receive mail (lib/email-check.ts).
 * /api/coffee runs the same check again, so skipping this call doesn't get around it.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return NextResponse.json({ ok: false, error: "Please send this from the site." }, { status: 403 });
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "That didn't come through. Could you try once more?" }, { status: 400 });
  }
  const result = await checkEmail(body.email);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
