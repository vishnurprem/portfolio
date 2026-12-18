import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { esc, resendKey } from "@/lib/mail";

/** Shared by the "Don't Pull Me" leaderboard routes: signing, email verification and the arcade emails. */

export const SITE = "https://www.vishnurprem.com";
export const BOARD = "dpm:board";
export const player = (id: string) => `dpm:player:${id}`;
export const codeKey = (id: string) => `dpm:code:${id}`;
export const CODE_TTL_MS = 15 * 60 * 1000;
export const CODE_TRIES = 5;

const secret = () => process.env.SCORES_SECRET || process.env.CONTACT_SECRET || resendKey() || "dev-only-secret";
const hmac = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** run tokens: one per game, signed */
export const signRun = (ts: string) => hmac(`scores:${ts}`);
export const checkRun = (ts: string, sig: string) => !!ts && !!sig && same(sig, signRun(ts));

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const normEmail = (e: unknown) => String(e ?? "").trim().toLowerCase();
export const emailId = (email: string) => createHash("sha256").update(email).digest("hex").slice(0, 24);

/** 6-digit code, stored hashed */
export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");
export const hashCode = (email: string, code: string) => hmac(`code:${email}:${code}`);
export const codeMatches = (email: string, code: string, stored: string) => /^\d{6}$/.test(code) && same(hashCode(email, code), stored);

/** Once an address is verified, the browser keeps this proof so the next save needs no code. */
export const proofFor = (email: string) => hmac(`verified:${email}`);
export const proofMatches = (email: string, proof: string) => !!proof && same(proof, proofFor(email));

/* ─────────────── arcade emails ───────────────
   Tables and inline styles for email clients. Press Start 2P loads where web fonts work
   (Apple Mail, iOS); everywhere else it falls back to a bold monospace, which still reads arcade. */

const PIXEL = "'Press Start 2P','Courier New',Courier,monospace";
const SANS = "Arial,Helvetica,sans-serif";
const Y = "#ffd43b", INK = "#0b0b0b", PINK = "#ff4fa3", CYAN = "#00e5ff";

