"use client";

import { useEffect, useRef } from "react";
import { animate, inView } from "motion";
import s from "./proof.module.css";

type Proof = { prefix?: string; count?: number; value: string; suffix?: string; note: string; label: string; icon: keyof typeof ICONS };

const PROOF: Proof[] = [
  { count: 12, value: "12", suffix: "+ Years", note: "& still curious", label: "In product design, strategy and leadership", icon: "clock" },
  { prefix: "$", count: 5, value: "5", suffix: "M", note: "one prototype did that", label: "Raised by Polaris using my interactive prototype", icon: "rocket" },
  { value: "AI-Enabled", note: "it ships as code", label: "From design exploration to functional, code-based prototypes", icon: "spark" },
  { value: "0 → 1", note: "from a blank page", label: "Building products and design teams from the ground up", icon: "sprout" },
];

/** Hand-drawn icons; their strokes draw in when the card arrives. */
const ICONS = {
  clock: (
    <>
      <path d="M24 6c10 0 18 8 18 18s-8 18-18 18S6 34 6 24 14 6 24 6z" />
      <path d="M24 13v11l7 5" />
      <path d="M40 8l4-3M8 8L4 5" />
    </>
  ),
  rocket: (
    <>
      <path d="M30 6c7 1 11 5 12 12L26 34l-12-12z" />
      <path d="M14 22l-6 1-4 6 9-1M26 34l-1 6-6 4 1-9" />
      <circle cx="31" cy="17" r="3.5" />
      <path d="M12 36c-3 1-5 4-6 8 4-1 7-3 8-6" className={s.flame} />
    </>
  ),
  spark: (
    <>
      <path d="M22 6c1 9 4 13 14 14-10 1-13 5-14 14-1-9-4-13-14-14 10-1 13-5 14-14z" />
      <path d="M38 30c.5 4 2 6 6 6.5-4 .5-5.5 2-6 6-.5-4-2-5.5-6-6 4-.5 5.5-2.5 6-6.5z" />
      <path d="M38 6v6M35 9h6" />
    </>
  ),
  sprout: (
    <>
      <path d="M24 44V22" />
      <path d="M24 26c-2-8-8-12-16-12 0 8 6 13 16 12z" />
      <path d="M24 22c1-9 7-14 16-14 0 9-6 15-16 14z" />
      <path d="M12 44h24" />
    </>
  ),
};

export function ProofCards() {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const root = list.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.dataset.ready = "true";
    if (reduced) { root.dataset.in = "true"; return; }
    return inView(root, () => {
      root.dataset.in = "true";
      // count the numbers up once
      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el, i) => {
        const to = Number(el.dataset.count);
        animate(0, to, { duration: 1.4, delay: 0.25 + i * 0.12, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = String(Math.round(v))) });
      });
    }, { amount: 0.3 });
  }, []);

  return (
    <ul ref={list} className={s.proof}>
      {PROOF.map((p, i) => (
        <li key={p.label} className={s.card} style={{ ["--i" as string]: i }}>
          <div className={s.top}>
            <svg className={s.icon} viewBox="0 0 48 48" aria-hidden="true">{ICONS[p.icon]}</svg>
            <span className={s.index} aria-hidden="true">0{i + 1}</span>
          </div>
          <p className={s.value}>
            <span className={s.mark} aria-hidden="true" />
            <span className={s.text}>
              {p.prefix}
              {p.count != null ? <span data-count={p.count}>{p.value}</span> : p.value}
              {p.suffix}
            </span>
          </p>
          <p className={s.note} aria-hidden="true">{p.note}</p>
          <p className={s.label}>{p.label}</p>
        </li>
      ))}
    </ul>
  );
}
