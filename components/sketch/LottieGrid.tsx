"use client";

import { useEffect, useRef, useState } from "react";
import s from "./lottie.module.css";

export type LottieItem = { src: string; label: string; dark?: boolean };

/** One Lottie animation: loads lottie-web lazily, plays only while on screen. */
function LottieTile({ src, label, dark }: LottieItem) {
  const box = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const anim = useRef<{ play: () => void; pause: () => void; destroy: () => void } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let visible = false;
    let io: IntersectionObserver | null = null;
    import("lottie-web/build/player/lottie_svg").then(({ default: lottie }) => {
      if (cancelled) return;
      const a = lottie.loadAnimation({ container: el, renderer: "svg", loop: true, autoplay: false, path: src });
      anim.current = a;
      if (reduced) { a.goToAndStop(a.totalFrames ? a.totalFrames - 1 : 0, true); setPaused(true); return; }
      io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) a.play(); else a.pause(); }, { threshold: 0.25 });
      io.observe(el);
    });
    return () => { cancelled = true; io?.disconnect(); anim.current?.destroy(); anim.current = null; };
  }, [src]);

  const toggle = () => {
    const a = anim.current; if (!a) return;
    if (paused) a.play(); else a.pause();
    setPaused(!paused);
  };

  return (
    <figure className={s.tile} data-dark={dark ? "true" : undefined}>
      <div ref={box} className={s.stage} role="img" aria-label={label} />
      <figcaption>
        <span>{label}</span>
        <button type="button" onClick={toggle} aria-label={paused ? `Play ${label}` : `Pause ${label}`}>
          {paused ? "Play ▸" : "Pause ❚❚"}
        </button>
      </figcaption>
    </figure>
  );
}

export function LottieGrid({ items }: { items: LottieItem[] }) {
  return (
    <div className={s.grid} data-count={items.length} data-reveal>
      {items.map((it) => <LottieTile key={it.src} {...it} />)}
    </div>
  );
}
