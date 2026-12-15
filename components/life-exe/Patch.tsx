"use client";
import { useId } from "react";

/** Glossy arcade rank emblems: jewel ring, wings / crystals, top + bottom gem. */
type Props = { big: string; small?: string; ribbon?: string; fill: string; edge: string; ink?: string; shape?: "scallop" | "blob" | "shield"; tilt?: number };

const PALETTES = {
  scallop: { hi: "#fff3a6", mid: "#f5b40f", lo: "#a8610a", wing2: "#8b3fd6", gem: "#c44dff" }, // gold
  shield: { hi: "#dff4ff", mid: "#5fb4ff", lo: "#1d4fd8", wing2: "#9fd8ff", gem: "#bfe9ff" }, // crystal
  blob: { hi: "#ffd6ea", mid: "#ff5fa8", lo: "#b5175e", wing2: "#ff9ccb", gem: "#ff2f86" }, // pink
};

function Wing({ side, n, c1, c2 }: { side: 1 | -1; n: number; c1: string; c2: string }) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = -55 + i * (95 / (n - 1));
    out.push(
      <path key={i} d="M0 0C6 -6 20 -8 30 -4C22 2 10 4 0 0Z" fill={i % 2 ? c2 : c1} stroke="rgba(0,0,0,.25)" strokeWidth=".6"
        transform={`translate(${50 + side * 22} 50) scale(${side} 1) rotate(${a})`} />,
    );
  }
  return <g>{out}</g>;
}

export function Patch({ big, small, ribbon, ink = "#fff", shape = "scallop", tilt = 0 }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const P = PALETTES[shape];
  const crystal = shape === "shield";
  return (
    <svg viewBox="-4 -4 108 108" style={{ rotate: `${tilt}deg`, overflow: "visible", filter: "drop-shadow(0 5px 0 rgba(0,0,0,.25)) drop-shadow(0 0 10px rgba(255,255,255,.25))" }} role="img" aria-label={[ribbon, big, small].filter(Boolean).join(" ")}>
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.hi} /><stop offset=".45" stopColor={P.mid} /><stop offset="1" stopColor={P.lo} /></linearGradient>
        <radialGradient id={`d${id}`} cx=".4" cy=".3" r=".8"><stop offset="0" stopColor={P.mid} /><stop offset=".7" stopColor={P.lo} /><stop offset="1" stopColor="#1a0838" /></radialGradient>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={P.hi} /><stop offset="1" stopColor={P.mid} /></linearGradient>
      </defs>

      {crystal ? (
        [-1, 1].map((s) => (
          <g key={s} transform={`translate(50 0) scale(${s} 1) translate(-50 0)`}>
            <path d="M24 30L6 22L14 46Z" fill={`url(#w${id})`} stroke={P.lo} strokeWidth=".8" />
            <path d="M22 52L2 50L16 66Z" fill={P.wing2} stroke={P.lo} strokeWidth=".8" />
            <path d="M28 70L12 80L32 80Z" fill={`url(#w${id})`} stroke={P.lo} strokeWidth=".8" />
            <path d="M34 16L22 4L40 12Z" fill={P.wing2} stroke={P.lo} strokeWidth=".8" />
          </g>
        ))
      ) : (
        <>
          <Wing side={-1} n={shape === "scallop" ? 6 : 5} c1={`url(#w${id})`} c2={P.wing2} />
          <Wing side={1} n={shape === "scallop" ? 6 : 5} c1={`url(#w${id})`} c2={P.wing2} />
        </>
      )}

      <circle cx="50" cy="48" r="31" fill={`url(#m${id})`} stroke="rgba(0,0,0,.3)" strokeWidth=".8" />
      <circle cx="50" cy="48" r="25" fill={`url(#d${id})`} stroke={P.lo} strokeWidth="1.2" />
      <path d="M30 40A22 22 0 0 1 66 30" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="2.2" strokeLinecap="round" />

      <path d="M50 10L57 17L50 24L43 17Z" fill={`url(#m${id})`} stroke={P.lo} strokeWidth=".8" />
      <path d="M50 12L54 17L50 17Z" fill="rgba(255,255,255,.7)" />

      {ribbon ? (
        <g>
          <path d="M14 76H86L81 83L86 90H14L19 83Z" fill={`url(#m${id})`} stroke={P.lo} strokeWidth="1" />
          <text x="50" y="86" textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize="5" fill="#1a0838">{ribbon}</text>
        </g>
      ) : shape === "blob" ? (
        <path d="M50 88C40 80 42 72 47 73C49 73 50 75 50 76C50 75 51 73 53 73C58 72 60 80 50 88Z" fill={P.gem} stroke="#fff" strokeWidth="1.2" />
      ) : (
        <g>
          <path d="M50 72L58 77V85L50 90L42 85V77Z" fill={`url(#m${id})`} stroke={P.lo} strokeWidth="1" />
          <path d="M50 76L54 81L50 86L46 81Z" fill={P.gem} />
        </g>
      )}

      <text x="50" y={small ? 51 : 54} textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize={big.length > 6 ? 7 : big.length > 4 ? 9 : 13} fill={ink} stroke="rgba(0,0,0,.55)" strokeWidth="1.2" paintOrder="stroke">{big}</text>
      {small && <text x="50" y="62" textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize="3.8" fill={ink} opacity=".9">{small}</text>}
    </svg>
  );
}
