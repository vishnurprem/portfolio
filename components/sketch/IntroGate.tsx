"use client";

import { memo, useEffect, useRef, useState } from "react";
import styles from "./intro.module.css";
import { INTRO_KEY } from "./introKey";

const LINES = ["Hey, welcome to my desk.", "Pull up a chair, I'll show you around."];
const TYPE_MS = 40;
const HOLD_MS = 900;
const ZOOM_MS = 1400;

/* The old PC, drawn in an 800×600 box. Its screen sits at x 258–542, y 124–336. */
const VB_W = 800;
const VB_H = 600;
const SCREEN = { x: 258, y: 124, w: 284, h: 212 };

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** [path, delay in s], in the order the pencil draws them. */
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

/** The traced logo. Memoised so typing re-renders never reset its strokes. */
const TracedLogo = memo(function TracedLogo({ svg, logoRef }: { svg: string; logoRef: React.RefObject<HTMLDivElement | null> }) {
  useEffect(() => {
    logoRef.current?.querySelectorAll("path").forEach((p) => p.setAttribute("pathLength", "1"));
  }, [logoRef]);
  return (
    <div ref={logoRef} className={styles.logo} role="img" aria-label="Vishnu R Prem" dangerouslySetInnerHTML={{ __html: svg }} />
  );
});

/** The PC drawing, memoised for the same reason. */
const OldPc = memo(function OldPc() {
  return (
    <svg className={styles.pc} viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden="true">
      <defs>
        <filter id="pencil" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.2" />
        </filter>
      </defs>
      <g filter="url(#pencil)">
        <path className={styles.hatch} d={HATCH} />
        {STROKES.map(([d, delay], i) => (
          <path key={i} className={styles.ink} d={d} pathLength={1} style={{ ["--d" as string]: `${delay}s` }} />
        ))}
      </g>
    </svg>
  );
});

/**
 * The pencil preloader. The old PC draws itself, the script logo traces on its
 * screen and two lines type out; then it waits for the visitor. Start, a scroll,
 * a swipe or Enter zooms the camera into the screen: the logo grows until it sits
 * exactly on the hero's logo, the desk and paper fade away around it, and the
 * hero takes over without a cut. Shown once per session.
 */
export function IntroGate({ logoSvg }: { logoSvg: string }) {
  const startBtn = useRef<HTMLButtonElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState("");
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    let seen = html.dataset.introSeen === "true";
    try {
      seen ||= !!sessionStorage.getItem(INTRO_KEY);
    } catch {}
    if (seen) {
      html.dataset.introSeen = "true";
      html.dataset.entered = "true";
      setGone(true);
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    html.style.overflow = "hidden";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let alive = true;
    let entered = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));

    const finish = () => {
      if (!alive) return;
      html.style.overflow = "";
      setGone(true);
    };

    /** Zoom into the screen and hand the logo to the hero. */
    const zoomIn = () => {
      const st = stage.current;
      const lg = logo.current;
      const ld = loader.current;
      // the hero's logo sits in its final place, hidden, while ours flies onto it
      html.dataset.handoff = "flying";
      const target = document.querySelector<HTMLElement>("#hero-title img");
      if (!st || !lg || !ld || !target) {
        delete html.dataset.handoff;
        html.dataset.entered = "true";
        setLeaving(true);
        window.setTimeout(finish, 900);
        return;
      }
      const s = st.getBoundingClientRect();
      const l = lg.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      const k = t.width / l.width;
      const tx = t.left - s.left - (l.left - s.left) * k;
      const ty = t.top - s.top - (l.top - s.top) * k;

      ld.dataset.zoom = "true";
      const ease = "cubic-bezier(0.65, 0, 0.35, 1)";
      st.animate([{ transform: "none" }, { transform: `translate(${tx}px, ${ty}px) scale(${k})` }], {
        duration: ZOOM_MS,
        easing: ease,
        fill: "forwards",
      });
      // the desk fades as the camera passes through the screen
      st.querySelector("svg")?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], {
        duration: ZOOM_MS,
        fill: "forwards",
      });
      // the paper goes last, revealing the hero around the landing logo
      ld.animate(
        [{ backgroundColor: "var(--paper)" }, { backgroundColor: "var(--paper)", offset: 0.6 }, { backgroundColor: "transparent" }],
        { duration: ZOOM_MS, fill: "forwards" },
      );
      // the rest of the hero starts arriving while the logo is still in flight
      timers.push(window.setTimeout(() => (html.dataset.entered = "true"), ZOOM_MS * 0.5));
      timers.push(
        window.setTimeout(() => {
          html.dataset.handoff = "done";
          finish();
        }, ZOOM_MS),
      );
    };

    const enter = () => {
      if (entered) return;
      entered = true;
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      document.getElementById("main")?.focus({ preventScroll: true });
      if (reduced) {
        html.dataset.entered = "true";
        setLeaving(true);
        finish();
        return;
      }
      zoomIn();
    };

    (async () => {
      if (reduced) {
        setLine(LINES[0]);
      } else {
        await wait(2400); // the PC and the logo draw first
        for (const l of LINES) {
          for (let i = 1; i <= l.length; i++) {
            if (!alive) return;
            setLine(l.slice(0, i));
            await wait(TYPE_MS);
          }
          await wait(HOLD_MS);
        }
      }
      await document.fonts.ready;
      if (!alive) return;
      setReady(true);
    })();

    // any intent to move on counts, once the drawing has had a moment
    const t0 = performance.now();
    const intent = () => performance.now() - t0 > 900 && enter();
    const onKey = (e: KeyboardEvent) => {
      if (["Enter", " ", "ArrowDown", "PageDown", "Escape"].includes(e.key)) {
        e.preventDefault();
        intent();
      }
    };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => touchY - e.touches[0].clientY > 30 && intent();
    const onWheel = (e: WheelEvent) => e.deltaY > 8 && intent();
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    const btn = startBtn.current;
    btn?.addEventListener("click", enter);

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      btn?.removeEventListener("click", enter);
      html.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={loader}
      className={styles.loader}
      data-leaving={leaving ? "true" : "false"}
      data-ready={ready ? "true" : "false"}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome"
    >
      <div className={styles.inner}>
        <div ref={stage} className={styles.stage}>
          <OldPc />
          <div
            className={styles.screen}
            style={{
              left: `${(SCREEN.x / VB_W) * 100}%`,
              top: `${(SCREEN.y / VB_H) * 100}%`,
              width: `${(SCREEN.w / VB_W) * 100}%`,
              height: `${(SCREEN.h / VB_H) * 100}%`,
            }}
          >
            <TracedLogo svg={logoSvg} logoRef={logo} />
          </div>
        </div>
        <p className={styles.line} aria-live="polite">
          {line}
          <span className={styles.caret} aria-hidden="true" />
        </p>
        <div className={styles.actions}>
          {/* scrolling is the way in; the prompt is also a button for a tap, a click or Enter */}
          <button ref={startBtn} type="button" className={styles.scrollStart} tabIndex={ready ? 0 : -1}>
            <span>scroll to start</span>
            <svg viewBox="0 0 24 40" aria-hidden="true">
              <path d="M12 2 C 10 14, 14 24, 12 36 M5 29 L12 37 L19 29" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