function shell(opts: { preheader: string; kicker: string; body: string; footer: string; tag?: string }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light">
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet">
</head><body style="margin:0;padding:0;background:#16161a;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${opts.preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#16161a;padding:28px 12px;">
<tr><td align="center">
  <!-- the screen: black, yellow pixel frame, hard yellow shadow -->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;">
  <tr><td style="background:${INK};border:4px solid ${Y};box-shadow:8px 8px 0 ${Y};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <!-- header: my logo on the left, the game's name tag on the right -->
    <tr><td style="padding:18px 24px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td valign="middle"><a href="${SITE}" style="text-decoration:none;"><img src="${SITE}/images/brand/email-logo.png" width="96" height="71" alt="Vishnu R Prem" style="display:block;border:0;outline:none;width:96px;height:71px;"></a></td>
        <td valign="middle" align="right">
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin-left:auto;">
            <tr><td align="right"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${Y};padding:8px 10px;font-family:${PIXEL};font-size:10px;font-weight:bold;letter-spacing:1px;color:${INK};text-transform:uppercase;white-space:nowrap;">${opts.tag ?? "Don&rsquo;t Pull Me"}</td></tr></table></td></tr>
            <tr><td align="right" style="padding-top:9px;font-family:${PIXEL};font-size:9px;letter-spacing:1px;color:${Y};text-transform:uppercase;white-space:nowrap;">${opts.kicker}</td></tr>
          </table>
        </td>
      </tr></table>
    </td></tr>
    <!-- the arcade stripe -->
    <tr><td style="font-size:0;line-height:0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td height="6" style="height:6px;background:${Y};"></td><td height="6" style="height:6px;background:${PINK};"></td><td height="6" style="height:6px;background:${CYAN};"></td><td height="6" style="height:6px;background:#7b2cff;"></td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:28px 24px 8px;">${opts.body}</td></tr>
    <tr><td style="padding:20px 24px 22px;border-top:2px dashed #333;">${opts.footer}</td></tr>
    </table>
  </td></tr>
  </table>
</td></tr></table></body></html>`;
}

const button = (label: string, href: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td style="background:${Y};border:3px solid ${Y};box-shadow:4px 4px 0 #fff;">
  <a href="${href}" style="display:inline-block;padding:14px 20px;font-family:${PIXEL};font-size:11px;letter-spacing:1px;color:${INK};text-decoration:none;text-transform:uppercase;">${label}</a>
  </td></tr></table>`;

/** sign-off: my sketched face, name and site, then why they got this */
const signoff = (thanks: string, why: string) => `<table role="presentation" cellpadding="0" cellspacing="0"><tr>
  <td valign="middle" style="padding-right:14px;"><img src="${SITE}/images/brand/email-face.png" width="56" height="56" alt="" style="display:block;border:0;width:56px;height:56px;border-radius:50%;"></td>
  <td valign="middle" style="font-family:${SANS};font-size:13px;line-height:1.5;color:#cfcfcf;">
    ${thanks}<br>
    <strong style="color:#fdfdfb;">Vishnu R Prem</strong> &middot; Product Design Lead<br>
    <a href="${SITE}" style="color:${Y};text-decoration:underline;">vishnurprem.com</a>
  </td>
</tr></table>
<p style="margin:16px 0 0;font-family:${SANS};font-size:11px;line-height:1.6;color:#7a7a7a;">${why}</p>`;
const footer = signoff("Thanks for pulling my strings.", "You got this because you saved a score in Don&rsquo;t Pull Me on my portfolio. Only your name is shown on the leaderboard.");

/** the verification code, before a score is saved */
export function codeEmail(name: string, code: string) {
  const n = esc(name || "Player 1");
  const digits = code.split("").map((d) =>
    `<td style="padding:0 3px;"><div style="width:40px;height:52px;line-height:52px;text-align:center;background:#1c1c1f;border:3px solid ${CYAN};font-family:${PIXEL};font-size:22px;color:#fff;">${d}</div></td>`,
  ).join("");
  const body = `
    <p style="margin:0 0 6px;font-family:${PIXEL};font-size:10px;color:${PINK};text-transform:uppercase;letter-spacing:1px;">Player 1: ${n}</p>
    <h1 style="margin:0 0 18px;font-family:${PIXEL};font-size:20px;line-height:1.4;color:#fff;font-weight:normal;">Enter code<br>to continue</h1>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr>${digits}</tr></table>
    <p style="margin:0 0 22px;font-family:${SANS};font-size:15px;line-height:1.6;color:#cfcfcf;">Type this into the game to put your score on the leaderboard. It works for 15 minutes. If you didn&rsquo;t ask for it, ignore this email and nothing gets saved.</p>`;
  return {
    subject: `${code} is your Don't Pull Me code`,
    text: `Hey ${name || "Player 1"},\n\nYour code is ${code}\n\nType it into the game to save your score. It works for 15 minutes. If you didn't ask for it, ignore this email.\n\nVishnu R Prem\n${SITE}\n`,
    html: shell({ preheader: `Your code is ${code}`, kicker: "Verify your email", body, footer }),
  };
}

/** after a save: the score, and a proper high-score screen if it made the top 10 */
export function scoreEmail(name: string, score: number, best: number, rank: number) {
  const n = esc(name);
  const s = score.toLocaleString("en-US");
  const b = best.toLocaleString("en-US");
  const top10 = rank <= 10;
  const beatBest = score >= best;
  const subject = top10 ? `New high score! You're #${rank} on Don't Pull Me` : `You scored ${s} in Don't Pull Me`;
  const body = `
    ${top10 ? `<p style="margin:0 0 14px;font-family:${PIXEL};font-size:12px;line-height:1.6;color:${PINK};text-transform:uppercase;letter-spacing:1px;">&#9733; New high score &#9733;</p>` : ""}
    <h1 style="margin:0 0 6px;font-family:${PIXEL};font-size:16px;line-height:1.5;color:#fff;font-weight:normal;">${top10 ? `Congratulations,<br>${n}!` : `Nice run, ${n}.`}</h1>
    <p style="margin:18px 0 4px;font-family:${PIXEL};font-size:10px;color:#8a8a8a;text-transform:uppercase;letter-spacing:1px;">Score</p>
    <p style="margin:0 0 18px;font-family:${PIXEL};font-size:40px;line-height:1.2;color:${Y};text-shadow:4px 4px 0 ${PINK};">${s}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px;"><tr>
      <td style="padding:12px 16px;border:3px solid ${top10 ? Y : "#444"};font-family:${PIXEL};font-size:12px;color:${top10 ? Y : "#fff"};text-transform:uppercase;">Rank #${rank}</td>
      <td style="width:10px;"></td>
      <td style="padding:12px 16px;border:3px solid #444;font-family:${PIXEL};font-size:12px;color:#fff;text-transform:uppercase;">Best ${b}</td>
    </tr></table>
    <p style="margin:0 0 22px;font-family:${SANS};font-size:15px;line-height:1.6;color:#cfcfcf;">${
      top10
        ? `You&rsquo;re in the top 10. Your name is up on the board now, for everyone who plays to see. ${rank === 1 ? "And you&rsquo;re number one. Defend it." : "Think you can climb higher?"}`
        : beatBest ? `That&rsquo;s your best yet. The top 10 isn&rsquo;t far off.` : `Your best is still ${b}. One more round?`
    }</p>
    ${button("Play again &rarr;", `${SITE}/#play`)}`;
  return {
    subject,
    text: `Hey ${name},\n\n${top10 ? `New high score! You're #${rank} on the Don't Pull Me leaderboard.` : `You scored ${s} points in Don't Pull Me.`}\nScore: ${s} · Best: ${b} · Rank: #${rank}\n\nPlay again: ${SITE}/#play\n\nThanks for pulling my strings.\nVishnu R Prem\n${SITE}\n`,
    html: shell({ preheader: top10 ? `You're #${rank} on the leaderboard with ${s}` : `You scored ${s}`, kicker: top10 ? "&#9733; High score &#9733;" : "Game over", body, footer }),
  };
}

