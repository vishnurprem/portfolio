"use client";

import { useEffect, useRef } from "react";
import s from "./pages.module.css";

/** Scroll distance (as a share of the viewport height) over which the logo docks. */
export const DOCK_SHARE = 0.45;

/**
 * The script logo as the hero headline. As the page scrolls it shrinks and
 * flies up into the logo spot in the nav; once it lands, the nav logo takes over.
 */
export function HeroLogo() {
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = img.current;
    const root = document.documentElement;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const target = document.querySelector<HTMLElement>("[data-nav-logo] img");
      const slot = el.parentElement;
      if (!target || !slot) return;
      const dist = window.innerHeight * DOCK_SHARE;
      const p = Math.min(1, Math.max(0, window.scrollY / dist));
      const e = p * p * (3 - 2 * p); // smoothstep
      const a = slot.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const k = b.height / a.height;
      // travel from where the logo rests (as if unscrolled) to the nav spot
      const restTop = a.top + window.scrollY;
      const dx = (b.left - a.left) * e;
      const dy = restTop * (1 - e) + b.top * e - a.top;
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${1 + (k - 1) * e})`;
      const docked = p >= 1;
      el.style.visibility = docked ? "hidden" : "visible";
      root.dataset.heroLogo = docked ? "docked" : "away";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      delete root.dataset.heroLogo;
    };
  }, []);

  return (
    <span className={s.heroLogo} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src="/images/brand/logo-script.svg" alt="" width={1070} height={787} />
    </span>
  );
}
