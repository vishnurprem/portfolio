"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import styles from "./shell.module.css";

const NAV = [
  { href: "/sketch/work", label: "Work" },
  { href: "/sketch/about", label: "About" },
  { href: "/sketch/contact", label: "Contact" },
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
      <Link href="/sketch" className={styles.logo} aria-label="Vishnu R Prem, home" data-nav-logo>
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
      {/* the home page puts its "Start game" button here */}
      {pathname === "/sketch" && <div id="game-slot" className={styles.gameSlot} />}
    </header>
  );
}

/** Fades sections in as they enter the tube. Re-scans on every route. */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in='true'])"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => (el.dataset.in = "true"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = "true";
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
