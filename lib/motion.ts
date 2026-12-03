"use client";

import { useEffect, useRef, useState } from "react";

/** Mirrors the CSS motion tokens for GSAP. */
export const motion = {
  dur: { micro: 0.18, component: 0.45, editorial: 0.85, cinematic: 1.2 },
  ease: {
    out: "expo.out",
    inOut: "power3.inOut",
    in: "power2.in",
  },
} as const;

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * Adds `.is-in` to the element once it enters the viewport.
 * Pairs with .reveal-line / .reveal-soft / .reveal-frame in motion.css.
 */
export function useReveal<T extends HTMLElement>(options?: { threshold?: number; rootMargin?: string }) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: options?.threshold ?? 0.2, rootMargin: options?.rootMargin ?? "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [options?.threshold, options?.rootMargin]);
  return ref;
}
