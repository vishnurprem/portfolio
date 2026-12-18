/**
 * One place for all analytics events (GA4 through the GTM container, LinkedIn conversions).
 *
 *   track("game_start")                         every call sends
 *   track("case_study_view", { case_study }, "once:page")   once per page view
 *   track("portfolio_visit", {}, "once:session")            once per visit
 *
 * Every event carries: campaign, source, medium, content, term (UTMs, kept for the whole visit),
 * landing_page, page_path and device_category.
 * Rules: nothing personal is ever sent (no names, emails, phones, messages); nothing runs off the live
 * site (GoogleTag only loads there, so window.gtag doesn't exist anywhere else); every call is wrapped,
 * so a blocked or broken tracker can never affect the site.
 */

type Props = Record<string, string | number | boolean | undefined>;
type Once = "once:session" | "once:page";

const ATTR_KEY = "vrp-attr-v1";
const SENT_KEY = "vrp-sent-v1";
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/** LinkedIn conversion IDs (Campaign Manager -> Conversions); public values, env vars override */
const LI_CONVERSIONS: Record<string, string | undefined> = {
  coffee_request_sent: process.env.NEXT_PUBLIC_LI_CONV_COFFEE || "33765121",
  contact_sent: process.env.NEXT_PUBLIC_LI_CONV_CONTACT || "33765129",
};

type Attr = { campaign?: string; source?: string; medium?: string; content?: string; term?: string; landing_page: string };

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    lintrk?: (cmd: string, data: Record<string, unknown>) => void;
  }
}

const safe = <T,>(fn: () => T, fallback: T): T => {
  try { return fn(); } catch { return fallback; }
};

/** The visit's campaign: read the UTMs once, on the landing page, and keep them for every later page.
 *  A new campaign link in the same visit replaces them. */
export function attribution(): Attr {
  return safe(() => {
    const url = new URL(window.location.href);
    const fromUrl = Object.fromEntries(UTM.map((k) => [k.slice(4), url.searchParams.get(k) ?? undefined]));
    const stored = JSON.parse(sessionStorage.getItem(ATTR_KEY) || "null") as Attr | null;
    if (fromUrl.source || fromUrl.campaign || !stored) {
      const fresh: Attr = { ...(fromUrl as Omit<Attr, "landing_page">), landing_page: url.pathname };
      // no UTMs but arriving from LinkedIn: still mark it, so organic LinkedIn shows up too
      if (!fresh.source && /(^|\.)linkedin\.com$|lnkd\.in$/.test(safe(() => new URL(document.referrer).hostname, ""))) {
        fresh.source = "linkedin"; fresh.medium = "referral";
      }
      if (fromUrl.source || fromUrl.campaign || !stored) sessionStorage.setItem(ATTR_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return stored;
  }, { landing_page: "" });
}

const device = () => safe(() => {
  const w = window.innerWidth;
  return /Mobi|Android/i.test(navigator.userAgent) && w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
}, "unknown");

/** events fired before the tag is ready (e.g. on page load) wait here; GoogleTag fires "vrp-gtag-ready" */
let pending: [string, Record<string, unknown>][] | null = null;
function send(event: string, params: Record<string, unknown>) {
  if (typeof window.gtag === "function") {
    window.gtag("event", event, params);
    const li = LI_CONVERSIONS[event];
    if (li && typeof window.lintrk === "function") window.lintrk("track", { conversion_id: Number(li) });
    return;
  }
  if (!["vishnurprem.com", "www.vishnurprem.com"].includes(window.location.hostname)) return; // never off the live site
  if (!pending) {
    pending = [];
    const flush = () => { const q = pending || []; pending = null; q.forEach(([e, p]) => safe(() => send(e, p), undefined)); };
    window.addEventListener("vrp-gtag-ready", flush, { once: true });
    window.setTimeout(() => { if (typeof window.gtag === "function") flush(); else pending = null; }, 15_000);
  }
  pending.push([event, params]);
}

let pageKey = "";
const pageSent = new Set<string>();

export function track(event: string, props: Props = {}, once?: Once) {
  safe(() => {
    if (typeof window === "undefined") return;
    // dedupe: once per visit (sessionStorage) or once per page view (memory, reset on route change)
    const path = window.location.pathname;
    if (path !== pageKey) { pageKey = path; pageSent.clear(); }
    const key = `${event}:${props.percent ?? ""}:${props.case_study ?? ""}`;
    if (once === "once:page") { if (pageSent.has(key)) return; pageSent.add(key); }
    if (once === "once:session") {
      const sent = new Set<string>(JSON.parse(sessionStorage.getItem(SENT_KEY) || "[]"));
      if (sent.has(key)) return;
      sent.add(key); sessionStorage.setItem(SENT_KEY, JSON.stringify([...sent]));
    }
    const a = attribution();
    send(event, {
      campaign: a.campaign, source: a.source, medium: a.medium, content: a.content, term: a.term,
      landing_page: a.landing_page, page_path: path, device_category: device(),
      ...props,
    });
  }, undefined);
}
