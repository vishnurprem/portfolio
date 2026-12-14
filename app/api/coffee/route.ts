import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { esc, resendKey, sendMail } from "@/lib/mail";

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
const WHO = ["Founder", "Hiring for a role", "Fellow designer", "Student", "Just curious", "Something else"] as const;
const LENGTHS = [15, 30, 45];
const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

const fmt = (d: Date, tz: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(d);
const gcal = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "Please book from the site.");

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "That didn't come through. Try once more?");
  }
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  const problem = tokenOk(body.token);
  if (problem === "too-fast") return fail(429, "Whoa, speedy! Give me a second and press it again.");
  if (problem === "expired") return fail(400, "I dozed off. Refresh the page and let's go again.");
  if (problem) return fail(400, "Something got mixed up. Refresh the page and try again.");

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const who = String(body.who ?? "").trim();
  const topic = String(body.topic ?? "").trim();
  const minutes = Number(body.minutes);
  const start = new Date(String(body.start ?? ""));
  const tz = String(body.tz ?? "UTC").slice(0, 60);

  if (name.length < 2 || name.length > 80) return fail(400, "I didn't catch your name.");
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "That email looks a little off.");
  if (!(WHO as readonly string[]).includes(who)) return fail(400, "Tell me who you are first.");
  if (topic.length < 8 || topic.length > 1500) return fail(400, "Tell me a bit more about the chat (a sentence is plenty).");
  if ((topic.match(/https?:\/\/|www\./gi) || []).length > 2) return fail(400, "Two links at most, please.");
  if (!LENGTHS.includes(minutes)) return fail(400, "Pick how long the chat should be.");
  const ahead = start.getTime() - Date.now();
  if (!Number.isFinite(ahead) || ahead < 60 * 60 * 1000 || ahead > 60 * 24 * 60 * 60 * 1000) return fail(400, "Pick a time in the next few weeks.");
  let visitorTz = tz;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
  } catch {
    visitorTz = "UTC";
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (rateLimited(ip)) return fail(429, "You've booked a few already. Vishnu will be in touch!");
  if (!resendKey()) return fail(503, "My coffee machine is off right now. Please use the contact page.");

  const end = new Date(start.getTime() + minutes * 60_000);
  const ist = fmt(start, "Asia/Kolkata");
  const theirs = fmt(start, visitorTz);
  const calLink =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(`Coffee with ${name}`)}` +
    `&dates=${gcal(start)}/${gcal(end)}` +
    `&details=${encodeURIComponent(`${who}. ${topic}\n\n${email}`)}` +
    `&add=${encodeURIComponent(email)}`;

  const toVishnu = await sendMail({
    from: FROM,
    to: TO,
    replyTo: email,
    subject: `☕ Coffee request: ${name} (${who}), ${ist} IST`,
    text: `${name} would like a ${minutes}-minute 1:1.\n\nWho: ${who}\nEmail: ${email}\nWhen: ${ist} IST (their time: ${theirs}, ${visitorTz})\n\nWhat about:\n${topic}\n\nAdd to Google Calendar (invites them): ${calLink}\n\nReply to this email to confirm or suggest another time.`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">
<p style="font-size:18px;margin:0 0 12px"><strong>☕ ${esc(name)}</strong> would like a ${minutes}-minute coffee chat.</p>
<p style="margin:0 0 12px">Who: ${esc(who)}<br>Email: ${esc(email)}<br>When: <strong>${esc(ist)} IST</strong><br><span style="color:#666">Their time: ${esc(theirs)} (${esc(visitorTz)})</span></p>
<p style="margin:0 0 6px"><strong>What about</strong></p>
<p style="white-space:pre-wrap;margin:0 0 20px;padding:12px;background:#f6f6f2;border-left:3px solid #ffd43b">${esc(topic)}</p>
<p style="margin:0 0 20px"><a href="${esc(calLink)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px">Add to Google Calendar &amp; invite</a></p>
<p style="color:#666;margin:0">Reply to this email to confirm or suggest another time.</p></div>`,
  });
  if (!toVishnu.ok) {
    console.error("coffee: resend failed", toVishnu.status, toVishnu.detail);
    return fail(502, "Oops, I spilled the coffee. Please try again, or use the contact page.");
  }

  // the visitor's copy: best effort, the booking already reached Vishnu
  await sendMail({
    from: "Vishnu R Prem <hello@vishnurprem.com>",
    to: email,
    replyTo: TO,
    subject: "☕ Your coffee chat request is in",
    text: `Hi ${name},\n\nThanks for asking for a coffee chat! You asked for ${minutes} minutes on ${theirs} (${visitorTz}).\n\nI'll confirm by email, usually within a day, and send a calendar invite with a meeting link. If that time doesn't work, I'll suggest another.\n\nTalk soon,\nVishnu\nhttps://www.vishnurprem.com`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#111;max-width:520px">
<p>Hi ${esc(name)},</p>
<p>Thanks for asking for a coffee chat! ☕ You asked for <strong>${minutes} minutes</strong> on <strong>${esc(theirs)}</strong> <span style="color:#666">(${esc(visitorTz)})</span>.</p>
<p>I'll confirm by email, usually within a day, and send a calendar invite with a meeting link. If that time doesn't work, I'll suggest another.</p>
<p>Talk soon,<br>Vishnu</p>
<p style="color:#666;font-size:13px"><a href="https://www.vishnurprem.com" style="color:#666">vishnurprem.com</a></p></div>`,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
