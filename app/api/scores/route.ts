import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { esc, resendKey, sendMail } from "@/lib/mail";
import { redis, redisConfigured } from "@/lib/redis";
import { CHIP_COOLDOWN, NAME_CHIPS, scoreFrom } from "@/components/sketch/game-engine";

/**
 * "Don't Pull Me" leaderboard.
 *
 *   GET  -> { top: [{ name, score }], token }   top 10, plus a signed run token for the next game
 *   POST { token, name, email, score, hits, chips } -> { ok, rank, best }
 *
 * Only the name is ever shown. Emails are stored privately (one entry per email, best score kept)
 * and used once per save to send the player their score.
 *
 * Anti-cheat, without pretending to be cheat-proof:
 *   - Signed, single-use run token fetched when a game starts; the score must arrive within 2 hours.
 *   - The score must add up from its parts (10 per doodle, 15 per name chip, +150 for the whole name).
 *   - Doodle hits are capped by how long the run token has existed (doodles spawn no faster than ~0.85s).
 *   - Rate limits per IP (saves) and per email address (emails sent), shared across servers via Redis.
 *   - Name rules and a small word filter.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOARD = "dpm:board";
const player = (id: string) => `dpm:player:${id}`;
const MAX_AGE_MS = 2 * 60 * 60 * 1000;
const SITE = "https://www.vishnurprem.com";

const secret = () => process.env.SCORES_SECRET || process.env.CONTACT_SECRET || resendKey() || "dev-only-secret";
const sign = (ts: string) => createHmac("sha256", secret()).update(`scores:${ts}`).digest("hex");
const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });
const off = () => fail(503, "The leaderboard isn't switched on yet.");

async function top10() {
  const flat = (await redis(["ZREVRANGE", BOARD, 0, 9, "WITHSCORES"]))[0] as string[];
  const ids: string[] = [];
  const scores: number[] = [];
  for (let i = 0; i < flat.length; i += 2) {
    ids.push(flat[i]);
    scores.push(Number(flat[i + 1]));
  }
  if (!ids.length) return [];
  const names = (await redis(...ids.map((id) => ["HGET", player(id), "name"]))) as (string | null)[];
  return ids.map((_, i) => ({ name: names[i] || "Anonymous", score: scores[i] }));
}

export async function GET() {
  const ts = Date.now().toString();
  const token = `${ts}.${sign(ts)}`;
  if (!redisConfigured()) return NextResponse.json({ top: [], token, enabled: false }, { headers: { "Cache-Control": "no-store" } });
  try {
    return NextResponse.json({ top: await top10(), token, enabled: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("scores: read failed", e);
    return NextResponse.json({ top: [], token, enabled: false }, { headers: { "Cache-Control": "no-store" } });
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME = /^[\p{L}\p{N} .'_-]{2,24}$/u;
// a short list is enough to stop the obvious; anything else can be removed by hand in Upstash
const BLOCKED = /(fuck|shit|bitch|cunt|nigg|fag|rape|porn|sex|dick|pussy|asshole|bastard|whore|slut|https?:|www\.)/i;

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "Please save your score from the site.");
  if (!redisConfigured()) return off();

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "That didn't come through properly. Please try again.");
  }

  // run token
  const token = String(body.token ?? "");
  const [ts, sig] = token.split(".");
  const expected = ts ? sign(ts) : "";
  if (!sig || sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected)))
    return fail(400, "That game couldn't be verified. Play another round to save.");
  const age = Date.now() - Number(ts);
  if (!Number.isFinite(age) || age < 0 || age > MAX_AGE_MS) return fail(400, "That game is too old to save. Play another round.");

  // fields
  const name = String(body.name ?? "").trim().replace(/\s+/g, " ");
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!NAME.test(name) || BLOCKED.test(name)) return fail(400, "Pick a name of 2–24 letters or numbers.");
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "That email doesn't look right.");

  // the score has to add up
  const score = Number(body.score), hits = Number(body.hits), chips = Number(body.chips);
  if (![score, hits, chips].every(Number.isInteger) || hits < 0 || chips < 0 || chips > NAME_CHIPS)
    return fail(400, "That score doesn't add up.");
  if (score !== scoreFrom(hits, chips)) return fail(400, "That score doesn't add up.");
  // one chip per hit, never faster than the game's cooldown
  if (chips > 2 + Math.floor(age / (CHIP_COOLDOWN * 1000))) return fail(400, "That score doesn't add up.");
  if (score <= 0) return fail(400, "Score at least one point to get on the board.");
  // 8 doodles are on screen at the start; after that one spawns at most every 0.85s of play
  if (hits > 10 + Math.floor(age / 800)) return fail(400, "That score doesn't add up.");

  try {
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
    const id = createHash("sha256").update(email).digest("hex").slice(0, 24);
    const [fresh, ipCount, , mailCount] = await redis(
      ["SET", `dpm:tok:${sig}`, "1", "NX", "PX", MAX_AGE_MS],
      ["INCR", `dpm:ip:${ip}`],
      ["EXPIRE", `dpm:ip:${ip}`, 600, "NX"],
      ["INCR", `dpm:mail:${id}`],
      ["EXPIRE", `dpm:mail:${id}`, 86400, "NX"],
    );
    if (fresh !== "OK") return fail(400, "This round is already saved. Play another to save again.");
    if (Number(ipCount) > 10) return fail(429, "That's a lot of saves. Try again in a few minutes.");

    const prev = Number((await redis(["ZSCORE", BOARD, id]))[0] ?? 0);
    const best = Math.max(prev, score);
    await redis(
      ["ZADD", BOARD, best, id],
      ["HSET", player(id), "name", name, "email", email, "best", best, "last", score, "at", new Date().toISOString()],
    );
    const rank = Number((await redis(["ZREVRANK", BOARD, id]))[0]) + 1;

    // one score email per save, at most 5 per address a day
    let emailed = false;
    if (Number(mailCount) <= 5) {
      const sent = await sendMail({ to: email, ...scoreEmail(name, score, best, rank) });
      emailed = sent.ok;
      if (!sent.ok) console.error("scores: email failed", sent.status, sent.detail);
    }

    return NextResponse.json({ ok: true, rank, best, emailed, top: await top10() });
  } catch (e) {
    console.error("scores: save failed", e);
    return fail(502, "Couldn't save just now. Please try again.");
  }
}

function scoreEmail(name: string, score: number, best: number, rank: number) {
  const n = esc(name);
  const s = score.toLocaleString("en-US");
  const b = best.toLocaleString("en-US");
  const beatBest = score >= best;
  const subject = `You scored ${s} in Don't Pull Me`;
  const text = `Hey ${name},

You scored ${s} points in Don't Pull Me.
${beatBest ? "That's your best yet." : `Your best is still ${b}.`} You're #${rank} on the leaderboard.

Think you can do better? ${SITE}/sketch

Thanks for pulling my strings.
Vishnu R Prem
${SITE}
`;
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f4f3ee;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f3ee;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fdfdfb;border:1.5px solid #111;border-radius:22px;">
<tr><td style="padding:32px 32px 8px;font-family:Georgia,'Times New Roman',serif;color:#111;">
<p style="margin:0 0 6px;font-family:'Segoe Print','Comic Sans MS',cursive;font-size:16px;color:#555;">a little mischief by Vishnu</p>
<h1 style="margin:0;font-size:30px;line-height:1.15;font-weight:normal;">Don&rsquo;t Pull Me.</h1>
</td></tr>
<tr><td style="padding:16px 32px 0;font-family:Arial,Helvetica,sans-serif;color:#111;font-size:16px;line-height:1.55;">
<p style="margin:0 0 18px;">Hey ${n},</p>
<p style="margin:0 0 6px;">You scored</p>
<p style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:56px;line-height:1;"><span style="box-shadow:inset 0 -18px 0 #ffd43b;">${s}</span> <span style="font-size:20px;">points</span></p>
<p style="margin:0 0 6px;">${beatBest ? "That&rsquo;s your best yet." : `Your best is still <strong>${b}</strong>.`}</p>
<p style="margin:0 0 24px;">You&rsquo;re <strong>#${rank}</strong> on the leaderboard.</p>
<p style="margin:0 0 28px;"><a href="${SITE}/sketch" style="display:inline-block;background:#111;color:#fdfdfb;text-decoration:none;padding:13px 24px;border-radius:999px;font-size:15px;">Play again &nbsp;&#8599;</a></p>
</td></tr>
<tr><td style="padding:0 32px 28px;font-family:Arial,Helvetica,sans-serif;color:#555;font-size:13px;line-height:1.5;border-top:1px dashed #cfcdc4;">
<p style="margin:18px 0 0;">Thanks for pulling my strings.<br><span style="color:#111;">Vishnu R Prem</span> &middot; <a href="${SITE}" style="color:#111;">vishnurprem.com</a></p>
<p style="margin:12px 0 0;font-size:12px;">You got this because you saved a score on my portfolio. Your email isn&rsquo;t shown on the leaderboard.</p>
</td></tr>
</table>
</td></tr></table></body></html>`;
  return { subject, text, html };
}
