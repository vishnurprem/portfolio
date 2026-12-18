/**
 * STORY MODE provisional artwork (vertical slice).
 * Flat, ink-outlined neo-pop drawings that hold each asset's place, scale and anchor
 * until the reference-based assets in docs/life-exe/ASSET_MANIFEST.json replace them.
 * None of these claim to be accurate hardware or likenesses.
 */
import type { CSSProperties, ReactNode } from "react";

type P = { className?: string; style?: CSSProperties };
const INK = "#141414";

/** S00 — arcade cabinet (placeholder for S00-HERO-001) */
export function Arcade({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 120 170" aria-hidden="true">
      <path d="M22 8h76l8 30v124H14V38z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 8h76l-6 22H28z" fill="#ffd43b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <text x="60" y="24" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="9" fill={INK}>STORY MODE</text>
      <rect x="26" y="38" width="68" height="52" rx="4" fill={INK} />
      <rect data-screen x="31" y="43" width="58" height="42" rx="2" fill="#1d2a6b" />
      <g data-screen-art>
        <circle cx="60" cy="64" r="9" fill="#ff8a3d" />
        <rect x="38" y="72" width="44" height="3" fill="#4ade80" />
        <rect x="46" y="50" width="4" height="4" fill="#ffd43b" /><rect x="72" y="54" width="3" height="3" fill="#fff" />
      </g>
      <path d="M14 96h92v18H14z" fill="#f4f1ea" stroke={INK} strokeWidth="3" />
      <g data-stick>
        <rect x="38" y="86" width="4" height="12" fill={INK} />
        <circle cx="40" cy="85" r="6" fill="#e5484d" stroke={INK} strokeWidth="2.5" />
      </g>
      <circle cx="72" cy="104" r="5" fill="#ffd43b" stroke={INK} strokeWidth="2.5" />
      <circle cx="86" cy="104" r="5" fill="#3b82f6" stroke={INK} strokeWidth="2.5" />
      <rect x="46" y="128" width="28" height="18" rx="2" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <rect x="57" y="133" width="6" height="8" fill={INK} />
    </svg>
  );
}

