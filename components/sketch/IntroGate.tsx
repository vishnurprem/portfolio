"use client";

import { memo, useEffect, useRef, useState } from "react";
import styles from "./intro.module.css";
import { INTRO_KEY } from "./introKey";

const LINES = ["Hey, welcome to my desk.", "Pull up a chair, I'll show you around."];
const TYPE_MS = 40;
const HOLD_MS = 900;

/** The traced logo. Memoised so typing re-renders never reset its strokes. */
const TracedLogo = memo(function TracedLogo({ svg }: { svg: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelectorAll("path").forEach((p) => p.setAttribute("pathLength", "1"));
  }, []);
  return (
    <div ref={ref} className={styles.logo} role="img" aria-label="Vishnu R Prem" dangerouslySetInnerHTML={{ __html: svg }} />
  );
});

/**
 * The pencil preloader. The script logo traces itself and two lines type out;
 * then it waits for the visitor: Start, a scroll, a swipe or Enter takes them in.
 * Shown once per session; returning visitors skip straight to the site.
 */
export function IntroGate({ logoSvg }: { logoSvg: string }) {
  const root = useRef<HTMLDivElement>(null);
  const startBtn = useRef<HTMLButtonElement>(null);
  const [line, setLine] = useState("");
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    let seen = html.dataset.introSeen === "true";
    try {
      seen ||= !!sessionStorage.getItem(INTRO_KEY);
    } catch {}
    if (seen) {
      html.dataset.introSeen = "true";
      html.dataset.entered = "true";
      setGone(true);
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    html.style.overflow = "hidden";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let alive = true;
    let entered = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));

    const enter = () => {
      if (entered) return;
      entered = true;
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      html.dataset.entered = "true";
      setLeaving(true);
      html.style.overflow = "";
      window.setTimeout(() => alive && setGone(true), reduced ? 0 : 900);
      document.getElementById("main")?.focus({ preventScroll: true });
    };

    (async () => {
      if (reduced) {
        setLine(LINES[0]);
      } else {
        await wait(900); // let the logo get going
        for (const l of LINES) {
          for (let i = 1; i <= l.length; i++) {
            if (!alive) return;
            setLine(l.slice(0, i));
            await wait(TYPE_MS);
          }
          await wait(HOLD_MS);
        }
      }
      await document.fonts.ready;
      if (!alive) return;
      setReady(true);
      startBtn.current?.focus({ preventScroll: true });
    })();

    // any intent to move on counts, once the logo has had a moment
    const t0 = performance.now();
    const intent = () => performance.now() - t0 > 700 && enter();
    const onKey = (e: KeyboardEvent) => {
      if (["Enter", " ", "ArrowDown", "PageDown", "Escape"].includes(e.key)) {
        e.preventDefault();
        intent();
      }
    };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => touchY - e.touches[0].clientY > 30 && intent();
    const onWheel = (e: WheelEvent) => e.deltaY > 8 && intent();
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    const btn = startBtn.current;
    btn?.addEventListener("click", enter);

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      btn?.removeEventListener("click", enter);
      html.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      className={styles.loader}
      data-leaving={leaving ? "true" : "false"}
      data-ready={ready ? "true" : "false"}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome"
    >
      <div className={styles.inner}>
        <TracedLogo svg={logoSvg} />
        <p className={styles.line} aria-live="polite">
          {line}
          <span className={styles.caret} aria-hidden="true" />
        </p>
        <div className={styles.actions}>
          <button ref={startBtn} type="button" className={styles.start} tabIndex={ready ? 0 : -1}>
            <span>Start</span>
            <svg viewBox="0 0 140 56" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M70 4 C 118 3, 137 14, 136 28 C 135 45, 104 53, 68 52 C 30 51, 4 43, 4 28 C 4 13, 30 5, 74 6"
                pathLength={1}
              />
            </svg>
          </button>
          <p className={styles.or} aria-hidden="true">
            or just scroll
            <svg viewBox="0 0 24 40">
              <path d="M12 2 C 10 14, 14 24, 12 36 M5 29 L12 37 L19 29" />
            </svg>
          </p>
        </div>
      </div>
    </div>
  );
}
