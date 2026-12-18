"use client";
import { useId } from "react";

/**
 * Career badges: one family of enamel pins in the site's own language (ink outline, hard offset
 * shadow, flat colour from the palette). Every badge has the same anatomy, so the set reads as a
 * system: a silhouette, a coloured band with an arched label, a dark centre with the big pixel
 * number, and a ribbon. Only the silhouette and the colour change from badge to badge.
 */
type Shape = "coin" | "shield" | "hex" | "rosette";
type Tone = "yellow" | "cyan" | "pink" | "green";
type Props = { big: string; small?: string; ribbon?: string; shape?: Shape; tone?: Tone; tilt?: number };

const TONES: Record<Tone, { c: string; deep: string }> = {
  yellow: { c: "#ffd43b", deep: "#c98a00" },
  cyan: { c: "#00e5ff", deep: "#0089a8" },
  pink: { c: "#ff4fa3", deep: "#b8125e" },
  green: { c: "#4ade80", deep: "#15803d" },
};

const INK = "#111";
const CX = 60;
const CY = 58;

function rosette() {
  const pts: string[] = [];
  const n = 24;
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 49 : 55;
    pts.push(`${(CX + Math.cos(a) * r).toFixed(2)},${(CY + Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}

const SHAPES: Record<Shape, string> = {
  coin: `M${CX - 53} ${CY}a53 53 0 1 0 106 0a53 53 0 1 0 -106 0Z`,
  shield: "M60 3L108 15V56C108 86 88 104 60 114C32 104 12 86 12 56V15Z",
  hex: "M60 2L109 30V86L60 114L11 86V30Z",
  rosette: rosette(),
};

export function Patch({ big, small, ribbon, shape = "coin", tone = "yellow", tilt = 0 }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const T = TONES[tone];
  const body = SHAPES[shape];
  const bigSize = Math.min(16, 44 / big.length);
  const dotted = shape === "coin" || shape === "rosette";

  return (
    <svg viewBox="0 0 124 126" style={{ rotate: `${tilt}deg`, overflow: "visible" }} role="img" aria-label={[ribbon, big, small].filter(Boolean).join(" ")}>
      <defs>
        <radialGradient id={`disc${id}`} cx=".38" cy=".32" r=".8">
          <stop offset="0" stopColor="#2c2c2c" />
          <stop offset="1" stopColor={INK} />
        </radialGradient>
        <path id={`arc${id}`} d={`M${CX - 38} ${CY}A38 38 0 0 1 ${CX + 38} ${CY}`} />
      </defs>

      {/* hard offset shadow, like every card and button on the site */}
      <path d={body} fill={INK} transform="translate(4 5)" />
      {/* enamel body */}
      <path d={body} fill={T.c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* minted dot ring on the round pins */}
      {dotted && <circle cx={CX} cy={CY} r="48.5" fill="none" stroke={INK} strokeWidth="1.8" strokeDasharray="0 4.6" strokeLinecap="round" opacity=".55" />}

      {/* arched label on the band */}
      {small && (
        <text fontFamily="var(--ff-pixel), monospace" fontSize="5.4" fill={INK} letterSpacing=".2">
          <textPath href={`#arc${id}`} startOffset="50%" textAnchor="middle">{small}</textPath>
        </text>
      )}

      {/* dark centre */}
      <circle cx={CX} cy={CY} r="31" fill={INK} />
      <circle cx={CX} cy={CY} r="28" fill={`url(#disc${id})`} stroke={T.c} strokeWidth="1.4" />
      {/* enamel shine */}
      <path d={`M${CX - 19} ${CY - 5}A20 20 0 0 1 ${CX - 4} ${CY - 20}`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".32" />

      {/* the big number, pixel type with a coloured offset like the Story Mode title */}
      <text x={CX + 1.6} y={CY + bigSize * 0.36 + 1.6} textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize={bigSize} fill={T.deep}>{big}</text>
      <text x={CX} y={CY + bigSize * 0.36} textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize={bigSize} fill={T.c}>{big}</text>

      {/* ribbon: the same on every badge; stars when there's no word to put on it */}
      <g>
        <path d="M14 98H28V116L21 111L14 116Z" fill={T.deep} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" transform="translate(-2 0)" />
        <path d="M92 98H106V116L99 111L92 116Z" fill={T.deep} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" transform="translate(2 0)" />
        <rect x="22" y="94" width="76" height="16" fill={INK} transform="translate(3 3)" />
        <rect x="22" y="94" width="76" height="16" fill="#fdfdfb" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <text x={CX} y="104.6" textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize={ribbon ? 5.6 : 6} fill={INK} letterSpacing=".5">
          {ribbon ?? "★ ★ ★"}
        </text>
      </g>
    </svg>
  );
}
