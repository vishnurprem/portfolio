"use client";

import { useEffect, useRef } from "react";
import { animate, inView } from "motion";
import s from "./arcade.module.css";

/**
 * "At a glance" as an arcade player-stats screen: each stat is an unlocked achievement
 * with a pixel icon and an XP bar. (The illustrated-card version is ProofCards.)
 */
type Stat = { tag: string; prefix?: string; count?: number; value: string; suffix?: string; label: string; xp: number; icon: keyof typeof PIXELS };

const STATS: Stat[] = [
  { tag: "Veteran", count: 12, value: "12", suffix: "+ yrs", label: "Designing products, brands and motion", xp: 92, icon: "trophy" },
  { tag: "Jackpot", prefix: "$", count: 5, value: "5", suffix: "M", label: "Raised by a B2B AI startup, and my prototype was part of the pitch", xp: 100, icon: "coin" },
  { tag: "Power-up", value: "AI builder", label: "I design in Figma and ship it in code with AI, so engineers and QA build from the real thing", xp: 80, icon: "bolt" },
  { tag: "New game", value: "0 → 1", label: "Built a design team from zero. I hire and mentor designers", xp: 85, icon: "flag" },
];

/** 8x8 pixel icons: "#" ink, "y" yellow, "." empty. */
const PIXELS = {
  trophy: ["yy####yy", "y.####.y", "y.####.y", ".y####y.", "..####..", "...##...", "..####..", ".######."],
  coin: ["..####..", ".#yyyy#.", "#yy##yy#", "#yy#yyy#", "#yyy#yy#", "#yy##yy#", ".#yyyy#.", "..####.."],
  bolt: ["....yy..", "...yy...", "..yy....", ".yyyyyy.", "....yy..", "...yy...", "..yy....", ".y......"],
  flag: ["#yyyyy..", "#yyyyyy.", "#yyyyy..", "#yyyy...", "#.......", "#.......", "#.......", "###....."],
};

function Pixel({ rows }: { rows: string[] }) {
  return (
    <svg className={s.pixel} viewBox="0 0 8 8" aria-hidden="true" shapeRendering="crispEdges">
      {rows.flatMap((r, y) => [...r].map((c, x) => (c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className={c === "y" ? s.py : s.pk} />)))}
    </svg>
  );
}

export function ProofArcade() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.dataset.ready = "true";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.dataset.in = "true"; return; }
    const bars = Array.from(el.querySelectorAll<HTMLElement>("[data-xp]"));
    bars.forEach((b) => (b.style.transform = "scaleX(0)"));
    const stopTiles = inView(el, () => {
      el.dataset.in = "true";
      el.querySelectorAll<HTMLElement>("[data-count]").forEach((n, i) => {
        animate(0, Number(n.dataset.count), { duration: 1.3, delay: 0.5 + i * 0.25, ease: "easeOut", onUpdate: (v) => (n.textContent = String(Math.round(v))) });
      });
    }, { amount: 0.3 });
    // each XP bar fills from 0 to its score once the bar itself is well on screen
    const stopBars = bars.map((b, i) =>
      inView(b, () => {
        animate(b, { scaleX: [0, 1] }, { duration: 1.6, delay: 0.3 + (i % 4) * 0.2, ease: [0.22, 1, 0.36, 1] });
      }, { amount: 1, margin: "0px 0px -12% 0px" }),
    );
    return () => { stopTiles(); stopBars.forEach((s) => s()); };
  }, []);

  return (
    <div ref={root} className={s.screen}>
      <ul className={s.grid}>
        {STATS.map((st, i) => (
          <li key={st.label} className={s.stat} style={{ ["--i" as string]: i, ["--xp" as string]: `${st.xp}%` }}>
            <div className={s.head}>
              <span className={`${s.iconWrap} ${s[st.icon]}`}><Pixel rows={PIXELS[st.icon]} /></span>
              <span className={s.unlocked}>
                <span className={s.tag}>{st.tag}</span>
                <span className={s.ok}>Unlocked</span>
              </span>
            </div>
            <p className={s.value}>
              {st.prefix}
              {st.count != null ? <span data-count={st.count}>{st.value}</span> : st.value}
              {st.suffix && <span className={s.suffix}>{st.suffix}</span>}
            </p>
            <p className={s.label}>{st.label}</p>
            <div className={s.xp} aria-hidden="true"><span data-xp /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
