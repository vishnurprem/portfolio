import { NextResponse, type NextRequest } from "next/server";
import { sendMail } from "@/lib/mail";
import { redis, redisConfigured } from "@/lib/redis";
import { CODE_TTL_MS, EMAIL, codeEmail, codeKey, emailId, hashCode, newCode, normEmail } from "@/lib/scores";

/**
 * Step 1 of saving a score: email the player a 6-digit code.
 *   POST { email, name } -> { ok }
 * The code is stored hashed for 15 minutes. At most 3 codes per address per 10 minutes and
 * 8 per IP per 10 minutes, so it can't be used to spam someone's inbox.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "Please save your score from the site.");
  if (!redisConfigured()) return fail(503, "The leaderboard isn't switched on yet.");

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "That didn't come through properly. Please try again.");
  }
  const email = normEmail(body.email);
  const name = String(body.name ?? "").trim().slice(0, 24);
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "That email doesn't look right.");

  try {
    const id = emailId(email);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
    const [perMail, , perIp] = await redis(
      ["INCR", `dpm:vmail:${id}`],
      ["EXPIRE", `dpm:vmail:${id}`, 600, "NX"],
      ["INCR", `dpm:vip:${ip}`],
      ["EXPIRE", `dpm:vip:${ip}`, 600, "NX"],
    ).then((r) => [r[0], r[1], r[2]]);
    if (Number(perMail) > 3) return fail(429, "We've sent a few codes already. Check your inbox (and spam), or try again in 10 minutes.");
    if (Number(perIp) > 8) return fail(429, "That's a lot of codes. Try again in a few minutes.");

    const code = newCode();
    await redis(["SET", codeKey(id), JSON.stringify({ h: hashCode(email, code), tries: 0 }), "PX", CODE_TTL_MS]);
    const sent = await sendMail({ to: email, ...codeEmail(name, code) });
    if (!sent.ok) {
      // local development without a mail key: print the code so the flow can be tested
      if (process.env.NODE_ENV !== "production") {
        console.log(`[scores] dev code for ${email}: ${code}`);
        return NextResponse.json({ ok: true, dev: true });
      }
      console.error("scores: code email failed", sent.status, sent.detail);
      return fail(502, "Couldn't send the code just now. Please try again.");
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("scores: verify failed", e);
    return fail(502, "Couldn't send the code just now. Please try again.");
  }
}
