"use client";

import { useEffect, useRef } from "react";
import { audio } from "@/lib/audio/AudioManager";
import styles from "./NextChapter.module.css";

/**
 * The closing still life: a glass of Kerala chaya and a coffee cup, steam
 * rising. When sound is on, the tea pours once as the scene comes into view.
 */
export function ChayaScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let played = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.in = "1";
        if (!played) {
          played = true;
          audio.sfx("pour");
          window.setTimeout(() => audio.sfx("cup"), 1700);
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={styles.still} aria-hidden="true">
      <svg viewBox="0 0 360 300" className={styles.stillSvg}>
        <defs>
          <radialGradient id="warm-pool" cx="0.5" cy="0.8" r="0.6">
            <stop offset="0" stopColor="#E7B94F" stopOpacity="0.35" />
            <stop offset="1" stopColor="#E7B94F" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="180" cy="262" rx="170" ry="40" fill="url(#warm-pool)" />

        {/* steam */}
        <g className={styles.steam} fill="none" stroke="#F2EFE6" strokeWidth="4" strokeLinecap="round" opacity="0.8">
          <path d="M104 92c-10 -14 10 -22 0 -38s10 -22 0 -36" />
          <path d="M126 96c-10 -14 10 -22 0 -38s10 -22 0 -34" />
          <path d="M248 128c-8 -12 8 -18 0 -30s8 -18 0 -28" />
        </g>

        {/* chaya glass */}
        <path d="M78 110h74l-9 146H87z" fill="#F2EFE6" fillOpacity="0.12" stroke="#F2EFE6" strokeWidth="3" strokeLinejoin="round" />
        <path d="M82.6 140h64.8l-7.1 112H89.7z" fill="#E76A42" />
        <path d="M81.4 124h67.2l-1.2 16H82.6z" fill="#F7E7C6" />
        <path d="M92 164h46" stroke="#E7B94F" strokeWidth="3" opacity="0.6" />
        <ellipse cx="115" cy="258" rx="40" ry="5" fill="#000" opacity="0.35" />

        {/* coffee cup */}
        <path d="M196 156h104l-10 86c-1 8-7 14-15 14h-54c-8 0-14-6-15-14z" fill="#F2EFE6" />
        <path d="M300 172c26 0 30 40 0 44" fill="none" stroke="#F2EFE6" strokeWidth="9" />
        <ellipse cx="248" cy="158" rx="52" ry="8" fill="#3B2416" />
        <ellipse cx="248" cy="262" rx="80" ry="9" fill="#F2EFE6" />
        <path d="M214 196h68" stroke="#D94A38" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
