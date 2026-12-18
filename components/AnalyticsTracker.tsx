"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { attribution, track } from "@/lib/analytics";
import { profile } from "@/content/profile";

/**
 * Site-wide tracking that doesn't belong to one component:
 * visit, page-type views, scroll depth, case-study completion, 60 active seconds, résumé and LinkedIn clicks.
 * Listeners are passive and throttled; nothing here changes how the site looks or behaves.
 */

const DEPTHS = [25, 50, 75, 90];
const ACTIVE_KEY = "vrp-active-s";
const caseSlug = (p: string) => (/^\/work\/(?!more\/)([^/]+)$/.exec(p) || [])[1];

export function AnalyticsTracker() {
  const pathname = usePathname();

  // the visit, and the campaign it came from (read once, kept for the whole visit)
  useEffect(() => {
    attribution();
    track("portfolio_visit", {}, "once:session");
  }, []);

  // page-type views
  useEffect(() => {
    const slug = caseSlug(pathname);
    if (slug) track("case_study_view", { case_study: slug }, "once:page");
    if (pathname === "/contact") track("contact_view", {}, "once:page");
    if (pathname === "/aboutv2") track("story_mode_start", {}, "once:page");
  }, [pathname]);

  // scroll depth (25/50/75/90 per page) and reading a case study to 90%
  useEffect(() => {
    let frame = 0;
    const slug = caseSlug(pathname);
    const measure = () => {
      frame = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable < 200) return; // too short to mean anything
      const pct = ((window.scrollY + window.innerHeight) / doc.scrollHeight) * 100;
      for (const d of DEPTHS) {
        if (pct < d) break;
        track("scroll_depth", { percent: d }, "once:page");
        if (d === 90 && slug) track("case_study_complete", { case_study: slug }, "once:page");
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [pathname]);

  // 60 active seconds: the tab is visible and the visitor did something in the last 30 s; counts across pages
  useEffect(() => {
    let last = Date.now();
    const poke = () => { last = Date.now(); };
    const evs = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart", "wheel"] as const;
    evs.forEach((e) => window.addEventListener(e, poke, { passive: true }));
    const tick = window.setInterval(() => {
      if (document.visibilityState !== "visible" || Date.now() - last > 30_000) return;
      let s = 0;
      try { s = Number(sessionStorage.getItem(ACTIVE_KEY) || 0) + 1; sessionStorage.setItem(ACTIVE_KEY, String(s)); } catch { return; }
      if (s === 60) track("engaged_visit", { engagement_seconds: 60 }, "once:session");
    }, 1000);
    return () => { evs.forEach((e) => window.removeEventListener(e, poke)); clearInterval(tick); };
  }, []);

  // résumé and LinkedIn profile clicks, wherever the link is
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      const href = a?.getAttribute("href") || "";
      if (!href) return;
      const where = a?.closest("header, nav") ? "nav" : a?.closest("footer") ? "footer" : "page";
      if ((profile.resumeUrl && href === profile.resumeUrl) || /resume|r%C3%A9sum%C3%A9|cv\.pdf/i.test(href)) track("resume_click", { link_location: where });
      else if (/linkedin\.com\/in\//i.test(href)) track("linkedin_click", { link_location: where });
    };
    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
