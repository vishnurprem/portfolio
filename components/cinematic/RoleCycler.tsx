"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_IN_EVENT } from "@/components/opening/replay";
import styles from "./RoleCycler.module.css";

const ROLES = ["Designer", "Developer", "Consultant"];
const HOLD = 2600; // ms each word stays
const GLITCH = 640; // ms of VHS glitch; the word swaps halfway through

/**
 * "PRODUCT" stays; the second word cycles with a short glitch.
 * Width is reserved for the longest word so nothing reflows.
 * Screen readers get the full title once; the visible cycle is aria-hidden.
 * Reduced motion: the first word only, no cycling.
 */
export function RoleCycler() {
  const [i, setI] = useState(0);
  const [glitch, setGlitch] = useState(false);
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let started = false;
    let visible = true;

    const tick = () => {
      timer = window.setTimeout(() => {
        if (!visible || document.hidden) return tick();
        setGlitch(true);
        window.setTimeout(() => setI((n) => (n + 1) % ROLES.length), GLITCH / 2);
        window.setTimeout(() => setGlitch(false), GLITCH);
        tick();
      }, HOLD);
    };
    const start = () => {
      if (started) return;
      started = true;
      // let the title's own reveal finish first
      timer = window.setTimeout(tick, 900);
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (el.current) io.observe(el.current);

    // start once the hero is revealed (after the computer intro), or now if it already is
    if (el.current?.closest("[data-hero-layer]")?.hasAttribute("data-in") || !el.current?.closest("[data-hero-layer]")) start();
    window.addEventListener(HERO_IN_EVENT, start);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      window.removeEventListener(HERO_IN_EVENT, start);
    };
  }, []);

  const word = ROLES[i];
  return (
    <>
      <span className="sr-only">Designer, developer and consultant.</span>
      <span ref={el} className={styles.slot} aria-hidden="true">
        {ROLES.map((r) => (
          <span key={r} className={styles.sizer}>
            {r}.
          </span>
        ))}
        <span className={styles.word} data-text={word} data-glitch={glitch ? "" : undefined}>
          {word}
          <span className={styles.dot}>.</span>
          <span className={styles.band} />
        </span>
      </span>
    </>
  );
}