/** S01 — a coconut palm (2.5D environment layer piece) */
export function CoconutTree({ className, style }: P) {
  return (
    <svg className={className} style={style} viewBox="0 0 120 260" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <path d="M62 258c-4-60 2-130 -6-196" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M62 258c-4-60 2-130 -6-196" fill="none" stroke="#a0703f" strokeWidth="5" strokeLinecap="round" />
      <g fill="#2f9e44" stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M56 62c-20-18-44-16-54-4 18-6 36 0 54 4z" />
        <path d="M56 62c18-22 44-22 60-8-20-4-40 0-60 8z" />
        <path d="M56 62c-8-26-28-40-46-38 18 8 32 22 46 38z" />
        <path d="M56 62c10-28 30-40 50-36-20 8-36 20-50 36z" />
        <path d="M56 62c-24 2-40 20-42 38 12-16 26-28 42-38z" />
        <path d="M56 62c22 4 36 22 36 40-10-16-22-28-36-40z" />
      </g>
      <circle cx="52" cy="68" r="5" fill="#8a5a2b" stroke={INK} strokeWidth="2" />
      <circle cx="61" cy="70" r="5" fill="#8a5a2b" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** S01 — a Kerala house: sloped clay-tile roof, veranda pillars */
export function KeralaHouse({ className, style, variant = 1 }: P & { variant?: 1 | 2 }) {
  const wall = variant === 1 ? "#fff3d6" : "#ffe0b8";
  return (
    <svg className={className} style={style} viewBox="0 0 260 170" aria-hidden="true">
      <path d="M10 70 130 14 250 70z" fill="#c8553d" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M40 56h180M70 42h120" stroke={INK} strokeWidth="1.5" opacity=".45" />
      <path d="M30 70h200l-14 22H44z" fill="#a8432f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <rect x="44" y="92" width="172" height="70" fill={wall} stroke={INK} strokeWidth="3" />
      <rect x="58" y="92" width="8" height="70" fill="#fff" stroke={INK} strokeWidth="2" />
      <rect x="194" y="92" width="8" height="70" fill="#fff" stroke={INK} strokeWidth="2" />
      <rect x="112" y="108" width="36" height="54" fill="#6b4226" stroke={INK} strokeWidth="2.5" />
      <rect x="80" y="110" width="22" height="22" fill="#7cc6ff" stroke={INK} strokeWidth="2.5" />
      <rect x="160" y="110" width="22" height="22" fill="#7cc6ff" stroke={INK} strokeWidth="2.5" />
      <path d="M36 162h188" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

/** S01 — provisional kid on a bicycle (placeholder for S01-CHAR-001; no likeness implied) */
export function Bicycle({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 160 130" aria-hidden="true">
      <g data-wheel style={{ transformOrigin: "36px 100px" }}>
        <circle cx="36" cy="100" r="24" fill="none" stroke={INK} strokeWidth="4" />
        <path d="M36 76v48M12 100h48M19 83l34 34M53 83l-34 34" stroke={INK} strokeWidth="1.5" />
      </g>
      <g data-wheel style={{ transformOrigin: "124px 100px" }}>
        <circle cx="124" cy="100" r="24" fill="none" stroke={INK} strokeWidth="4" />
        <path d="M124 76v48M100 100h48M107 83l34 34M141 83l-34 34" stroke={INK} strokeWidth="1.5" />
      </g>
      <path d="M36 100l34-36h40l14 36M70 64l14 36h40M84 100l26-36M66 56h12M106 52l6 12" fill="none" stroke="#e5484d" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
      {/* rider: simple provisional figure */}
      <path d="M74 52l14-20 18 6" fill="none" stroke="#3b82f6" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M86 34l-2 20 14 22" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="88" cy="18" r="11" fill="#8d5a3b" stroke={INK} strokeWidth="2.5" />
      <path d="M78 14c4-8 16-10 22-2" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** S01 → S02 bridge — a CRT television */
export function Television({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 160 140" aria-hidden="true">
      <path d="M60 18 44 2M100 18l16-16" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <rect x="6" y="18" width="148" height="110" rx="12" fill="#5b4636" stroke={INK} strokeWidth="3.5" />
      <rect x="18" y="30" width="100" height="84" rx="10" fill={INK} />
      <g data-tv-picture>
        <rect x="24" y="36" width="88" height="72" rx="8" fill="#ff8a3d" />
        <circle cx="68" cy="70" r="18" fill="#ffd43b" stroke={INK} strokeWidth="2.5" />
        <circle cx="62" cy="66" r="3" fill={INK} /><circle cx="74" cy="66" r="3" fill={INK} />
        <path d="M60 76q8 7 16 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <circle cx="136" cy="50" r="7" fill="#d8c3a5" stroke={INK} strokeWidth="2.5" />
      <circle cx="136" cy="74" r="7" fill="#d8c3a5" stroke={INK} strokeWidth="2.5" />
      <rect x="128" y="94" width="16" height="4" fill={INK} /><rect x="128" y="102" width="16" height="4" fill={INK} />
    </svg>
  );
}

/** S02 — beige CRT monitor body (screen content is HTML on top; placeholder for S02-HERO-001) */
export function Crt({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 300 260" aria-hidden="true">
      <path d="M40 210h220l-12 34H52z" fill="#d9d2bf" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="110" y="236" width="80" height="16" rx="3" fill="#cfc7b2" stroke={INK} strokeWidth="3" />
      <rect x="8" y="6" width="284" height="210" rx="18" fill="#e6dfcc" stroke={INK} strokeWidth="3.5" />
      <rect x="28" y="24" width="244" height="168" rx="12" fill="#bdb49d" stroke={INK} strokeWidth="2.5" />
      <rect x="40" y="200" width="60" height="6" rx="3" fill="#bdb49d" />
      <circle cx="262" cy="203" r="5" fill="#bdb49d" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** S02 — wooden computer table with CPU cabinet, keyboard, mouse, speakers, modem */
export function Desk({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 900 360" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <rect x="40" y="150" width="820" height="34" fill="#9c6b3f" stroke={INK} strokeWidth="4" />
      <rect x="70" y="184" width="26" height="176" fill="#7f5530" stroke={INK} strokeWidth="4" />
      <rect x="804" y="184" width="26" height="176" fill="#7f5530" stroke={INK} strokeWidth="4" />
      {/* CPU cabinet */}
      <rect x="640" y="20" width="110" height="130" rx="6" fill="#e6dfcc" stroke={INK} strokeWidth="4" />
      <rect x="656" y="36" width="78" height="12" fill="#bdb49d" stroke={INK} strokeWidth="2" />
      <rect x="656" y="56" width="78" height="12" fill="#bdb49d" stroke={INK} strokeWidth="2" />
      <circle cx="695" cy="112" r="9" fill="#fff" stroke={INK} strokeWidth="3" />
      {/* speakers */}
      <rect x="150" y="70" width="56" height="80" rx="6" fill="#2b2b2b" stroke={INK} strokeWidth="4" />
      <circle cx="178" cy="112" r="16" fill="#444" stroke="#111" strokeWidth="3" />
      <rect x="560" y="70" width="56" height="80" rx="6" fill="#2b2b2b" stroke={INK} strokeWidth="4" />
      <circle cx="588" cy="112" r="16" fill="#444" stroke="#111" strokeWidth="3" />
      {/* keyboard + mouse */}
      <path d="M270 150l20-26h260l20 26z" fill="#e6dfcc" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M300 132h240M294 141h252" stroke={INK} strokeWidth="2" strokeDasharray="10 5" />
      <ellipse cx="610" cy="146" rx="16" ry="9" fill="#e6dfcc" stroke={INK} strokeWidth="3" />
      {/* modem + phone line */}
      <rect x="64" y="124" width="70" height="26" rx="4" fill="#cfc7b2" stroke={INK} strokeWidth="3" />
      <circle cx="80" cy="137" r="3" fill="#4ade80" /><circle cx="92" cy="137" r="3" fill="#4ade80" /><circle cx="104" cy="137" r="3" fill="#e5484d" />
      <path d="M64 140c-30 10-20 60-50 80" fill="none" stroke={INK} strokeWidth="3" />
      {/* a few CDs */}
      <ellipse cx="770" cy="146" rx="22" ry="6" fill="#d7e3ff" stroke={INK} strokeWidth="2.5" />
      <ellipse cx="772" cy="140" rx="22" ry="6" fill="#ffd6f3" stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}

/** S03 — floating objects of the multimedia years (placeholders for S03-PROP-*) */
export function Floaters({ className }: P) {
  const items: { id: string; x: number; y: number; z: number; r: number; el: ReactNode }[] = [
    { id: "cassette", x: 12, y: 20, z: 1.2, r: -14, el: (
      <svg viewBox="0 0 120 76"><rect x="3" y="3" width="114" height="70" rx="8" fill="#ff4fa3" stroke={INK} strokeWidth="4" /><rect x="22" y="18" width="76" height="30" rx="14" fill="#fff" stroke={INK} strokeWidth="3" /><circle cx="42" cy="33" r="8" fill={INK} /><circle cx="78" cy="33" r="8" fill={INK} /></svg>
    ) },
    { id: "cd", x: 78, y: 16, z: 1.4, r: 0, el: (
      <svg viewBox="0 0 100 100"><defs><linearGradient id="cdg" x1="0" x2="1"><stop offset="0" stopColor="#7cf7ff" /><stop offset=".5" stopColor="#f0a6ff" /><stop offset="1" stopColor="#c6ff7c" /></linearGradient></defs><circle cx="50" cy="50" r="46" fill="url(#cdg)" stroke={INK} strokeWidth="4" /><circle cx="50" cy="50" r="12" fill="#1a0b3d" stroke={INK} strokeWidth="3" /></svg>
    ) },
    { id: "walkman", x: 84, y: 62, z: 1, r: 10, el: (
      <svg viewBox="0 0 90 120"><rect x="3" y="3" width="84" height="114" rx="10" fill="#c6ff00" stroke={INK} strokeWidth="4" /><rect x="14" y="16" width="62" height="40" rx="6" fill="#1a0b3d" stroke={INK} strokeWidth="3" /><circle cx="45" cy="86" r="16" fill="#fff" stroke={INK} strokeWidth="3" /></svg>
    ) },
    { id: "phone", x: 18, y: 64, z: 1.3, r: -8, el: (
      <svg viewBox="0 0 64 130"><rect x="3" y="3" width="58" height="124" rx="14" fill="#2b2b2b" stroke={INK} strokeWidth="4" /><rect x="11" y="14" width="42" height="40" rx="4" fill="#7cf7ff" /><g fill="#d9d9d9">{[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={13 + c * 14} y={66 + r * 14} width="10" height="9" rx="2" />))}</g></svg>
    ) },
    { id: "camera", x: 50, y: 74, z: 0.9, r: 6, el: (
      <svg viewBox="0 0 130 90"><rect x="3" y="18" width="124" height="68" rx="8" fill="#ffd43b" stroke={INK} strokeWidth="4" /><rect x="20" y="6" width="34" height="14" rx="3" fill={INK} /><circle cx="70" cy="52" r="24" fill="#fff" stroke={INK} strokeWidth="4" /><circle cx="70" cy="52" r="12" fill="#1a0b3d" /></svg>
    ) },
    { id: "headphones", x: 44, y: 10, z: 0.8, r: -4, el: (
      <svg viewBox="0 0 120 100"><path d="M14 70V54a46 46 0 0 1 92 0v16" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" /><rect x="4" y="56" width="26" height="40" rx="8" fill="#ff7a59" stroke={INK} strokeWidth="4" /><rect x="90" y="56" width="26" height="40" rx="8" fill="#ff7a59" stroke={INK} strokeWidth="4" /></svg>
    ) },
  ];
  return (
    <div className={className} aria-hidden="true">
      {items.map((it, i) => (
        <span key={it.id} data-floater style={{ left: `${it.x}%`, top: `${it.y}%`, ["--z" as string]: it.z, ["--r" as string]: `${it.r}deg`, ["--i" as string]: i }}>
          {it.el}
        </span>
      ))}
    </div>
  );
}
