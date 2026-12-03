"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { SoundToggle } from "@/components/audio/SoundToggle";
import { ReplayIntroButton } from "@/components/opening/ReplayIntroButton";
import styles from "./SiteNav.module.css";

const links = [
  { href: "/", label: "Home", scene: "00" },
  { href: "/work", label: "Work", scene: "03" },
  { href: "/story", label: "About", scene: "02" },
  { href: "/playground", label: "Playground", scene: "05" },
  { href: "/contact", label: "Contact", scene: "06" },
];

type Theme = "ivory" | "black" | "forest";

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("ivory");
  const [scrolled, setScrolled] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDivElement>(null);

  // Match the nav to whatever surface sits beneath it.
  useEffect(() => {
    let raf = 0;
    const sample = () => {
      raf = 0;
      setScrolled(window.scrollY > 8);
      const x = Math.round(window.innerWidth / 2);
      const stack = document.elementsFromPoint(x, 32);
      for (const el of stack) {
        if ((el as HTMLElement).closest?.("[data-site-nav]")) continue;
        const surface = (el as HTMLElement).closest?.("[data-nav-surface],[data-surface]") as HTMLElement | null;
        if (surface) {
          setTheme(((surface.dataset.navSurface ?? surface.dataset.surface) as Theme) ?? "ivory");
          return;
        }
      }
      setTheme("ivory");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sample);
    };
    sample();
    // re-sample after scroll restoration on reload / back navigation
    const t = window.setTimeout(sample, 300);
    window.addEventListener("load", onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("load", onScroll);
      window.clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  const close = useCallback(() => {
    setOpen(false);
    menuBtn.current?.focus();
  }, []);

  // Close on route change.
  useEffect(() => setOpen(false), [pathname]);

  // Mobile overlay: lock scroll, Esc to close, keep focus inside.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = overlay.current?.querySelector<HTMLElement>("a,button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && overlay.current) {
        const items = Array.from(overlay.current.querySelectorAll<HTMLElement>("a,button"));
        const firstEl = items[0];
        const lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <header
      data-site-nav
      className={styles.nav}
      data-theme={open ? "black" : theme}
      data-scrolled={scrolled || undefined}
    >
      <div className={styles.bar}>
        <Link href="/" className={styles.brand} aria-label="Vishnu R Prem — home">
          <span className={styles.logo} aria-hidden="true" />
          <span className={`t-mono ${styles.brandMeta}`} aria-hidden="true">
            Product Designer
          </span>
        </Link>

        <nav aria-label="Primary" className={styles.desktop}>
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={styles.link}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onClick={l.href === "/story" ? () => track("story_opened", { from: "nav" }) : undefined}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/resume"
                className={styles.resume}
                aria-current={isActive("/resume") ? "page" : undefined}
                onClick={() => track("resume_accessed", { from: "nav" })}
              >
                Résumé
              </Link>
            </li>
            <li className={styles.sound}>
              <SoundToggle />
            </li>
          </ul>
        </nav>

        <div className={styles.mobileActions}>
          <SoundToggle compact />
          <Link href="/resume" className={styles.resumeSmall} onClick={() => track("resume_accessed", { from: "nav-mobile" })}>
            Résumé
          </Link>
          <button
            ref={menuBtn}
            type="button"
            className={styles.menuBtn}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="t-mono">{open ? "Close" : "Menu"}</span>
            <span className={styles.burger} data-open={open || undefined} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={overlay}
        className={styles.overlay}
        data-open={open || undefined}
        data-surface="black"
      >
        <nav aria-label="Mobile">
          <ol className={styles.overlayList}>
            {links.map((l, i) => (
              <li key={l.href} style={{ ["--i" as string]: i + 1 }}>
                <Link href={l.href} onClick={() => setOpen(false)} aria-current={isActive(l.href) ? "page" : undefined}>
                  <span className="t-mono">{l.scene}</span>
                  {l.label}
                </Link>
              </li>
            ))}
            <li style={{ ["--i" as string]: links.length + 1 }}>
              <Link href="/resume" onClick={() => setOpen(false)}>
                <span className="t-mono">CV</span>Résumé
              </Link>
            </li>
          </ol>
        </nav>
        <div className={`t-mono ${styles.overlayFoot}`}>
          <span>From Kerala, with curiosity.</span>
          <ReplayIntroButton onDone={() => setOpen(false)} />
        </div>
      </div>
    </header>
  );
}
