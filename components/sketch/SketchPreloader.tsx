"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./sketch.module.css";

// casual lines, like texting a friend who just walked in
const LINES = ["Hey, welcome to my desk.", "Give me a sec, sharpening my pencil…"];
const TYPE_MS = 42;
const HOLD_MS = 1400;

/**
 * Pencil preloader: the script logo is traced stroke by stroke, then inked in,
 * while two handwritten lines type out under it. Click or Esc skips it.
 */
export function SketchPreloader({ logoSvg, onDone }: { logoSvg: string; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState("");
  const [pct, setPct] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    // the opening always starts at the desk, not where a reload left the scroll
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    // every logo path becomes a one-unit stroke the CSS can draw
    logo.current?.querySelectorAll("path").forEach((p) => p.setAttribute("pathLength", "1"));

    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));

    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      timers.forEach(clearTimeout);
      setPct(100);
      setLeaving(true);
      window.setTimeout(
        () => {
          html.style.overflow = "";
          doneRef.current();
        },
        reduced ? 0 : 700,
      );
    };

    const run = async () => {
      if (reduced) {
        setLine(LINES[0]);
        setPct(100);
        await Promise.all([document.fonts.ready, wait(900)]);
        finish();
        return;
      }
      const total = LINES.reduce((t, l) => t + l.length * TYPE_MS + HOLD_MS, 0);
      const t0 = performance.now();
      const tick = window.setInterval(() => {
        setPct(Math.min(99, Math.round(((performance.now() - t0) / total) * 100)));
      }, 60);
      timers.push(tick);
      for (const l of LINES) {
        for (let i = 1; i <= l.length; i++) {
          if (cancelled) return;
          setLine(l.slice(0, i));
          await wait(TYPE_MS);
        }
        await wait(HOLD_MS);
      }
      await document.fonts.ready;
      clearInterval(tick);
      finish();
    };
    run();

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    const el = root.current;
    el?.addEventListener("click", finish);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      timers.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
      el?.removeEventListener("click", finish);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, []);

  return (
    <div
      ref={root}
      className={styles.loader}
      data-leaving={leaving ? "true" : "false"}
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className={styles.loaderInner}>
        <div
          ref={logo}
          className={styles.loaderLogo}
          role="img"
          aria-label="Vishnu R Prem"
          dangerouslySetInnerHTML={{ __html: logoSvg }}
        />
        <p className={styles.loaderLine} aria-live="polite">
          {line}
          <span className={styles.caret} aria-hidden="true" />
        </p>
        <div className={styles.loaderBar} aria-hidden="true">
          <svg viewBox="0 0 300 12" preserveAspectRatio="none">
            <path
              d="M2 7 C 40 4, 80 9, 120 6 S 200 4, 240 7 S 285 8, 298 5"
              pathLength={1}
              style={{ strokeDashoffset: 1 - pct / 100 }}
            />
          </svg>
          <span>{String(pct).padStart(2, "0")}</span>
        </div>
        <p className={styles.loaderSkip}>click to skip</p>
      </div>
    </div>
  );
}
