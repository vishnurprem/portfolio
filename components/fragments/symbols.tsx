/**
 * FRAGMENTS OF ME — original illustration set (v0.1, 21 symbols).
 * Bold flat silhouettes, rounded and slightly imperfect, one limited palette,
 * a hard "print offset" shadow for the sticker feel. 100 × 100 each.
 * Designed for this site; no icon library, no emoji, no clip art.
 */

const C = {
  black: "#141512",
  ivory: "#F2EFE6",
  forest: "#244638",
  lime: "#D7FE42",
  red: "#D94A38",
  blue: "#64B7D7",
  gold: "#E7B94F",
  green: "#19B879",
  terra: "#E76A42",
  sand: "#DDD2BE",
  brown: "#8A5A2B",
};

export type SymbolId =
  | "crt"
  | "palm"
  | "bat"
  | "ball"
  | "camera"
  | "clapper"
  | "chaya"
  | "helmet"
  | "cloud"
  | "house"
  | "floppy"
  | "cassette"
  | "bezier"
  | "gear"
  | "waveform"
  | "pookalam"
  | "star"
  | "play"
  | "boat"
  | "leaf"
  | "controller";

type P = { className?: string };
const Svg = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const SYMBOLS: Record<SymbolId, (p: P) => React.ReactElement> = {
  crt: ({ className }) => (
    <Svg className={className}>
      <rect x="14" y="16" width="78" height="62" rx="12" fill={C.black} />
      <rect x="10" y="12" width="78" height="62" rx="12" fill={C.sand} />
      <rect x="19" y="20" width="60" height="42" rx="7" fill={C.blue} />
      <path d="M27 32l7 5-7 5" fill="none" stroke={C.black} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="38" y="40" width="12" height="4" rx="2" fill={C.lime} />
      <rect x="64" y="66" width="8" height="4" rx="2" fill={C.green} />
      <path d="M38 74h22l5 9H33z" fill={C.sand} />
      <rect x="27" y="82" width="44" height="7" rx="3.5" fill={C.black} />
    </Svg>
  ),
  palm: ({ className }) => (
    <Svg className={className}>
      <path d="M52 40c-6 18-8 34-4 52h8c-3-17-1-33 4-50z" fill={C.brown} />
      <path d="M52 40C40 26 22 24 8 32c14-2 28 2 38 12z" fill={C.green} />
      <path d="M54 40C64 24 82 20 95 28 81 28 68 33 58 44z" fill={C.forest} />
      <path d="M53 41C52 26 44 14 30 8c9 9 14 20 15 34z" fill={C.forest} />
      <path d="M55 41C62 30 74 26 86 30 72 36 64 42 58 48z" fill={C.green} />
      <path d="M52 42C42 44 30 54 26 68c9-10 18-16 30-20z" fill={C.green} />
      <circle cx="49" cy="46" r="5" fill={C.gold} />
      <circle cx="57" cy="47" r="5" fill={C.gold} />
    </Svg>
  ),
  bat: ({ className }) => (
    <Svg className={className}>
      {/* a cricket bat cut from a coconut palm leaf stem */}
      <path d="M22 86c-4-4-4-8 0-12l40-46c6-7 14-12 22-14 2 8-1 16-7 23L33 86c-4 4-7 4-11 0z" fill={C.brown} transform="translate(3 3)" opacity="0.35" />
      <path d="M22 86c-4-4-4-8 0-12l40-46c6-7 14-12 22-14 2 8-1 16-7 23L33 86c-4 4-7 4-11 0z" fill={C.gold} />
      <path d="M30 78l46-50" stroke={C.brown} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <path d="M8 96l15-15 6 6-15 15z" fill={C.forest} />
      <path d="M11 93l3 3M15 89l3 3M19 85l3 3" stroke={C.lime} strokeWidth="2" />
    </Svg>
  ),
  ball: ({ className }) => (
    <Svg className={className}>
      <circle cx="53" cy="53" r="36" fill={C.black} />
      <circle cx="50" cy="50" r="36" fill={C.red} />
      <path d="M30 22c14 14 18 40 4 58M70 22c-14 14-18 40-4 58" fill="none" stroke={C.ivory} strokeWidth="3" strokeDasharray="4 4" />
    </Svg>
  ),
  camera: ({ className }) => (
    <Svg className={className}>
      <circle cx="32" cy="26" r="15" fill={C.black} />
      <circle cx="60" cy="24" r="17" fill={C.black} />
      <circle cx="32" cy="26" r="5" fill={C.sand} />
      <circle cx="60" cy="24" r="6" fill={C.sand} />
      <rect x="14" y="40" width="62" height="40" rx="8" fill={C.black} />
      <path d="M76 52l16-10v36l-16-10z" fill={C.black} />
      <circle cx="40" cy="60" r="13" fill={C.gold} />
      <circle cx="40" cy="60" r="8" fill={C.black} />
      <circle cx="37" cy="57" r="2.5" fill={C.blue} />
      <circle cx="66" cy="48" r="3" fill={C.red} />
    </Svg>
  ),
  clapper: ({ className }) => (
    <Svg className={className}>
      <rect x="14" y="40" width="76" height="50" rx="5" fill={C.black} />
      <path d="M14 40l74-20 4 14-74 20z" fill={C.ivory} />
      <path d="M26 37l8-12 9-2-8 12zM47 31l8-12 9-2-8 12zM68 26l8-12 9-2-8 12z" fill={C.black} />
      <rect x="22" y="54" width="40" height="4" rx="2" fill={C.lime} />
      <rect x="22" y="64" width="26" height="4" rx="2" fill={C.ivory} />
      <rect x="22" y="74" width="34" height="4" rx="2" fill={C.ivory} />
    </Svg>
  ),
  chaya: ({ className }) => (
    <Svg className={className}>
      <path d="M38 6c-5 6 5 9 0 15M50 4c-5 7 5 10 0 17M62 6c-5 6 5 9 0 15" fill="none" stroke={C.black} strokeWidth="3" strokeLinecap="round" />
      <path d="M26 28h48l-6 64H32z" fill={C.ivory} stroke={C.black} strokeWidth="3" strokeLinejoin="round" />
      <path d="M29.5 44h41l-4.8 46H34.3z" fill={C.terra} />
      <path d="M28.6 36h42.8l-1 8H29.5z" fill="#F7E7C6" />
      <path d="M33 54h34" stroke={C.gold} strokeWidth="3" opacity="0.7" />
    </Svg>
  ),
  helmet: ({ className }) => (
    <Svg className={className}>
      <path d="M14 62C14 36 32 18 56 18c18 0 32 12 32 32v20c0 6-4 10-10 10H24c-6 0-10-4-10-10z" fill={C.black} transform="translate(3 3)" />
      <path d="M14 62C14 36 32 18 56 18c18 0 32 12 32 32v20c0 6-4 10-10 10H24c-6 0-10-4-10-10z" fill={C.red} />
      <path d="M44 44h44v18H52c-5 0-8-3-8-8z" fill={C.black} />
      <path d="M52 49h28" stroke={C.blue} strokeWidth="4" strokeLinecap="round" />
      <path d="M22 40c6-10 16-16 28-18" fill="none" stroke={C.lime} strokeWidth="5" strokeLinecap="round" />
    </Svg>
  ),
  cloud: ({ className }) => (
    <Svg className={className}>
      <path d="M24 60c-10 0-16-7-16-15s7-15 16-14c3-11 13-18 24-18 13 0 22 9 24 20 10 0 18 6 18 14s-7 13-17 13z" fill={C.blue} />
      <path d="M28 72l-5 12M46 72l-5 14M64 72l-5 12M80 70l-4 10" stroke={C.forest} strokeWidth="4" strokeLinecap="round" />
    </Svg>
  ),
  house: ({ className }) => (
    <Svg className={className}>
      <path d="M22 50h56v38H22z" fill={C.ivory} stroke={C.black} strokeWidth="3" />
      <path d="M6 54C20 50 34 32 50 18c16 14 30 32 44 36-10 2-22 0-44-2-22 2-34 4-44 2z" fill={C.terra} />
      <path d="M18 46c10-4 22-14 32-22 10 8 22 18 32 22" fill="none" stroke={C.black} strokeWidth="2" opacity="0.4" />
      <rect x="43" y="64" width="14" height="24" rx="1" fill={C.forest} />
      <rect x="28" y="62" width="9" height="9" fill={C.gold} />
      <rect x="63" y="62" width="9" height="9" fill={C.gold} />
    </Svg>
  ),
  floppy: ({ className }) => (
    <Svg className={className}>
      <path d="M16 14h60l12 12v60H16z" fill={C.forest} transform="translate(3 3)" opacity="0.4" />
      <path d="M16 14h60l12 12v60H16z" fill={C.black} />
      <rect x="30" y="14" width="36" height="22" fill="#B9B5A9" />
      <rect x="54" y="18" width="7" height="14" fill={C.black} />
      <rect x="26" y="50" width="52" height="34" rx="2" fill={C.sand} />
      <path d="M32 60h36M32 68h28M32 76h20" stroke={C.red} strokeWidth="3" />
    </Svg>
  ),
  cassette: ({ className }) => (
    <Svg className={className}>
      <rect x="8" y="22" width="84" height="56" rx="7" fill={C.gold} />
      <rect x="18" y="30" width="64" height="16" rx="3" fill={C.ivory} />
      <rect x="26" y="50" width="48" height="16" rx="8" fill={C.black} />
      <circle cx="36" cy="58" r="5" fill={C.ivory} />
      <circle cx="64" cy="58" r="5" fill={C.ivory} />
      <path d="M30 78l6-8h28l6 8z" fill={C.terra} />
    </Svg>
  ),
  bezier: ({ className }) => (
    <Svg className={className}>
      <path d="M12 78C30 14 70 86 88 22" fill="none" stroke={C.black} strokeWidth="5" strokeLinecap="round" />
      <path d="M12 78L34 24M88 22L66 76" stroke={C.forest} strokeWidth="2" strokeDasharray="3 3" />
      <rect x="6" y="72" width="12" height="12" fill={C.lime} stroke={C.black} strokeWidth="2.5" />
      <rect x="82" y="16" width="12" height="12" fill={C.lime} stroke={C.black} strokeWidth="2.5" />
      <circle cx="34" cy="24" r="5" fill={C.black} />
      <circle cx="66" cy="76" r="5" fill={C.black} />
    </Svg>
  ),
  gear: ({ className }) => (
    <Svg className={className}>
      <path
        d="M44 8h12l2 11 8 3 9-7 9 9-7 9 3 8 11 2v12l-11 2-3 8 7 9-9 9-9-7-8 3-2 11H44l-2-11-8-3-9 7-9-9 7-9-3-8-11-2V44l11-2 3-8-7-9 9-9 9 7 8-3z"
        fill={C.forest}
      />
      <circle cx="50" cy="50" r="15" fill={C.lime} />
      <circle cx="50" cy="50" r="7" fill={C.forest} />
    </Svg>
  ),
  waveform: ({ className }) => (
    <Svg className={className}>
      <rect x="6" y="26" width="88" height="48" rx="24" fill={C.black} />
      {[18, 28, 38, 48, 58, 68, 78].map((x, i) => {
        const h = [10, 22, 34, 16, 28, 12, 20][i];
        return <rect key={x} x={x - 3} y={50 - h / 2} width="6" height={h} rx="3" fill={i === 2 ? C.red : C.lime} />;
      })}
    </Svg>
  ),
  pookalam: ({ className }) => (
    <Svg className={className}>
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="50" cy="20" rx="9" ry="17" fill={i % 2 ? C.gold : C.terra} transform={`rotate(${i * 30} 50 50)`} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={`b${i}`} cx="50" cy="32" rx="6" ry="11" fill={C.red} transform={`rotate(${i * 45 + 22.5} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="12" fill={C.lime} />
      <circle cx="50" cy="50" r="5" fill={C.forest} />
    </Svg>
  ),
  star: ({ className }) => (
    <Svg className={className}>
      <path
        d="M44 6h12v18h12v12h24v12H80v12H68v12h12v22H68V82H56V70H44v12H32v12H20V72h12V60H20V48H8V36h24V24h12z"
        fill={C.gold}
      />
      <path d="M44 36h12v12H44z" fill={C.ivory} opacity="0.7" />
    </Svg>
  ),
  play: ({ className }) => (
    <Svg className={className}>
      <circle cx="53" cy="53" r="40" fill={C.black} />
      <circle cx="50" cy="50" r="40" fill={C.lime} />
      <path d="M40 30c0-3 3-5 6-3l28 20c2 2 2 5 0 6L46 73c-3 2-6 0-6-3z" fill={C.black} />
    </Svg>
  ),
  boat: ({ className }) => (
    <Svg className={className}>
      <path d="M4 56c20 10 72 12 92-14-6 22-26 34-50 34S10 68 4 56z" fill={C.forest} />
      <path d="M90 40c4-8 4-16 0-22 6 6 8 14 6 24z" fill={C.forest} />
      <path d="M20 60c18 6 46 6 64-6" fill="none" stroke={C.gold} strokeWidth="3" />
      <path d="M8 84c14-6 26 6 42 0s28-6 42 0" fill="none" stroke={C.blue} strokeWidth="4" strokeLinecap="round" />
    </Svg>
  ),
  leaf: ({ className }) => (
    <Svg className={className}>
      <path d="M16 90C8 54 30 16 84 8c4 46-20 80-68 82z" fill={C.green} />
      <path d="M16 90C38 66 58 40 80 12" stroke={C.forest} strokeWidth="3" strokeLinecap="round" />
      <path d="M30 70l-6-16M40 60l-8-18M50 48l-6-20M60 38l-4-18M38 74l18 2M48 64l20 0M58 52l18-4" stroke={C.forest} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    </Svg>
  ),
  controller: ({ className }) => (
    <Svg className={className}>
      <path d="M22 30h56c10 0 16 8 16 18v8c0 10-6 16-14 16-6 0-10-4-14-10H34c-4 6-8 10-14 10-8 0-14-6-14-16v-8c0-10 6-18 16-18z" fill={C.sand} />
      <path d="M24 42h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill={C.black} />
      <circle cx="70" cy="46" r="5" fill={C.red} />
      <circle cx="80" cy="54" r="5" fill={C.gold} />
      <rect x="44" y="44" width="12" height="4" rx="2" fill={C.black} />
    </Svg>
  ),
};
