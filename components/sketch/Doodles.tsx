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
export const SHAPES: Record<string, string> = {
  star: "M20 3 L24 15 L37 15 L27 23 L31 36 L20 28 L9 36 L13 23 L3 15 L16 15 Z",
  spiral: "M20 20 m0 0 c3 0 4 3 2 5 c-3 3 -9 1 -9 -4 c0 -6 7 -9 12 -6 c6 3 6 13 -1 16 c-8 4 -17 -2 -17 -11",
  arrow: "M4 30 C 12 18, 22 12, 34 8 M24 5 L35 8 L29 18",
  squiggle: "M3 22 C 8 10, 13 34, 18 22 S 28 10, 33 22 S 38 30, 38 22",
  circle: "M20 4 C 31 4, 37 12, 36 21 C 35 31, 27 37, 19 36 C 9 35, 3 28, 4 19 C 5 10, 12 5, 22 5",
  plus: "M20 6 V34 M6 20 H34",
  // the things outside the screen: rides, films, hills, beaches, travel, fresh air
  motorcycle:
    "M2 29 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M26 29 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M8 29 L13 22 M32 29 L27 17 L29 12 M26 12 H33 M5 19 H15 C 17 15, 24 14, 27 18 L13 22 M15 23 H23 V29 H15 Z M14 31 H3 M30 16 L34 15",
  clapper: "M6 16 H34 V34 H6 Z M6 16 L5 9 L33 4 L34 11 Z M12 8 L15 14 M19 7 L22 13 M26 6 L29 12 M6 22 H34",
  hills: "M2 33 L13 17 L19 25 L27 12 L38 33 M23 18 L27 21 L31 18 M7 9 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0",
  beach:
    "M21 34 C 21 26, 20 18, 17 12 M17 12 C 12 8, 7 9, 4 13 M17 12 C 20 6, 26 6, 30 9 M17 12 C 13 13, 10 17, 10 21 M17 12 C 22 12, 27 15, 28 19 M2 36 C 6 33, 10 39, 14 36 S 22 33, 26 36 S 34 39, 38 36",
  // games
  gamepad:
    "M11 13 H29 C 35 13, 38 20, 37 27 C 36 32, 31 33, 28 29 L25 25 H15 L12 29 C 9 33, 4 32, 3 27 C 2 20, 5 13, 11 13 Z M10 17 V25 M6 21 H14 M26 19 a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0 M30 23 a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0",
  joystick:
    "M6 34 H34 L31 27 H9 Z M20 27 V15 M15 10 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M26 23 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0",
  pixelHeart:
    "M10 11 H16 V13 H18 V15 H22 V13 H24 V11 H30 V13 H32 V21 H30 V23 H28 V25 H26 V27 H24 V29 H22 V31 H18 V29 H16 V27 H14 V25 H12 V23 H10 V21 H8 V13 H10 Z",
  plane:"M4 21 L36 7 L23 33 L18 24 Z M18 24 L36 7 M18 24 L17 31 L22 28",
  wind: "M3 14 H24 C 30 14, 30 6, 25 6 C 21 6, 21 11, 24 11 M3 22 H32 C 38 22, 38 30, 33 30 C 29 30, 29 25, 32 25 M3 30 H17",
};

export function Doodle({ shape, className = "", style }: { shape: keyof typeof SHAPES; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`${styles.doodle} ${className}`} style={style} viewBox="0 0 40 40" aria-hidden="true">
      <path d={SHAPES[shape]} pathLength={1} />
    </svg>
  );
}
