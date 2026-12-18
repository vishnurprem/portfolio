import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { esc, resendKey, sendMail } from "@/lib/mail";
import { redisConfigured } from "@/lib/redis";
import { normEmail, proofMatches } from "@/lib/scores";

/**
 * "Coffee with Vishnu": the booking bot posts a 1:1 request here.
 * Vishnu gets the request (reply goes straight to the visitor, with a one-click
 * Google Calendar link); the visitor gets a short "request received" note.
 * Same invisible spam checks as the contact form: honeypot, signed time token,
 * origin check, rate limit and field rules.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TO = process.env.CONTACT_TO || "vishnurprem@gmail.com";
const FROM = "Brewbot at vishnurprem.com <hello@vishnurprem.com>";
const MIN_AGE_MS = 8_000;
const MAX_AGE_MS = 3 * 60 * 60 * 1000;

const secret = () => process.env.CONTACT_SECRET || resendKey() || "dev-only-secret";
const sign = (ts: string) => createHmac("sha256", secret()).update(`coffee:${ts}`).digest("hex");

export function GET() {
  const ts = Date.now().toString();
  return NextResponse.json({ token: `${ts}.${sign(ts)}` }, { headers: { "Cache-Control": "no-store" } });
}

function tokenOk(token: unknown) {
  if (typeof token !== "string" || !token.includes(".")) return "missing";
  const [ts, sig] = token.split(".");
  const expected = sign(ts);
  if (!sig || sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return "forged";
  const age = Date.now() - Number(ts);
  if (!Number.isFinite(age) || age < MIN_AGE_MS) return "too-fast";
  if (age > MAX_AGE_MS) return "expired";
  return null;
}

const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 30 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 3;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{7,20}$/;
const WHO = ["Founder", "Hiring", "Fellow designer", "Student", "Just saying hi", "Something else"];
const MODES: Record<string, string> = { video: "Video call", phone: "Phone call", "in-person": "Meet in person", email: "Email first" };
const PARTS: Record<string, string> = { morning: "morning", afternoon: "afternoon", evening: "evening", any: "any time" };
const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

const fmt = (d: Date, tz: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(d);
const gcal = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const day = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "Please send this from the site.");

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "That didn't come through. Could you try once more?");
  }
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  const problem = tokenOk(body.token);
  if (problem === "too-fast") return fail(429, "Oh, that was quick! Give it a second and press send again.");
  if (problem === "expired") return fail(400, "I dozed off for a bit. Refresh the page and we'll start again.");
  if (problem) return fail(400, "Something got mixed up. Refresh the page and try again.");

  const str = (k: string, max = 200) => String(body[k] ?? "").trim().slice(0, max);
  const name = str("name", 80), email = str("email", 120), who = str("who"), topic = str("topic", 1500);
  const mode = str("mode"), phone = str("phone", 30), city = str("city", 80), dayIso = str("day", 10), part = str("part");
  let tz = str("tz", 60) || "UTC";
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch { tz = "UTC"; }

  if (name.length < 2) return fail(400, "I didn't quite catch your name.");
  if (!EMAIL.test(email)) return fail(400, "That email doesn't look quite right.");
  // the email has to be verified with Brewbot's code (/api/coffee/verify) before the request goes out
  if (redisConfigured() && !proofMatches(normEmail(email), String(body.proof ?? ""))) return fail(400, "Let's confirm your email first. I'll send you a code.");
  if (!WHO.includes(who)) return fail(400, "Tell me a little about who you are first.");
  if (topic.length < 8) return fail(400, "Tell me a bit about what you'd like to talk about.");
  if ((topic.match(/https?:\/\/|www\./gi) || []).length > 2) return fail(400, "Two links at most, please.");
  if (!MODES[mode]) return fail(400, "Choose how you'd like to meet.");
  if (mode === "phone" && !PHONE.test(phone)) return fail(400, "That phone number doesn't look quite right.");
  if (mode === "in-person" && city.length < 2) return fail(400, "Which city are you in?");
  const flexible = dayIso === "flexible";
  if (!flexible && (!/^\d{4}-\d{2}-\d{2}$/.test(dayIso) || !PARTS[part])) return fail(400, "Pick a day that suits you.");

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (rateLimited(ip)) return fail(429, "You've sent a few already. Vishnu will be in touch soon!");
  if (!resendKey()) return fail(503, "I can't send messages right now. Please use the contact page instead.");

  const how = mode === "phone" ? `Phone call, ${phone}` : mode === "in-person" ? `In person, ${city}` : mode === "email" ? "Email first (they'd like to start over email)" : "Video call (send a Meet link)";
  const theirWhen = flexible ? "Flexible, suggest a few times" : `${day(dayIso)}, ${PARTS[part]} (their time, ${tz})`;
  const start = new Date(str("start", 40));
  const hasStart = !flexible && Number.isFinite(start.getTime());
  const istHint = hasStart ? `${fmt(start, "Asia/Kolkata")} IST is roughly the middle of that` : "";
  const calLink = hasStart
    ? "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      `&text=${encodeURIComponent(`Coffee with ${name}`)}` +
      `&dates=${gcal(start)}/${gcal(new Date(start.getTime() + 30 * 60_000))}` +
      `&details=${encodeURIComponent(`${who}. ${topic}\n\n${how}\n${email}`)}` +
      `&add=${encodeURIComponent(email)}`
    : "";

  const toVishnu = await sendMail({
    from: FROM,
    to: TO,
    replyTo: email,
    subject: `☕ Coffee chat: ${name} (${who}), ${MODES[mode].toLowerCase()}`,
    text: `${name} would like a coffee chat.\n\nWho: ${who}\nEmail: ${email}\nHow: ${how}\nWhen: ${theirWhen}${istHint ? `\n${istHint}` : ""}\n\nWhat about:\n${topic}\n\n${calLink ? `Add to Google Calendar (adjust the time first): ${calLink}\n\n` : ""}Reply to this email to settle the time.`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">
<p style="font-size:18px;margin:0 0 12px"><strong>☕ ${esc(name)}</strong> would like a coffee chat.</p>
<p style="margin:0 0 12px">Who: ${esc(who)}<br>Email: ${esc(email)}<br>How: <strong>${esc(how)}</strong><br>When: <strong>${esc(theirWhen)}</strong>${istHint ? `<br><span style="color:#666">${esc(istHint)}</span>` : ""}</p>
<p style="margin:0 0 6px"><strong>What about</strong></p>
<p style="white-space:pre-wrap;margin:0 0 20px;padding:12px;background:#f6f6f2;border-left:3px solid #ffd43b">${esc(topic)}</p>
${calLink ? `<p style="margin:0 0 20px"><a href="${esc(calLink)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px">Add to Google Calendar</a> <span style="color:#666;font-size:13px">(adjust the time before saving)</span></p>` : ""}
<p style="color:#666;margin:0">Reply to this email to settle the time.</p></div>`,
  });
  if (!toVishnu.ok) {
    console.error("coffee: resend failed", toVishnu.status, toVishnu.detail);
    return fail(502, "Oops, that didn't go through. Please try again, or use the contact page.");
  }

  const first = name.split(" ")[0];
  await sendMail({
    from: "Vishnu R Prem <hello@vishnurprem.com>",
    to: email,
    replyTo: TO,
    subject: "☕ Thanks, your coffee chat request is in",
    text: `Hi ${first},\n\nThank you for reaching out! I've got your note and I'm looking forward to it.\n\nHow: ${MODES[mode]}${mode === "in-person" ? ` (${city})` : ""}\nWhen: ${flexible ? "you're flexible, so I'll suggest a few times in your time zone" : `${day(dayIso)}, ${PARTS[part]} your time`}\n\nI'll write back within a day or so to settle the exact time${mode === "video" ? " and send a meeting link" : ""}. If anything changes, just reply to this email.\n\nWarmly,\nVishnu\nhttps://www.vishnurprem.com`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#111;max-width:520px">
<p>Hi ${esc(first)},</p>
<p>Thank you for reaching out! I've got your note and I'm looking forward to it. ☕</p>
<p style="padding:12px;background:#f6f6f2;border-left:3px solid #ffd43b">How: ${esc(MODES[mode])}${mode === "in-person" ? ` (${esc(city)})` : ""}<br>When: ${flexible ? "you're flexible, so I'll suggest a few times in your time zone" : `${esc(day(dayIso))}, ${PARTS[part]} your time`}</p>
<p>I'll write back within a day or so to settle the exact time${mode === "video" ? " and send a meeting link" : ""}. If anything changes, just reply to this email.</p>
<p>Warmly,<br>Vishnu</p>
<p style="color:#666;font-size:13px"><a href="https://www.vishnurprem.com" style="color:#666">vishnurprem.com</a></p></div>`,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
