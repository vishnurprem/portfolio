"use client";

import { useEffect, useState } from "react";
import s from "./offline.module.css";

/** Registers the offline service worker (production only; dev servers change too often). */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}

/** The offline screen's call to action: opens the game from the top bar. */
export function PlayOffline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);
  const play = () => document.querySelector<HTMLButtonElement>("#game-slot button")?.click();
  return (
    <div className={s.actions}>
      <button type="button" className={s.play} onClick={play}>
        <svg aria-hidden="true" viewBox="0 0 10 10" width="9" height="9"><path d="M1 0h2v2h2v2h2v2H5v2H3v2H1z" fill="currentColor" /></svg>
        Play Don’t Pull Me
      </button>
      {online && (
        <button type="button" className={s.retry} onClick={() => location.reload()}>
          You’re back online. Reload the page <span aria-hidden="true">↻</span>
        </button>
      )}
    </div>
  );
}
