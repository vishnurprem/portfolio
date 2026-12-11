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

/* keyboard keys, drawn in perspective: each row follows the slanted sides of the board */
const KB = { top: 516, bot: 562, topL: 184, topR: 616, slant: 28 / 46 };
const rowKeys = (row: number) => {
  const y0 = 519 + row * 10.6;
  const y1 = y0 + 7.6;
  const l0 = KB.topL - (y0 - KB.top) * KB.slant + 9;
  const r0 = KB.topR + (y0 - KB.top) * KB.slant - 9;
  const l1 = KB.topL - (y1 - KB.top) * KB.slant + 9;
  const r1 = KB.topR + (y1 - KB.top) * KB.slant - 9;
  // the bottom row has a space bar in the middle
  const cuts = row === 4 ? [0, 0.12, 0.24, 0.36, 0.7, 0.8, 0.9, 1] : range(0, 14, 1).map((i) => i / 14);
  const out: string[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i];
    const b = cuts[i + 1];
    const g = 0.12 / 14; // gap between keys
    const x = (l: number, r: number, t: number) => (l + (r - l) * t).toFixed(1);
    out.push(
      `M${x(l0, r0, a + g)} ${y0} L${x(l0, r0, b - g)} ${y0} L${x(l1, r1, b - g)} ${y1.toFixed(1)} L${x(l1, r1, a + g)} ${y1.toFixed(1)} Z`,
    );
  }
  return out.join(" ");
};

/** [path, delay in s], in the order the pencil draws them. */
const STROKES: [string, number][] = [
  // desk line
  ["M10 494 C200 490 600 497 790 491", 0],
  // monitor: body, the recessed bezel, the screen, its side, glare
  ["M236 86 H564 Q584 86 584 106 V374 Q584 394 564 394 H236 Q216 394 216 374 V106 Q216 86 236 86 Z", 0.15],
  ["M252 106 H548 Q562 106 562 120 V340 Q562 354 548 354 H252 Q238 354 238 340 V120 Q238 106 252 106 Z", 0.35],
  ["M272 124 H528 Q542 124 542 138 V322 Q542 336 528 336 H272 Q258 336 258 322 V138 Q258 124 272 124 Z", 0.5],
  ["M576 92 L612 116 Q618 120 618 128 V354 Q618 362 612 366 L578 390", 0.6],
  ["M276 148 L306 128 M278 166 L330 132", 0.7],
  ["M262 374 H314", 0.75],
  ["M507 374 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M525 374 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0", 0.8],
  ["M326 394 V401 H376 V394 M424 394 V401 H474 V394", 0.85],
  // system unit: body, side, power, vents, floppy drive, light
  ["M176 402 H624 Q632 402 632 410 V482 Q632 490 624 490 H176 Q168 490 168 482 V410 Q168 402 176 402 Z", 0.9],
  ["M632 406 L654 420 Q658 423 658 428 V474 Q658 480 653 482 L632 490", 1.0],
  ["M446 418 H606 V452 H446 Z M460 433 H592 M574 444 H592", 1.05],
  ["M196 446 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M202 446 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M232 446 H246", 1.1],
  [range(296, 416, 10).map((x) => `M${x} 432 V468`).join(" "), 1.15],
  ["M578 468 H600 Q603 468 603 471 V474 Q603 477 600 477 H578 Q575 477 575 474 V471 Q575 468 578 468 Z", 1.2],
  // keyboard: board, front edge, keys, cable
  ["M196 510 H604 Q612 510 616 516 L644 562 Q646 570 638 570 H162 Q154 570 156 562 L184 516 Q188 510 196 510 Z", 1.25],
  ["M156 566 V574 Q156 580 164 580 H636 Q644 580 644 574 V566", 1.35],
  [rowKeys(0), 1.4],
  [rowKeys(1), 1.45],
  [rowKeys(2), 1.5],
  [rowKeys(3), 1.55],
  [rowKeys(4), 1.6],
  ["M400 510 C400 500 418 496 424 490", 1.6],
  // mouse and its cable
  ["M702 532 C700 506 746 506 746 534 V552 C746 580 702 580 702 552 Z M702 538 H746 M724 510 V538", 1.65],
  ["M724 510 C726 484 694 476 658 474", 1.75],
  // mug: rim, coffee, body, handle, steam
  ["M76 450 a26 7 0 1 0 52 0 a26 7 0 1 0 -52 0", 1.65],
  ["M83 451 a19 4 0 1 0 38 0 a19 4 0 1 0 -38 0", 1.75],
  ["M76 450 V484 Q76 495 102 495 Q128 495 128 484 V450", 1.7],
  ["M128 458 C150 456 152 484 128 484 M128 465 C141 465 141 477 128 477", 1.8],
  ["M92 436 C86 426 98 420 92 408 M103 438 C97 426 109 418 103 402 M114 436 C108 426 120 420 114 410", 1.9],
  // the little marks: sparkles by the mug and the monitor, a star with a loop
  ["M56 446 L66 454 M50 462 L62 465 M62 432 L68 444", 2.0],
  ["M188 66 L206 76 M212 38 L220 60 M242 30 L240 52", 2.0],
  ["M690 94 L696 111 L714 111 L700 122 L705 140 L690 129 L675 140 L680 122 L666 111 L684 111 Z", 2.05],
  ["M686 152 C702 172 692 196 676 200 C662 203 660 188 672 186 C684 185 678 210 650 222", 2.15],
];

/* shading: cross-hatching on the sides, and cast shadows on the desk */
const HATCH = [
  // monitor side
  ...range(128, 352, 7).map((y) => `M586 ${y + 12} L614 ${y - 4}`),
  ...range(140, 352, 14).map((y) => `M588 ${y} L612 ${y + 10}`),
  // system unit side
  ...range(424, 480, 6).map((y) => `M635 ${y + 6} L655 ${y - 4}`),
  // the bezel's inner shadow along the top and left
  ...range(244, 552, 9).map((x) => `M${x} 110 L${x + 5} 118`),
  // mug body, darker on the left
  ...range(456, 490, 5).map((y) => `M79 ${y} L89 ${y - 6}`),
  ...range(458, 488, 8).map((y) => `M116 ${y} L125 ${y - 5}`),
  // shadows on the desk
  ...range(64, 146, 6).map((x) => `M${x} 503 L${x + 8} 496`),
  ...range(640, 712, 7).map((x) => `M${x} 499 L${x + 9} 492`),
  ...range(150, 652, 8).map((x) => `M${x} 588 L${x + 9} 581`),
  ...range(690, 760, 6).map((x) => `M${x} 588 L${x + 8} 582`),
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

/** The PC drawing, memoised for the same reason. Every line is drawn twice, the second a lighter, offset pass. */
const OldPc = memo(function OldPc() {
  return (
    <svg className={styles.pc} viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden="true">
      <defs>
        <filter id="pencil" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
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
  );
});

/** Three little pencil dashes, either side of the line of text. */
function Dashes({ flip = false }: { flip?: boolean }) {
  return (
    <svg className={styles.dashes} viewBox="0 0 30 30" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M4 6 L14 12 M2 16 L14 16 M4 26 L14 20" />
    </svg>
  );
}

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
        await wait(2800); // the PC and the logo draw first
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
        <div className={styles.lineRow}>
          <Dashes />
          <p className={styles.line} aria-live="polite">
            {line}
            <span className={styles.caret} aria-hidden="true" />
          </p>
          <Dashes flip />
        </div>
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
