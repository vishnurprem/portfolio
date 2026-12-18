"use client";

import { useEffect, useState } from "react";
import { INTRO_KEY } from "@/components/sketch/introKey";
import { applyChoice, inConsentZone, LIVE_HOSTS, storedChoice, type Choice } from "@/lib/consent";
import s from "./consent.module.css";

/**
 * A small cookie note for visitors in the UK, EU/EEA and Switzerland, only on the live site.
 * Until they say yes, Google gets no cookies (consent mode "denied") and LinkedIn's tag doesn't load.
 * It waits until the welcome intro is over, and can be reopened from the footer's "Cookie settings".
 */

const OPEN_EVENT = "open-cookie-settings";
const live = () => typeof window !== "undefined" && LIVE_HOSTS.includes(window.location.hostname);

export function ConsentNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!live() || !inConsentZone()) return;
    const reopen = () => setShow(true);
    window.addEventListener(OPEN_EVENT, reopen);
    let timer = 0;
    if (!storedChoice()) {
      // after the intro (or straight away on pages without one), never on top of it
      const started = Date.now();
      const wait = () => {
        let introDone = true;
        try { introDone = !document.querySelector("[data-intro-loader]") && (!!sessionStorage.getItem(INTRO_KEY) || Date.now() - started > 1500); } catch {}
        if (introDone || Date.now() - started > 20_000) { timer = window.setTimeout(() => setShow(true), 1200); return; }
        timer = window.setTimeout(wait, 500);
      };
      wait();
    }
    return () => { window.removeEventListener(OPEN_EVENT, reopen); clearTimeout(timer); };
  }, []);

  if (!show) return null;
  const choose = (c: Choice) => { applyChoice(c); setShow(false); };
  return (
    <div className={s.card} role="dialog" aria-label="Cookies" aria-live="polite">
      <p className={s.kicker}>Cookies</p>
      <p className={s.text}>
        I use Google Analytics and LinkedIn&apos;s tag to see which pages people read and whether my LinkedIn posts bring anyone here.
        No names or messages, just visits. Okay with that?
      </p>
      <div className={s.actions}>
        <button type="button" className={s.yes} onClick={() => choose("granted")}>Sounds good</button>
        <button type="button" className={s.no} onClick={() => choose("denied")}>No thanks</button>
      </div>
    </div>
  );
}

/** footer link, only for visitors who get the cookie note */
export function CookieSettingsLink({ className }: { className?: string }) {
  const [zone, setZone] = useState(false);
  useEffect(() => { setZone(live() && inConsentZone()); }, []);
  if (!zone) return null;
  return (
    <>
      {" · "}
      <button type="button" className={`${s.settings} ${className ?? ""}`} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
        Cookie settings
      </button>
    </>
  );
}
