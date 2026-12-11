"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";
import styles from "./sketch.module.css";

/* Desk drawing, in an 800×600 box. The screen sits at x 258–542, y 124–336. */
const VB_W = 800;
const VB_H = 600;
const SCREEN = { x: 258, y: 124, w: 284, h: 212 };

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** [path, delay in s]. Order = the order the pencil draws them. */
const STROKES: [string, number][] = [
  // desk line
  ["M20 492 C200 488 600 495 780 490", 0],
  // monitor body, screen, depth
  ["M238 90 H562 Q580 90 580 108 V372 Q580 390 562 390 H238 Q220 390 220 372 V108 Q220 90 238 90 Z", 0.15],
  ["M272 124 H528 Q542 124 542 138 V322 Q542 336 528 336 H272 Q258 336 258 322 V138 Q258 124 272 124 Z", 0.45],
  ["M580 110 L612 132 V352 L580 382", 0.6],
  ["M276 142 L300 130 M276 158 L318 136", 0.75],
  ["M262 362 H304", 0.8],
  ["M505 362 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M523 362 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0", 0.85],
  ["M340 390 L322 404 M460 390 L478 404", 0.9],
  // system unit
  ["M178 404 H622 Q630 404 630 412 V482 Q630 490 622 490 H178 Q170 490 170 482 V412 Q170 404 178 404 Z", 0.95],
  ["M630 410 L652 424 V478 L630 490", 1.1],
  ["M450 422 H604 V458 H450 Z M462 436 H592 V442 H462 Z", 1.15],
  ["M205 450 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M240 450 H252", 1.2],
  [range(300, 420, 12).map((x) => `M${x} 462 V478`).join(" "), 1.25],
  // keyboard
  ["M190 516 H610 L640 566 H160 Z", 1.35],
  ["M182 529 H618 M174 542 H626 M167 554 H633 M330 557 H470 L472 563 H328 Z", 1.5],
  ["M400 516 C400 506 420 500 430 492", 1.55],
  // mouse
  ["M700 528 C700 508 740 508 740 528 V554 C740 576 700 576 700 554 Z M700 537 H740 M720 511 V537", 1.6],
  ["M720 511 C720 484 690 474 652 476", 1.7],
  // coffee
  ["M80 450 H124 V486 Q124 491 119 491 H85 Q80 491 80 486 Z M124 458 C142 458 142 480 124 480", 1.7],
  ["M95 440 C89 430 101 425 95 414 M109 440 C103 430 115 425 109 414", 1.85],
];

/* light hatching on the shaded sides */
const HATCH = [
  ...range(150, 360, 16).map((y) => `M584 ${y} L608 ${y - 14}`),
  ...range(428, 482, 12).map((y) => `M633 ${y} L649 ${y - 10}`),
].join(" ");

function Hero({ mini = false }: { mini?: boolean }) {
  const H = mini ? "p" : "h1";
  return (
    <div className={mini ? styles.miniHero : styles.heroInner}>
      <p className={styles.heroHi}>hi, I&apos;m</p>
      <H className={styles.heroName}>
        Vishnu R Prem
        <svg className={styles.heroUnderline} viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true">
          <path d="M3 9 C 90 3, 200 12, 300 6 S 380 5, 397 8" pathLength={1} />
        </svg>
      </H>
      <p className={styles.heroRole}>{profile.role}</p>
      {!mini && (
        <>
          <p className={styles.heroLead}>
            {profile.positioning} {profile.current}.
          </p>
          <p className={styles.heroCta}>
            <a href="/work">
              See the work <span aria-hidden="true">→</span>
            </a>
          </p>
        </>
      )}
    </div>
  );
}

/**
 * A hand-drawn desk. Scrolling zooms the camera into the monitor until its
 * screen fills the viewport and becomes the hero, the 2D cousin of the 3D portal.
 * Reduced motion: the drawing is shown inked, with the hero below it.
 */
export function SketchOpening({ ready }: { ready: boolean }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sec = section.current;
    const st = stage.current;
    const he = hero.current;
    if (!sec || !st || !he) return;

    let raf = 0;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const clamp = (v: number) => Math.min(1, Math.max(0, v));

    const update = () => {
      raf = 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = sec.getBoundingClientRect();
      const p = clamp(-rect.top / (rect.height - vh));

      // stage box (its layout size, unaffected by transforms)
      const W = st.offsetWidth;
      const H = st.offsetHeight;
      const top = (vh - H) / 2;
      const sw = (SCREEN.w / VB_W) * W;
      const sh = (SCREEN.h / VB_H) * H;
      const scy = top + ((SCREEN.y + SCREEN.h / 2) / VB_H) * H;
      const target = Math.max(vw / sw, vh / sh) * 1.04;

      const z = ease(clamp(p / 0.78));
      const k = 1 + (target - 1) * z;
      const ty = (vh / 2 - scy) * z;
      st.style.transform = `translate3d(0, ${ty}px, 0) scale(${k})`;

      // sequential, not overlapping: the screen's mini hero and the real hero differ in scale
      const out = clamp((p - 0.66) / 0.08);
      const fade = clamp((p - 0.74) / 0.1);
      he.style.opacity = String(fade);
      he.style.pointerEvents = fade > 0.5 ? "auto" : "none";
      he.dataset.in = fade >= 1 ? "true" : "false";
      st.style.opacity = String(1 - out);
      he.style.transform = `translate3d(0, ${(1 - fade) * 16}px, 0)`;
      hint.current?.style.setProperty("--show", String(1 - clamp(p / 0.06)));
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
    };
  }, []);

  return (
    <section ref={section} className={styles.opening} aria-label="Introduction">
      <div className={styles.sticky}>
        <div
          ref={stage}
          className={styles.stage}
          data-drawn={ready ? "true" : "false"}
          style={{ transformOrigin: `50% ${((SCREEN.y + SCREEN.h / 2) / VB_H) * 100}%` }}
        >
          <svg className={styles.desk} viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden="true">
            <defs>
              <filter id="pencil" x="-2%" y="-2%" width="104%" height="104%">
                <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" />
                <feDisplacementMap in="SourceGraphic" scale="2.2" />
              </filter>
            </defs>
            <g filter="url(#pencil)">
              <path className={styles.hatch} d={HATCH} />
              {STROKES.map(([d, delay], i) => (
                <g key={i} style={{ ["--d" as string]: `${delay}s` }}>
                  <path className={styles.ink} d={d} pathLength={1} />
                  <path className={styles.inkGhost} d={d} pathLength={1} />
                </g>
              ))}
            </g>
          </svg>

          <div
            className={styles.screen}
            style={{
              left: `${(SCREEN.x / VB_W) * 100}%`,
              top: `${(SCREEN.y / VB_H) * 100}%`,
              width: `${(SCREEN.w / VB_W) * 100}%`,
              height: `${(SCREEN.h / VB_H) * 100}%`,
            }}
            aria-hidden="true"
          >
            <Hero mini />
          </div>
        </div>

        <p ref={hint} className={styles.hint} aria-hidden="true">
          scroll to come closer
          <svg viewBox="0 0 24 40">
            <path d="M12 2 C 10 14, 14 24, 12 36 M5 29 L12 37 L19 29" />
          </svg>
        </p>

        <div ref={hero} id="hero" className={styles.heroLayer} tabIndex={-1}>
          <Hero />
        </div>
      </div>
    </section>
  );
}
