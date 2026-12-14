/**
 * Sends mail through Resend's HTTP API from the verified vishnurprem.com domain.
 *
 * Environment (Vercel):
 *   RESEND_API_KEY  (also read as "resendkey", the name used on Vercel)
 *   CONTACT_FROM    optional sender override
 */

export const resendKey = () =>
  process.env.RESEND_API_KEY || process.env.resendkey || process.env.RESENDKEY || process.env.RESEND_KEY;

export const DEFAULT_FROM = "Vishnu R Prem <hello@vishnurprem.com>";

export async function sendMail(mail: {
  to: string;
  subject: string;
  text: string;
  html: string;
  from?: string;
  replyTo?: string;
}) {
  const key = resendKey();
  if (!key) return { ok: false as const, status: 503, detail: "no key" };
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: mail.from || process.env.CONTACT_FROM || DEFAULT_FROM,
      to: [mail.to],
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      subject: mail.subject.slice(0, 140),
      text: mail.text,
      html: mail.html,
    }),
  });
  if (!res.ok) return { ok: false as const, status: res.status, detail: await res.text().catch(() => "") };
  return { ok: true as const };
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
