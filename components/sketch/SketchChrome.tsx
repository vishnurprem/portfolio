"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { animate, inView, scroll } from "motion";
import { profile } from "@/content/profile";
import styles from "./shell.module.css";
import { SketchGame } from "./SketchGame";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function Squiggle() {
  return (
    <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 5 C 20 2, 40 7, 60 4 S 90 3, 98 5" pathLength={1} />
    </svg>
  );
}

/** Top nav: sticky, always visible. */
export function SketchNav() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      // the nav is sticky: it never hides
      setHidden(false);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={styles.nav} data-hidden={hidden && !open ? "true" : "false"} data-open={open ? "true" : "false"}>
      <Link href="/" className={styles.logo} aria-label="Vishnu R Prem, home" data-nav-logo>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/logo-script.svg" alt="" width={1070} height={787} />
      </Link>
      <button
        type="button"
        className={styles.menuBtn}
        aria-expanded={open}
        aria-controls="sketch-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav aria-label="Main">
        <ul className={styles.links} id="sketch-menu">
          {NAV.map((n) => {
            const current = pathname === n.href || pathname.startsWith(`${n.href}/`);
            return (
              <li key={n.href}>
                <Link href={n.href} className={styles.link} aria-current={current ? "page" : undefined}>
                  {n.label}
                  <Squiggle />
                </Link>
              </li>
            );
          })}
          {profile.resumeUrl && (
            <li>
              <a href={profile.resumeUrl} className={`${styles.link} ${styles.ext}`} target="_blank" rel="noreferrer">
                Résumé ↗
                <Squiggle />
              </a>
            </li>
          )}
        </ul>
      </nav>
      {/* the arcade "Start game" button, on every page; the game opens over whatever page you're on */}
      <div id="game-slot" className={styles.gameSlot} />
      <SketchGame />
    </header>
  );
}

/**
 * Scroll animation, driven by Motion. Re-scans on every route.
 * - [data-reveal] elements spring in as they enter: work cards slide in from their side,
 *   figures and images unmask and settle, everything else rises. `--i` staggers siblings.
 * - Images in figures and work cards drift slightly against the scroll (parallax).
 * - A thin progress bar tracks reading on case studies.
 */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in='true'])"));
    if (reduced) { els.forEach((el) => (el.dataset.in = "true")); return; }
    const stops: (() => void)[] = [];
    const spring = { type: "spring" as const, stiffness: 90, damping: 20, mass: 0.9 };

    for (const el of els) {
      const i = Number(el.style.getPropertyValue("--i")) || 0;
      const isCard = el.hasAttribute("data-flip");
      const isFigure = el.tagName === "FIGURE" || el.matches("[class*='caseHero'], [class*='portrait'], [class*='photoRow']");
      const from: Record<string, string | number> = isCard
        ? { opacity: 0, x: el.dataset.flip === "true" ? 70 : -70, y: 30, rotate: el.dataset.flip === "true" ? 1.5 : -1.5 }
        : isFigure
          ? { opacity: 0, y: 40, scale: 0.96, clipPath: "inset(12% 6% 12% 6% round 14px)" }
          : { opacity: 0, y: 28 };
      const to: Record<string, string | number> = isCard
        ? { opacity: 1, x: 0, y: 0, rotate: 0 }
        : isFigure
          ? { opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0% round 0px)" }
          : { opacity: 1, y: 0 };
      // Motion owns the motion; the CSS only provides the hidden starting state
      el.dataset.motion = "true";
      animate(el, from, { duration: 0 });
      stops.push(
        inView(
          el,
          () => {
            animate(el, to, { ...spring, delay: i * 0.09 }).then(() => {
              el.dataset.in = "true";
              el.style.transform = ""; el.style.clipPath = ""; // leave no stacking context behind
            });
          },
          { margin: "0px 0px -8% 0px", amount: 0.08 },
        ),
      );
    }

    // parallax: images drift against the scroll while they pass through the viewport
    document.querySelectorAll<HTMLElement>("main figure img, main [data-flip] img").forEach((img) => {
      // phone screens sit side by side with no frame to crop them: scaling would push them into each other
      if (img.closest("[data-no-parallax]")) return;
      img.style.willChange = "transform";
      stops.push(
        scroll(animate(img, { y: ["-4%", "4%"], scale: [1.08, 1.08] }, { ease: "linear" }), {
          target: img.parentElement ?? img,
          offset: ["start end", "end start"],
        }),
      );
    });

    // reading progress on case studies
    if (/^\/work\/.+/.test(pathname)) {
      const bar = document.createElement("div");
      bar.setAttribute("aria-hidden", "true");
      bar.className = styles.progress;
      (document.querySelector(`.${styles.root}`) ?? document.body).appendChild(bar);
      stops.push(scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" })));
      stops.push(() => bar.remove());
    }
    return () => stops.forEach((s) => s());
  }, [pathname]);
  return null;
}
