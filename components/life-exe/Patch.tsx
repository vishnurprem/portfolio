/** Embroidered patch badges (SVG): scalloped or blob felt, satin-stitch border, running-stitch inner line. */
type Props = { big: string; small?: string; ribbon?: string; fill: string; edge: string; ink?: string; shape?: "scallop" | "blob" | "shield"; tilt?: number };

function scallop(n = 16, r = 46, a = 4) {
  const pts: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = (i / 160) * Math.PI * 2;
    const rr = r + Math.cos(t * n) * a;
    pts.push(`${(50 + Math.cos(t) * rr).toFixed(2)},${(50 + Math.sin(t) * rr).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}
const SHAPES = {
  scallop: scallop(),
  blob: "M14 38C8 22 26 8 44 14C58 4 78 6 86 22C98 30 96 52 86 62C90 80 70 94 52 86C36 96 14 88 14 70C4 62 6 46 14 38Z",
  shield: "M50 4L90 16V50C90 72 72 88 50 96C28 88 10 72 10 50V16Z",
};

export function Patch({ big, small, ribbon, fill, edge, ink = "#fdf3dc", shape = "scallop", tilt = 0 }: Props) {
  const d = SHAPES[shape];
  return (
    <svg viewBox="-6 -6 112 112" style={{ rotate: `${tilt}deg`, overflow: "visible", filter: "drop-shadow(3px 5px 0 rgba(0,0,0,.28))" }} role="img" aria-label={[big, small, ribbon].filter(Boolean).join(" ")}>
      <defs>
        <pattern id="felt" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3L3 0" stroke="rgba(0,0,0,.12)" strokeWidth=".6" /></pattern>
      </defs>
      <path d={d} fill={edge} stroke={edge} strokeWidth="9" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="9" strokeDasharray=".6 1.2" strokeLinejoin="round" />
      <path d={d} fill={fill} transform="translate(50 50) scale(.9) translate(-50 -50)" />
      <path d={d} fill="url(#felt)" transform="translate(50 50) scale(.9) translate(-50 -50)" />
      <path d={d} fill="none" stroke={ink} strokeWidth="1.1" strokeDasharray="2.2 1.6" transform="translate(50 50) scale(.8) translate(-50 -50)" opacity=".8" />
      <text x="50" y={ribbon ? 50 : 56} textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize={big.length > 6 ? 9 : 18} fill={ink} stroke="rgba(0,0,0,.45)" strokeWidth=".6" paintOrder="stroke">{big}</text>
      {small && <text x="50" y={ribbon ? 63 : 70} textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize="5.2" fill={ink}>{small}</text>}
      {ribbon && (
        <g>
          <path d="M14 70H86L82 77L86 84H14L18 77Z" fill={ink} stroke={edge} strokeWidth="1.4" />
          <text x="50" y="80" textAnchor="middle" fontFamily="var(--ff-pixel), monospace" fontSize="4.6" fill={edge}>{ribbon}</text>
        </g>
      )}
      <path d="M50 18l1.6 3.4 3.7.4-2.8 2.5.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.8-2.5 3.7-.4z" fill={ink} opacity=".9" />
    </svg>
  );
}
