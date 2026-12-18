import { promises as dns } from "node:dns";

/**
 * Brewbot's email check, without a code: is this an address a real person would give?
 *  - looks like an email
 *  - not an obvious fake (test@test.com, asdf@..., example.com)
 *  - not a throwaway inbox (mailinator, 10minutemail...)
 *  - the domain can actually receive mail (MX record, or an A record as the fallback)
 *  - common typos get a "did you mean" (gmial.com -> gmail.com)
 * If DNS is slow or down we let the address through: a hiccup shouldn't block a real person.
 */

export type EmailCheck = { ok: true } | { ok: false; error: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DISPOSABLE = new Set([
  "mailinator.com", "mailinator.net", "10minutemail.com", "10minutemail.net", "guerrillamail.com", "guerrillamail.net",
  "guerrillamail.org", "guerrillamailblock.com", "sharklasers.com", "grr.la", "pokemail.net", "spam4.me", "yopmail.com",
  "yopmail.net", "yopmail.fr", "tempmail.com", "temp-mail.org", "temp-mail.io", "tempmail.net", "tempmailo.com",
  "tempr.email", "tempinbox.com", "throwawaymail.com", "trashmail.com", "trashmail.de", "trashmail.net", "getnada.com",
  "nada.email", "dispostable.com", "maildrop.cc", "mailnesia.com", "mintemail.com", "mohmal.com", "fakeinbox.com",
  "fakemail.net", "emailondeck.com", "getairmail.com", "mailcatch.com", "mytemp.email", "burnermail.io", "spamgourmet.com",
  "mailpoof.com", "moakt.com", "emailfake.com", "inboxkitten.com", "1secmail.com", "1secmail.net", "1secmail.org",
  "dropmail.me", "mail.tm", "mailsac.com", "tmail.ws", "tmpmail.org", "tmpmail.net", "spambox.us", "discard.email",
  "harakirimail.com", "jetable.org", "anonbox.net", "mailforspam.com", "spamdecoy.net", "trbvm.com", "linshiyouxiang.net",
  "byom.de", "33mail.com", "wegwerfmail.de", "einrot.com", "cuvox.de", "armyspy.com", "dayrep.com", "fleckens.hu",
  "gustr.com", "jourrapide.com", "rhyta.com", "superrito.com", "teleworm.us", "mvrht.net", "emltmp.com", "minuteinbox.com",
]);

/** made-up domains and placeholder addresses */
const FAKE_DOMAINS = new Set([
  "example.com", "example.org", "example.net", "test.com", "test.org", "test.net", "testing.com", "domain.com",
  "mail.com.com", "abc.com", "xyz.com", "asdf.com", "qwerty.com", "fake.com", "fakeemail.com", "noemail.com",
  "nomail.com", "none.com", "null.com", "localhost", "invalid.com", "company.com", "yourcompany.com", "website.com",
]);
const FAKE_LOCAL = /^(test|testing|tester|asdf+|qwerty|abc|abcd|xyz|fake|spam|noreply|no-reply|none|null|nobody|foo|bar|foobar|sample|demo|aaa+|xxx+|123+|1234\d*)$/i;

const TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com",
  "gmaill.com": "gmail.com", "gnail.com": "gmail.com", "gmail.cm": "gmail.com", "gmal.com": "gmail.com", "gmail.om": "gmail.com",
  "hotmal.com": "hotmail.com", "hotmial.com": "hotmail.com", "hotmail.co": "hotmail.com", "hotmail.con": "hotmail.com",
  "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.co": "yahoo.com", "yahoo.con": "yahoo.com",
  "outlok.com": "outlook.com", "outllok.com": "outlook.com", "outlook.co": "outlook.com", "outlook.con": "outlook.com",
  "iclod.com": "icloud.com", "icloud.co": "icloud.com", "icoud.com": "icloud.com",
};

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);

/** "no" only when DNS clearly says the domain doesn't exist or has nowhere to deliver mail */
async function canReceiveMail(domain: string): Promise<boolean> {
  const missing = (e: unknown) => ["ENOTFOUND", "ENODATA", "NXDOMAIN"].includes((e as { code?: string })?.code ?? "");
  try {
    const mx = await withTimeout(dns.resolveMx(domain), 2500);
    if (mx.some((r) => r.exchange && r.exchange !== ".")) return true;
    return false; // a "null MX": the domain says it takes no mail
  } catch (e) {
    if (!missing(e)) return true; // timeout or DNS trouble: don't block a real person
  }
  try {
    const a = await withTimeout(dns.resolve4(domain), 2500);
    return a.length > 0;
  } catch (e) {
    return !missing(e);
  }
}

export async function checkEmail(raw: unknown): Promise<EmailCheck> {
  const email = String(raw ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 120) return { ok: false, error: "Hmm, that email doesn't look quite right." };
  const [local, domain] = [email.slice(0, email.lastIndexOf("@")), email.slice(email.lastIndexOf("@") + 1)];

  if (TYPOS[domain]) return { ok: false, error: `Did you mean ${local}@${TYPOS[domain]}?` };
  if (FAKE_DOMAINS.has(domain) || FAKE_LOCAL.test(local)) return { ok: false, error: "That looks like a placeholder. Could you use your real email? Vishnu will reply there." };
  if (DISPOSABLE.has(domain) || [...DISPOSABLE].some((d) => domain.endsWith(`.${d}`)))
    return { ok: false, error: "That looks like a throwaway inbox. Could you use an email you'll still check tomorrow? That's where Vishnu will reply." };
  if (!(await canReceiveMail(domain))) return { ok: false, error: `I can't find a mail server for ${domain}. Is there a typo?` };
  return { ok: true };
}
