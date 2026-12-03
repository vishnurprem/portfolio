"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { heroFragments, type Fragment } from "@/content/fragments";
import { HERO_IN_EVENT } from "@/components/opening/replay";
import { audio } from "@/lib/audio/AudioManager";
import { track } from "@/lib/analytics";
import { SYMBOLS } from "./symbols";
import styles from "./HeroFragments.module.css";

type Live = { cx: number; cy: number; px: number; py: number; tx: number; ty: number; dx: number; dy: number };

/**
 * The fragments assemble into one identity when the hero arrives, lean
 * towards / away from the pointer, can be dragged and spring home, and the
 * meaningful ones open a short memory. All motion is transform-only and runs
 * outside React (no state updates per pointer move).
 */
export function HeroFragments() {
  const root = useRef<HTMLUListElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const live = useRef<Live[]>(heroFragments.map(() => ({ cx: 0, cy: 0, px: 0, py: 0, tx: 0, ty: 0, dx: 0, dy: 0 })));
  const [open, setOpen] = useState<Fragment | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const suppressClick = useRef(false);

  const write = useCallback((i: number) => {
    const el = items.current[i]?.querySelector<HTMLElement>("[data-move]");
    const s = live.current[i];
    if (el) el.style.transform = `translate3d(${(s.px + s.dx).toFixed(2)}px, ${(s.py + s.dy).toFixed(2)}px, 0)`;
  }, []);

  /* ------------------------------------------------- entrance assembly */
  useEffect(() => {
    const list = root.current;
    if (!list) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layer = list.closest<HTMLElement>("[data-hero-layer]");
    let played = false;

    const play = async () => {
      if (played) return;
      played = true;
      list.dataset.in = "1";
      if (reduce) return;
      const { gsap } = await import("gsap");
      const els = items.current.filter(Boolean) as HTMLLIElement[];
      const box = list.getBoundingClientRect();
      els.forEach((li, i) => {
        const r = li.getBoundingClientRect();
        const vx = r.left + r.width / 2 - (box.left + box.width / 2);
        const vy = r.top + r.height / 2 - (box.top + box.height / 2);
        const len = Math.hypot(vx, vy) || 1;
        const inner = li.querySelector("[data-in]");
        gsap.fromTo(
          inner,
          { x: (vx / len) * 260, y: (vy / len) * 220, rotation: (i % 2 ? 1 : -1) * 70, scale: 0.3, opacity: 0 },
          { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.15, ease: "back.out(1.5)", delay: 0.15 + i * 0.045 },
        );
      });
      [0, 160, 340, 520].forEach((ms) => window.setTimeout(() => audio.sfx("pop"), 300 + ms));
    };

    if (!layer || layer.dataset.in) void play();
    const onIn = () => void play();
    window.addEventListener(HERO_IN_EVENT, onIn);
    return () => window.removeEventListener(HERO_IN_EVENT, onIn);
  }, []);

  /* --------------------------------- pointer parallax + gentle repulsion */
  useEffect(() => {
    const list = root.current;
    const hero = list?.closest<HTMLElement>("section");
    if (!list || !hero) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let idle = 0;
    let px = -1e4;
    let py = -1e4;
    let w = 0;
    let h = 0;

    const measure = () => {
      const hb = hero.getBoundingClientRect();
      w = hb.width;
      h = hb.height;
      items.current.forEach((li, i) => {
        if (!li) return;
        const r = li.getBoundingClientRect();
        live.current[i].cx = r.left - hb.left + r.width / 2;
        live.current[i].cy = r.top - hb.top + r.height / 2;
      });
    };

    const loop = () => {
      raf = 0;
      let moving = false;
      live.current.forEach((s, i) => {
        const f = heroFragments[i];
        const depth = f.d.z;
        // parallax: lean away from the pointer, deeper fragments move more
        let tx = ((px - w / 2) / w) * -28 * depth;
        let ty = ((py - h / 2) / h) * -22 * depth;
        // repulsion: make room when the pointer comes close
        const vx = s.cx - px;
        const vy = s.cy - py;
        const dist = Math.hypot(vx, vy);
        if (dist < 150 && dist > 0) {
          const push = ((150 - dist) / 150) * 22;
          tx += (vx / dist) * push;
          ty += (vy / dist) * push;
        }
        s.tx = tx;
        s.ty = ty;
        s.px += (s.tx - s.px) * 0.1;
        s.py += (s.ty - s.py) * 0.1;
        if (Math.abs(s.tx - s.px) > 0.1 || Math.abs(s.ty - s.py) > 0.1) moving = true;
        write(i);
      });
      if (moving || performance.now() - idle < 400) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const hb = hero.getBoundingClientRect();
      px = e.clientX - hb.left;
      py = e.clientY - hb.top;
      idle = performance.now();
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onLeave = () => {
      px = w / 2;
      py = h / 2;
      idle = performance.now();
      if (!raf) raf = requestAnimationFrame(loop);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", measure);
    };
  }, [write]);

  /* ------------------------------------------------------------- drag */
  const onPointerDown = (i: number) => (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    if (e.button !== 0) return;
    const target = e.currentTarget;
    const s = live.current[i];
    const sx = e.clientX - s.dx;
    const sy = e.clientY - s.dy;
    let dragging = false;
    const startX = e.clientX;
    const startY = e.clientY;
    target.setPointerCapture(e.pointerId);

    const move = (ev: PointerEvent) => {
      if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 5) {
        dragging = true;
        items.current[i]?.setAttribute("data-dragging", "");
      }
      if (!dragging) return;
      s.dx = ev.clientX - sx;
      s.dy = ev.clientY - sy;
      write(i);
    };
    const up = async () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
      items.current[i]?.removeAttribute("data-dragging");
      if (!dragging) return;
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 50);
      audio.sfx("boing");
      const { gsap } = await import("gsap");
      gsap.to(s, { dx: 0, dy: 0, duration: 1.1, ease: "elastic.out(1, 0.38)", onUpdate: () => write(i) });
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };

  /* ---------------------------------------------------- memory card */
  const openMemory = (f: Fragment, btn: HTMLButtonElement) => {
    if (suppressClick.current) return;
    opener.current = btn;
    setOpen(f);
    audio.sfx("blip");
    track("fragment_explored", { fragment: f.id });
  };

  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const memories = heroFragments.filter((f) => f.memory);

  return (
    <>
      <ul ref={root} className={styles.list} aria-label="Fragments of me — click a doodle to open a memory">
        {heroFragments.map((f, i) => {
          const Sym = SYMBOLS[f.symbol];
          const style = {
            ["--x" as string]: `${f.d.x}%`,
            ["--y" as string]: `${f.d.y}%`,
            ["--s" as string]: f.d.s,
            ["--r" as string]: `${f.d.r}deg`,
            ["--mx" as string]: f.m ? `${f.m.x}%` : undefined,
            ["--my" as string]: f.m ? `${f.m.y}%` : undefined,
            ["--ms" as string]: f.m ? f.m.s : undefined,
          } as React.CSSProperties;
          return (
            <li
              key={f.id}
              ref={(el) => {
                items.current[i] = el;
              }}
              className={styles.item}
              style={style}
              data-back={f.d.back || undefined}
              data-mobile={f.m ? "" : undefined}
              aria-hidden={f.memory ? undefined : true}
            >
              <div className={styles.in} data-in>
                <div className={styles.move} data-move>
                  {f.memory ? (
                    <button
                      type="button"
                      className={`${styles.body} ${styles.interactive}`}
                      onPointerDown={onPointerDown(i)}
                      onClick={(e) => openMemory(f, e.currentTarget)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && audio.sfx("pop")}
                      aria-label={`${f.label}: ${f.hint}. Open memory.`}
                      aria-haspopup="dialog"
                    >
                      <Sym className={styles.svg} />
                      <span className={`t-mono ${styles.tip}`} aria-hidden="true">
                        <b>{f.label}</b>
                        {f.hint}
                      </span>
                    </button>
                  ) : (
                    <div className={styles.body} onPointerDown={onPointerDown(i)}>
                      <Sym className={styles.svg} />
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {open &&
        createPortal(
        <div
          className={styles.card}
          role="dialog"
          aria-modal="false"
          aria-labelledby="memory-title"
          ref={(el) => el?.querySelector<HTMLButtonElement>("[data-close]")?.focus({ preventScroll: true })}
        >
          <div className={styles.cardHead}>
            <span className="t-pixel">
              Memory {String(memories.indexOf(open) + 1).padStart(2, "0")}/{String(memories.length).padStart(2, "0")}
            </span>
            <button type="button" className={styles.close} onClick={close} data-close aria-label="Close memory">
              ×
            </button>
          </div>
          <div className={styles.cardBody}>
            <span className={styles.cardSym} aria-hidden="true">
              {SYMBOLS[open.symbol]({ className: styles.svg })}
            </span>
            <div>
              <p id="memory-title" className={styles.cardTitle}>
                {open.hint}
              </p>
              <p className={styles.cardText}>{open.memory}</p>
            </div>
          </div>
          {open.image ? (
            <div className={styles.cardImg}>
              <Image src={open.image.src} alt={open.image.alt} fill sizes="320px" className={styles.img} />
            </div>
          ) : (
            <p className={styles.cardNoImg}>
              <span className="placeholder-tag">Photo — awaiting Vishnu&rsquo;s archive</span>
            </p>
          )}
          {open.link && (
            <Link href={open.link.href} className={`link-line ${styles.cardLink}`} onClick={() => setOpen(null)}>
              {open.link.label} →
            </Link>
          )}
        </div>,
          document.body,
        )}
    </>
  );
}
