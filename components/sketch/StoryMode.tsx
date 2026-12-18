import type { CSSProperties } from "react";
import Link from "next/link";
import s from "./story-mode.module.css";

/** Sparks thrown out of the portal on hover: angle, colour and a small stagger. */
const SPARKS = [
  { a: -150, c: "#ff4fa3" },
  { a: -105, c: "#00e5ff" },
  { a: -60, c: "#fdfdfb" },
  { a: -20, c: "#7b2cff" },
  { a: 25, c: "#ff4fa3" },
  { a: 70, c: "#00e5ff" },
  { a: 115, c: "#7b2cff" },
  { a: 160, c: "#fdfdfb" },
];

/**
 * Entry to the life story (the arcade portal at /aboutv2).
 * Hover or focus opens a little portal: the vortex spins, the pixel player is pulled in,
 * rings ripple out and sparks fly. Reduced motion keeps it still.
 */
export function StoryModeLink({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <Link href="/aboutv2" className={s.story} data-size={size} aria-label="Play Story Mode: my life story as a scroll-through game">
      <span className={s.portal} aria-hidden="true">
        <span className={s.rings}>
          <b />
          <b />
          <b />
        </span>
        <span className={s.sparks}>
          {SPARKS.map((p, i) => (
            <b key={p.a} style={{ "--a": `${p.a}deg`, "--c": p.c, "--d": `${(i % 4) * 0.12}s` } as CSSProperties} />
          ))}
        </span>
        <span className={s.sprite}>
          <span className={s.vortex} />
          <i />
        </span>
      </span>
      <span className={s.text}>
        <span className={s.label}>Story Mode</span>
      </span>
    </Link>
  );
}