/** Brewbot's code: confirms the email before a coffee request reaches Vishnu */
export function coffeeCodeEmail(name: string, code: string) {
  const n = esc(name || "there");
  const digits = code.split("").map((d) =>
    `<td style="padding:0 3px;"><div style="width:40px;height:52px;line-height:52px;text-align:center;background:#1c1c1f;border:3px solid ${Y};font-family:${PIXEL};font-size:22px;color:#fff;">${d}</div></td>`,
  ).join("");
  const body = `
    <p style="margin:0 0 6px;font-family:${PIXEL};font-size:10px;color:${PINK};text-transform:uppercase;letter-spacing:1px;">Hi ${n} &#9749;</p>
    <h1 style="margin:0 0 18px;font-family:${PIXEL};font-size:18px;line-height:1.5;color:#fff;font-weight:normal;">Your Brewbot<br>code</h1>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr>${digits}</tr></table>
    <p style="margin:0 0 22px;font-family:${SANS};font-size:15px;line-height:1.6;color:#cfcfcf;">Type this into the Brewbot chat to send your coffee chat request to Vishnu. It works for 15 minutes. If you didn&rsquo;t ask for it, just ignore this email.</p>`;
  return {
    subject: `${code} is your Brewbot code`,
    text: `Hi ${name || "there"},\n\nYour Brewbot code is ${code}\n\nType it into the chat to send your coffee chat request. It works for 15 minutes. If you didn't ask for it, ignore this email.\n\nVishnu R Prem\n${SITE}\n`,
    html: shell({
      preheader: `Your code is ${code}`,
      tag: "Coffee with Vishnu",
      kicker: "Verify your email",
      body,
      footer: signoff("Talk soon.", "You got this because someone asked Brewbot for a coffee chat on vishnurprem.com with this address."),
    }),
  };
}