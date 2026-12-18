import { NextResponse, type NextRequest } from "next/server";
import { sendMail } from "@/lib/mail";
import { redis, redisConfigured } from "@/lib/redis";
import { CHIP_COOLDOWN, MIN_SPAWN, NAME_CHIPS, scoreFrom } from "@/components/sketch/game-engine";
import {
  BOARD, CODE_TRIES, EMAIL, checkRun, codeKey, codeMatches, emailId, normEmail, player, proofFor, proofMatches, scoreEmail, signRun,
} from "@/lib/scores";

/**
 * "Don't Pull Me" leaderboard.
 *
 *   GET  -> { top: [{ name, score }], token }   top 10, plus a signed run token for the next game
 *   POST { token, name, email, score, hits, golds, heads, chips, code?, proof? } -> { ok, rank, best, proof }
 *
 * Only the name is ever shown. Emails are stored privately (one entry per email, best score kept)
 * and used once per save to send the player their score.
 *
 * Every save needs a verified email: either the 6-digit code from /api/scores/verify, or the proof
 * the browser was given the last time that address was verified. That keeps junk names and
 * made-up addresses off the board.
 *
 * Anti-cheat, without pretending to be cheat-proof:
 *   - Signed, single-use run token fetched when a game starts; the score must arrive within 2 hours.
 *   - The score must add up from its parts (doodles, colour doodles, heads, name chips, name bonus).
 *   - Doodle hits are capped by how long the run token has existed (doodles spawn no faster than MIN_SPAWN).
 *   - Rate limits per IP (saves) and per email address (emails sent), shared across servers via Redis.
 *   - Name rules and a small word filter.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_AGE_MS = 2 * 60 * 60 * 1000;
const fail = (status: number, error: string, extra: Record<string, unknown> = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });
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
  const token = `${ts}.${signRun(ts)}`;
  if (!redisConfigured()) return NextResponse.json({ top: [], token, enabled: false }, { headers: { "Cache-Control": "no-store" } });
  try {
    return NextResponse.json({ top: await top10(), token, enabled: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("scores: read failed", e);
    return NextResponse.json({ top: [], token, enabled: false }, { headers: { "Cache-Control": "no-store" } });
  }
}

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
  const [ts, sig] = String(body.token ?? "").split(".");
  if (!checkRun(ts, sig)) return fail(400, "That game couldn't be verified. Play another round to save.");
  const age = Date.now() - Number(ts);
  if (!Number.isFinite(age) || age < 0 || age > MAX_AGE_MS) return fail(400, "That game is too old to save. Play another round.");

  // fields
  const name = String(body.name ?? "").trim().replace(/\s+/g, " ");
  const email = normEmail(body.email);
  if (!NAME.test(name) || BLOCKED.test(name)) return fail(400, "Pick a name of 2–24 letters or numbers.");
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "That email doesn't look right.");

  // the score has to add up
  const score = Number(body.score), hits = Number(body.hits), chips = Number(body.chips);
  const golds = Number(body.golds ?? 0), heads = Number(body.heads ?? 0);
  if (![score, hits, chips, golds, heads].every(Number.isInteger) || [hits, chips, golds, heads].some((n) => n < 0) || chips > NAME_CHIPS)
    return fail(400, "That score doesn't add up.");
  if (score !== scoreFrom(hits, chips, golds, heads)) return fail(400, "That score doesn't add up.");
  // one chip per hit, never faster than the game's cooldown
  if (chips > 2 + Math.floor(age / (CHIP_COOLDOWN * 1000))) return fail(400, "That score doesn't add up.");
  if (score <= 0) return fail(400, "Score at least one point to get on the board.");
  // 8 doodles are on screen at the start; after that one spawns at most every MIN_SPAWN seconds
  if (hits + golds + heads > 10 + Math.floor(age / (MIN_SPAWN * 1000))) return fail(400, "That score doesn't add up.");

  try {
    const id = emailId(email);

    // the email has to be verified: a fresh code, or this browser's proof from an earlier code
    const code = String(body.code ?? "").trim();
    const proof = String(body.proof ?? "");
    if (!proofMatches(email, proof)) {
      if (!code) return fail(400, "Verify your email to save.", { needCode: true });
      const raw = (await redis(["GET", codeKey(id)]))[0] as string | null;
      if (!raw) return fail(400, "That code has expired. Send a new one.", { needCode: true });
      const stored = JSON.parse(raw) as { h: string; tries: number };
      if (!codeMatches(email, code, stored.h)) {
        const tries = stored.tries + 1;
        if (tries >= CODE_TRIES) await redis(["DEL", codeKey(id)]);
        else await redis(["SET", codeKey(id), JSON.stringify({ ...stored, tries }), "KEEPTTL"]);
        return fail(400, tries >= CODE_TRIES ? "Too many wrong codes. Send a new one." : "That code isn't right. Check the email and try again.", { needCode: true });
      }
      await redis(["DEL", codeKey(id)]);
    }

    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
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
      ["HSET", player(id), "name", name, "email", email, "best", best, "last", score, "verified", "1", "at", new Date().toISOString()],
    );
    const rank = Number((await redis(["ZREVRANK", BOARD, id]))[0]) + 1;

    // one score email per save, at most 5 per address a day; a top-10 finish gets the high-score version
    let emailed = false;
    if (Number(mailCount) <= 5) {
      const sent = await sendMail({ to: email, ...scoreEmail(name, score, best, rank) });
      emailed = sent.ok;
      if (!sent.ok) console.error("scores: email failed", sent.status, sent.detail);
    }

    return NextResponse.json({ ok: true, rank, best, emailed, proof: proofFor(email), top: await top10() });
  } catch (e) {
    console.error("scores: save failed", e);
    return fail(502, "Couldn't save just now. Please try again.");
  }
}
