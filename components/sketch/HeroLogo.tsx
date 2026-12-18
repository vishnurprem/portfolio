"use client";

import { useEffect, useRef } from "react";
import s from "./pages.module.css";

/** Scroll distance (as a share of the viewport height) over which the logo docks. */
export const DOCK_SHARE = 0.45;

/**
 * The script logo as the hero headline. As the page scrolls it shrinks and
 * flies up into the logo spot in the nav; once it lands, the nav logo takes over.
 *
 * The flight is done by a copy fixed to the viewport, above the nav. The hero clips its
 * overflow and sits under the nav, so the logo inside it would be cut off at the hero's
 * top edge and slide under the nav bar on the way up. The logo in the hero stays for the
 * page-load entrance and is swapped for the copy as soon as scrolling starts.
 */
export function HeroLogo() {
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = img.current;
    const root = document.documentElement;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fly = document.createElement("img");
    fly.src = el.src;
    fly.alt = "";
    fly.setAttribute("aria-hidden", "true");
    Object.assign(fly.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: "auto",
      zIndex: "70", // above the nav (60), under the CRT glass (100)
      pointerEvents: "none",
      transformOrigin: "0 0",
      willChange: "transform",
      visibility: "hidden",
    } satisfies Partial<CSSStyleDeclaration>);
    document.body.appendChild(fly);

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
      // from where the logo rests (as if unscrolled) to the nav spot, in viewport coordinates
      const restTop = a.top + window.scrollY;
      const x = a.left + (b.left - a.left) * e;
      const y = restTop + (b.top - restTop) * e;
      fly.style.height = `${a.height}px`;
      fly.style.transform = `translate(${x}px, ${y}px) scale(${1 + (k - 1) * e})`;

      const flying = p > 0 && p < 1;
      fly.style.visibility = flying ? "visible" : "hidden";
      el.style.visibility = p === 0 ? "visible" : "hidden";
      root.dataset.heroLogo = p >= 1 ? "docked" : "away";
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
      fly.remove();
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
