import { NextResponse, type NextRequest } from "next/server";
import { sendMail } from "@/lib/mail";
import { redis, redisConfigured } from "@/lib/redis";
import { CODE_TRIES, CODE_TTL_MS, EMAIL, codeMatches, coffeeCodeEmail, emailId, hashCode, newCode, normEmail, proofFor } from "@/lib/scores";

/**
 * Brewbot's email check, before a coffee request reaches Vishnu.
 *   POST { email, name }        -> { ok }            sends a 6-digit code (15 minutes)
 *   POST { email, code }        -> { ok, proof }     the proof goes with the request to /api/coffee
 * Codes are stored hashed. At most 3 codes per address and 8 per IP in 10 minutes, and 5 tries
 * per code, so it can't be used to spam an inbox or guess a code.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const key = (id: string) => `brew:code:${id}`;
const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "Please send this from the site.");
  if (!redisConfigured()) return fail(503, "I can't check emails right now. Please use the contact page instead.");

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "That didn't come through. Could you try once more?");
  }
  const email = normEmail(body.email);
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "Hmm, that email doesn't look quite right.");
  const id = emailId(email);

  try {
    // step 2: check the code
    if (body.code !== undefined) {
      const code = String(body.code).trim();
      const raw = (await redis(["GET", key(id)]))[0] as string | null;
      if (!raw) return fail(400, "That code has expired. I can send a new one.");
      const stored = JSON.parse(raw) as { h: string; tries: number };
      if (!codeMatches(email, code, stored.h)) {
        const tries = stored.tries + 1;
        if (tries >= CODE_TRIES) await redis(["DEL", key(id)]);
        else await redis(["SET", key(id), JSON.stringify({ ...stored, tries }), "KEEPTTL"]);
        return fail(400, tries >= CODE_TRIES ? "Too many tries. I can send a new code." : "That code isn't right. Check the email and try again?");
      }
      await redis(["DEL", key(id)]);
      return NextResponse.json({ ok: true, proof: proofFor(email) });
    }

    // step 1: send a code
    const name = String(body.name ?? "").trim().slice(0, 80);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
    const [perMail, , perIp] = await redis(
      ["INCR", `brew:vmail:${id}`],
      ["EXPIRE", `brew:vmail:${id}`, 600, "NX"],
      ["INCR", `brew:vip:${ip}`],
      ["EXPIRE", `brew:vip:${ip}`, 600, "NX"],
    );
    if (Number(perMail) > 3) return fail(429, "I've sent a few codes already. Check your inbox (and spam), or try again in 10 minutes.");
    if (Number(perIp) > 8) return fail(429, "That's a lot of codes. Try again in a few minutes.");

    const code = newCode();
    await redis(["SET", key(id), JSON.stringify({ h: hashCode(email, code), tries: 0 }), "PX", CODE_TTL_MS]);
    const sent = await sendMail({ from: "Brewbot at vishnurprem.com <hello@vishnurprem.com>", to: email, ...coffeeCodeEmail(name.split(" ")[0], code) });
    if (!sent.ok) {
      if (process.env.NODE_ENV !== "production") {
        console.log(`[coffee] dev code for ${email}: ${code}`);
        return NextResponse.json({ ok: true, dev: true });
      }
      console.error("coffee: code email failed", sent.status, sent.detail);
      return fail(502, "I couldn't send the code just now. Could you try again?");
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("coffee: verify failed", e);
    return fail(502, "Something went wrong on my side. Could you try again?");
  }
}
