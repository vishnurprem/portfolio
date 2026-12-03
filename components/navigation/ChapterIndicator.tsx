"use client";

import { useEffect, useState } from "react";
import styles from "./ChapterIndicator.module.css";

/**
 * Secondary, desktop-only progress through the homepage scenes.
 * Reads [data-scene] sections; purely supplementary (aria-hidden),
 * since every section already has a real heading.
 */
export function ChapterIndicator() {
  const [scene, setScene] = useState({ n: "01", label: "The Present" });
  const [dark, setDark] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    if (!sections.length) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const probe = window.innerHeight * 0.85;
      let current = sections[0];
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= probe) current = s;
      }
      setScene({ n: current.dataset.scene ?? "", label: current.dataset.sceneLabel ?? "" });
      const surface = current.dataset.surface;
      // the indicator sits near the bottom: sample what is actually under it
      const under = document.elementFromPoint(40, window.innerHeight - 40)?.closest<HTMLElement>("[data-nav-surface],[data-surface]");
      setDark((under?.dataset.navSurface ?? under?.dataset.surface ?? surface) !== "ivory");
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
      // stay out of the computer opening; appear once the hero has landed
      const portal = document.querySelector<HTMLElement>('[aria-label="Introduction"]');
      const html = document.documentElement;
      setHidden(
        !!portal &&
          !html.classList.contains("portal-collapsed") &&
          portal.getBoundingClientRect().bottom > window.innerHeight + 4,
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className={`t-mono ${styles.root}`}
      data-dark={dark || undefined}
      aria-hidden="true"
      style={{ opacity: hidden ? 0 : 1, transition: "opacity 300ms" }}
    >
      <span className={styles.n}>SC {scene.n}</span>
      <span className={styles.bar}>
        <i style={{ transform: `scaleY(${progress})` }} />
      </span>
      <span className={styles.label}>{scene.label}</span>
    </div>
  );
}
