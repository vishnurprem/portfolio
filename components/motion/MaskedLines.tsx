import type { ReactNode } from "react";

/**
 * Splits a headline into masked lines (server-safe — no client JS).
 * Pair with <Reveal> or another `.is-in` trigger; see motion.css.
 */
export function MaskedLines({ lines }: { lines: ReactNode[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="reveal-line" style={{ ["--i" as string]: i }}>
          <span>{line}</span>
        </span>
      ))}
    </>
  );
}
