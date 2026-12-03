"use client";

import { useRef, type ReactNode } from "react";

/**
 * Feeds normalised pointer position into --tx/--ty on the poster so its art
 * and title shift on separate planes. Fine pointers only; inert under
 * reduced motion (the CSS transition is zeroed and values stay at 0).
 */
export function PosterTilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const set = (x: number, y: number) => {
    const poster = ref.current?.firstElementChild as HTMLElement | null;
    poster?.style.setProperty("--tx", x.toFixed(3));
    poster?.style.setProperty("--ty", y.toFixed(3));
  };

  return (
    <div
      ref={ref}
      className={className}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => set(0, 0)}
    >
      {children}
    </div>
  );
}
