import styles from "./pages.module.css";

/** A hand-drawn underline that draws itself when its parent is revealed. */
export function Scribble({ className = "" }: { className?: string }) {
  return (
    <svg className={`${styles.scribble} ${className}`} viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 9 C 90 3, 200 12, 300 6 S 380 5, 397 8" pathLength={1} />
    </svg>
  );
}

/* Small pencil doodles that float around the hero. Decorative only. */
const SHAPES: Record<string, string> = {
  star: "M20 3 L24 15 L37 15 L27 23 L31 36 L20 28 L9 36 L13 23 L3 15 L16 15 Z",
  spiral: "M20 20 m0 0 c3 0 4 3 2 5 c-3 3 -9 1 -9 -4 c0 -6 7 -9 12 -6 c6 3 6 13 -1 16 c-8 4 -17 -2 -17 -11",
  arrow: "M4 30 C 12 18, 22 12, 34 8 M24 5 L35 8 L29 18",
  squiggle: "M3 22 C 8 10, 13 34, 18 22 S 28 10, 33 22 S 38 30, 38 22",
  circle: "M20 4 C 31 4, 37 12, 36 21 C 35 31, 27 37, 19 36 C 9 35, 3 28, 4 19 C 5 10, 12 5, 22 5",
  plus: "M20 6 V34 M6 20 H34",
  cursor: "M8 4 L8 32 L15 25 L20 36 L25 34 L20 23 L30 23 Z",
};

export function Doodle({ shape, className = "", style }: { shape: keyof typeof SHAPES; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`${styles.doodle} ${className}`} style={style} viewBox="0 0 40 40" aria-hidden="true">
      <path d={SHAPES[shape]} pathLength={1} />
    </svg>
  );
}
