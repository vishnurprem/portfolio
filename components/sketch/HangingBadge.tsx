"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import s from "./pages.module.css";

/**
 * An ID card on a lanyard that hangs from the top of the screen.
 * It is a damped pendulum: it sways in a light breeze, swings when the page
 * scrolls, and can be grabbed and flung. The strands lag behind the swing so
 * they read as cord, not a stick. Reduced motion: it simply hangs still.
 */

const STRAP = 230; // strap length in px (svg units)
const W = 60; // svg width

// pencil strands: [top x offset, bottom x offset, bow]
const STRANDS: [number, number, number][] = [
  [-13, -2.5, -5],
  [-5, -1, -2],
  [4, 1, 2],
  [12, 2.5, 6],
];

/** Self-roasts. A tap deals the next one. */
const ROASTS = [
  "Moves things 2px to the left. Calls it a redesign.",
  "Wears sunglasses indoors. Says it's for the contrast ratio.",
  "Names files final_final_v3. Means it every time.",
  "Hair takes longer to set up than the design system.",
  "Will fix your kerning. Nobody asked.",
  "Says “let's keep it simple”, then adds one more animation.",
];

export function HangingBadge() {
  const swing = useRef<HTMLDivElement>(null);
  const [roast, setRoast] = useState(0);
  const dragged = useRef(false);
  const kickRef = useRef<(v: number) => void>(() => {});
  const paths = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const el = swing.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let theta = 0; // radians, + = swung right
    let omega = 0; // radians / s
    let dragging = false;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let lastScroll = window.scrollY;
    const t0 = last;

    const G = 26; // g / L, sets the period (about 1.2 s)
    const DAMP = 0.85;

    const draw = () => {
      el.style.transform = `rotate(${theta}rad)`;
      // strands bow against the direction of travel
      const lag = Math.max(-14, Math.min(14, -omega * 6));
      paths.current.forEach((p, i) => {
        if (!p) return;
        const [top, bottom, bow] = STRANDS[i];
        const x0 = W / 2 + top;
        const x1 = W / 2 + bottom;
        const cx = W / 2 + top * 0.55 + bow + lag;
        p.setAttribute("d", `M${x0} 0 Q${cx} ${STRAP * 0.55} ${x1} ${STRAP}`);
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!dragging) {
        const t = (now - t0) / 1000;
        const breeze = 0.9 * Math.sin(t * 0.9) + 0.45 * Math.sin(t * 2.3 + 1.7);
        const alpha = -G * Math.sin(theta) - DAMP * omega + breeze;
        omega += alpha * dt;
        theta += omega * dt;
      }
      draw();
      if (visible) raf = requestAnimationFrame(tick);
    };

    // grab and fling
    let pivotX = 0;
    let pivotY = 0;
    let prevTheta = 0;
    let prevT = 0;
    let grabOffset = 0;
    let downX = 0;
    let downY = 0;
    // CSS rotate is clockwise, which swings the card's bottom to the left
    const angleTo = (x: number, y: number) =>
      Math.max(-1.1, Math.min(1.1, Math.atan2(-(x - pivotX), Math.max(1, y - pivotY))));
    const card = el.querySelector<HTMLElement>("[data-grab]");
    const down = (e: PointerEvent) => {
      // the pivot is the top centre of the strap, which never moves
      const top = el.parentElement!.getBoundingClientRect();
      pivotX = top.left + top.width / 2;
      pivotY = top.top;
      dragging = true;
      dragged.current = false;
      downX = e.clientX;
      downY = e.clientY;
      grabOffset = angleTo(e.clientX, e.clientY) - theta;
      prevTheta = theta;
      prevT = performance.now();
      card?.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) dragged.current = true;
      if (!dragged.current) return;
      const now = performance.now();
      const next = Math.max(-1.1, Math.min(1.1, angleTo(e.clientX, e.clientY) - grabOffset));
      const dt = Math.max(0.008, (now - prevT) / 1000);
      omega = (next - prevTheta) / dt;
      theta = next;
      prevTheta = next;
      prevT = now;
    };
    const up = () => {
      dragging = false;
      if (dragged.current) omega = Math.max(-8, Math.min(8, omega));
    };
    kickRef.current = (v) => (omega += v);
    card?.addEventListener("pointerdown", down);
    card?.addEventListener("pointermove", move);
    card?.addEventListener("pointerup", up);
    card?.addEventListener("pointercancel", up);

    // scrolling gives it a nudge
    const onScroll = () => {
      const y = window.scrollY;
      omega += Math.max(-1.5, Math.min(1.5, (y - lastScroll) * 0.012));
      lastScroll = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // a little kick when the visitor enters from the preloader
    const kick = () => (omega += 1.6);
    const mo = new MutationObserver(() => {
      if (document.documentElement.dataset.entered === "true") {
        setTimeout(kick, 900);
        mo.disconnect();
      }
    });
    if (document.documentElement.dataset.entered === "true") omega = 0.9;
    else mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-entered"] });

    // only animate while on screen
    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(el);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      card?.removeEventListener("pointerdown", down);
      card?.removeEventListener("pointermove", move);
      card?.removeEventListener("pointerup", up);
      card?.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className={s.badgeDrop}>
      <div className={s.badge} ref={swing}>
        <svg className={s.strap} viewBox={`0 0 ${W} ${STRAP + 26}`} aria-hidden="true">
          {STRANDS.map(([top, bottom, bow], i) => (
            <path
              key={i}
              ref={(p) => {
                paths.current[i] = p;
              }}
              d={`M${W / 2 + top} 0 Q${W / 2 + top * 0.55 + bow} ${STRAP * 0.55} ${W / 2 + bottom} ${STRAP}`}
            />
          ))}
          {/* the clip: a loop the strands gather into, and a tab down to the card */}
          <rect x={W / 2 - 6} y={STRAP - 4} width="12" height="12" rx="5" />
          <circle cx={W / 2} cy={STRAP + 2} r="2" />
          <path d={`M${W / 2 - 4} ${STRAP + 8} L${W / 2 - 4} ${STRAP + 24} M${W / 2 + 4} ${STRAP + 8} L${W / 2 + 4} ${STRAP + 24}`} />
        </svg>
        <button
          type="button"
          className={s.badgeCard}
          data-grab
          onClick={() => {
            if (dragged.current) return;
            setRoast((r) => (r + 1) % ROASTS.length);
            kickRef.current(Math.random() > 0.5 ? 1.4 : -1.4);
          }}
        >
          <span className={s.badgeHello}>official visitor pass</span>
          <Image
            src="/images/sketch-face-ink.webp"
            alt="A black ink caricature of Vishnu: swept-up hair, sunglasses and a big grin."
            width={469}
            height={520}
            sizes="10rem"
            className={s.badgeFace}
            draggable={false}
            priority
          />
          <span className={s.badgeRoast} aria-live="polite">
            {ROASTS[roast]}
          </span>
          <span className={s.badgeRole}>tap for another roast</span>
        </button>
      </div>
    </div>
  );
}
