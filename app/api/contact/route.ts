import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Contact form endpoint. Mail goes out through Resend's HTTP API.
 *
 * Environment (set on Vercel, never sent to the browser):
 *   RESEND_API_KEY  required to send (also read as "resendkey", the name used on Vercel)
 *   CONTACT_TO      where messages land (defaults to Vishnu's inbox)
 *   CONTACT_FROM    sender; defaults to Resend's shared address, which works
 *                   before a domain is verified
 *   CONTACT_SECRET  signs the form's time token (falls back to the API key)
 *
 * Spam protection without a captcha. Each check is invisible to people:
 *   1. Honeypot: a hidden "website" field. Bots fill it; we drop the message
 *      but answer "sent", so they learn nothing.
 *   2. Signed time token from GET: the form must be at least 4 seconds old
 *      and at most 2 hours old, and the signature must match. Bots that post
 *      straight to the endpoint, or replay an old token, are rejected.
 *   3. Origin check: the POST must come from this site.
 *   4. Rate limit: 3 messages per 10 minutes per IP (per server instance).
 *   5. Content rules: valid fields, and at most 2 links in the message.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TO = process.env.CONTACT_TO || "vishnurprem@gmail.com";
const FROM = process.env.CONTACT_FROM || "Portfolio contact <onboarding@resend.dev>";
const MIN_AGE_MS = 4_000;
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

/** The Resend key, under either name it may be saved as on Vercel. */
const resendKey = () =>
  process.env.RESEND_API_KEY || process.env.resendkey || process.env.RESENDKEY || process.env.RESEND_KEY;
const secret = () => process.env.CONTACT_SECRET || resendKey() || "dev-only-secret";
const sign = (ts: string) => createHmac("sha256", secret()).update(`contact:${ts}`).digest("hex");

/** GET hands out a fresh token: "<timestamp>.<signature>". */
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
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 3;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{7,20}$/;
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  // 3. origin
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "Please send the form from the site.");

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "That didn't come through properly. Please try again.");
  }

  // 1. honeypot: pretend it worked
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  // 2. time token
  const tokenProblem = tokenOk(body.token);
  if (tokenProblem === "too-fast") return fail(429, "That was quick! Give it a few seconds and send again.");
  if (tokenProblem === "expired") return fail(400, "This page has been open a while. Refresh it and send again.");
  if (tokenProblem) return fail(400, "Please refresh the page and try again.");

  // 5. fields
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const message = String(body.message ?? "").trim();
  if (name.length < 2 || name.length > 80) return fail(400, "Please add your name.");
  if (!EMAIL.test(email) || email.length > 120) return fail(400, "That email doesn't look right.");
  if (!PHONE.test(phone)) return fail(400, "That phone number doesn't look right.");
  if (message.length < 10) return fail(400, "Tell me a little more. At least a sentence.");
  if (message.length > 3000) return fail(400, "That's a long one. Please keep it under 3,000 characters.");
  if ((message.match(/https?:\/\/|www\./gi) || []).length > 2) return fail(400, "Please keep it to two links or fewer.");

  // 4. rate limit (only well-formed messages count, so typos never lock anyone out)
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (rateLimited(ip)) return fail(429, "You've sent a few already. Please try again in a little while.");

  const key = resendKey();
  if (!key) return fail(503, "The form isn't switched on yet. Please reach me on LinkedIn for now.");

  const text = `New message from your portfolio\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\n\n${message}\n`;
  const html = `<p><strong>New message from your portfolio</strong></p>
<p>Name: ${esc(name)}<br>Email: ${esc(email)}<br>Phone: ${esc(phone)}</p>
<p style="white-space:pre-wrap">${esc(message)}</p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: email,
      subject: `Portfolio: ${name}`.slice(0, 120),
      text,
      html,
    }),
  });
  if (!res.ok) {
    console.error("contact: resend failed", res.status, await res.text().catch(() => ""));
    return fail(502, "Something went wrong on my side. Please try again, or reach me on LinkedIn.");
  }
  return NextResponse.json({ ok: true });
}
