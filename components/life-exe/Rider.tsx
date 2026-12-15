/**
 * Photographic collage rider: real vehicle cutout + real childhood head cutout (slightly oversized)
 * + a paper-cut body whose legs pedal with two-bone IK. Wheels are the vehicle photo's own wheels,
 * clipped and spun around their hubs. Everything is a pure function of `spin` (scroll-driven).
 */
export type VehicleId = "bsa" | "herc" | "kin";
type Pt = [number, number];
type Spec = {
  src: string; w: number; h: number; name: string; note: string;
  hip: Pt; grip: Pt; crank: Pt; crankR: number; wheels: [number, number, number][];
  pedal: boolean;
};

/** points are fractions of the cutout (x of width, y of height); radii are fractions of width */
export const VEHICLES: Record<VehicleId, Spec> = {
  bsa: { src: "/images/life-exe/bike-bsa-mongoose.webp", w: 900, h: 642, name: "BSA Mongoose", note: "the first ride",
    hip: [0.33, 0.2], grip: [0.64, 0.1], crank: [0.44, 0.73], crankR: 0.06, wheels: [[0.15, 0.79, 0.152], [0.835, 0.79, 0.148]], pedal: true },
  herc: { src: "/images/life-exe/bike-hercules.webp", w: 820, h: 477, name: "Hercules", note: "around 2005",
    hip: [0.46, 0.42], grip: [0.74, 0.31], crank: [0.46, 0.68], crankR: 0.055, wheels: [[0.185, 0.645, 0.155], [0.82, 0.66, 0.158]], pedal: true },
  kin: { src: "/images/life-exe/scooter-kinetic-honda.webp", w: 722, h: 552, name: "Kinetic Honda", note: "year to confirm",
    hip: [0.37, 0.2], grip: [0.62, 0.09], crank: [0.56, 0.68], crankR: 0, wheels: [[0.215, 0.85, 0.12], [0.84, 0.78, 0.11]], pedal: false },
};

export type Age = { head: string; shirt: string; legs: string; label: string };
export const AGES: Record<string, Age> = {
  "06": { head: "/images/life-exe/head-age-06.webp", shirt: "/images/life-exe/shirt-age-06.webp", legs: "#9b7b4f", label: "age ~6" },
  "09": { head: "/images/life-exe/head-age-09.webp", shirt: "/images/life-exe/shirt-age-09.webp", legs: "#8a8470", label: "age ~9" },
  "11": { head: "/images/life-exe/head-age-11.webp", shirt: "/images/life-exe/shirt-age-11.webp", legs: "#d6ccb2", label: "age ~11" },
  "16": { head: "/images/life-exe/head-age-16.webp", shirt: "/images/life-exe/shirt-age-16.webp", legs: "#2f3550", label: "teens" },
};

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const len = (a: Pt) => Math.hypot(a[0], a[1]);

/** two-bone IK; the knee bends forward (+x) and up */
function knee(hip: Pt, foot: Pt, l1: number, l2: number): Pt {
  const d = sub(foot, hip);
  const dist = Math.min(len(d), l1 + l2 - 0.01);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist))));
  const base = Math.atan2(d[1], d[0]);
  const k1: Pt = [hip[0] + Math.cos(base - a) * l1, hip[1] + Math.sin(base - a) * l1];
  const k2: Pt = [hip[0] + Math.cos(base + a) * l1, hip[1] + Math.sin(base + a) * l1];
  return k1[0] > k2[0] ? k1 : k2;
}

export function Rider({ v, age, spin, bob, uid }: { v: VehicleId; age: Age; spin: number; bob: number; uid: string }) {
  const S = VEHICLES[v];
  const H = (100 * S.h) / S.w;
  const P = (p: Pt): Pt => [p[0] * 100, p[1] * H];
  const hip = P(S.hip);
  const crank = P(S.crank);
  const grip = P(S.grip);
  // shoulder sits above and forward of the hip, leaning toward the handlebar
  const shoulder: Pt = [hip[0] + (grip[0] - hip[0]) * 0.32, hip[1] - 19];
  const r = S.crankR * 100;
  const theta = (spin * Math.PI) / 180;
  const pedals: Pt[] = S.pedal
    ? [[crank[0] + Math.cos(theta) * r, crank[1] + Math.sin(theta) * r], [crank[0] - Math.cos(theta) * r, crank[1] - Math.sin(theta) * r]]
    : [[crank[0] + 2, crank[1]], [crank[0] - 3, crank[1] + 1]];
  const reach = len(sub(crank, hip)) + r;
  const l1 = reach * 0.56, l2 = reach * 0.54;
  const legs = pedals.map((f) => ({ f, k: knee(hip, f, l1, l2) }));
  const elbow: Pt = [(shoulder[0] + grip[0]) / 2 - 1, (shoulder[1] + grip[1]) / 2 + 3];
  const torsoAngle = (Math.atan2(shoulder[1] - hip[1], shoulder[0] - hip[0]) * 180) / Math.PI + 90;
  const torsoLen = len(sub(shoulder, hip));
  const headW = 27;
  const limb = (pts: Pt[], color: string, w: number) => (
    <>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#fff" strokeWidth={w + 2.2} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  const skin = "#8d5a3b";
  return (
    <svg viewBox={`-6 -40 112 ${H + 46}`} style={{ width: "100%", height: "auto", overflow: "visible", display: "block" }} aria-hidden="true">
      <defs>
        {S.wheels.map(([x, y, rr], i) => (
          <clipPath key={i} id={`${uid}-w${i}`}><circle cx={x * 100} cy={y * H} r={rr * 100} /></clipPath>
        ))}
        <mask id={`${uid}-body`}>
          <rect x="-10" y="-10" width="120" height={H + 20} fill="#fff" />
          {S.wheels.map(([x, y, rr], i) => <circle key={i} cx={x * 100} cy={y * H} r={rr * 100 - 0.4} fill="#000" />)}
        </mask>
        <pattern id={`${uid}-shirt`} patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox" width="1" height="1">
          <image href={age.shirt} width="1" height="1" preserveAspectRatio="xMidYMid slice" />
        </pattern>
      </defs>
      {/* far leg + far arm sit behind the vehicle */}
      <g opacity=".82">{limb([hip, legs[1].k, legs[1].f], age.legs, 5.2)}</g>
      <image href={S.src} width="100" height={H} mask={`url(#${uid}-body)`} />
      {S.wheels.map(([x, y], i) => (
        <g key={i} transform={`rotate(${spin * 1.7} ${x * 100} ${y * H})`}>
          <image href={S.src} width="100" height={H} clipPath={`url(#${uid}-w${i})`} />
        </g>
      ))}
      {/* torso: the shirt from the same photograph, cut like paper */}
      <g transform={`rotate(${torsoAngle} ${hip[0]} ${hip[1]})`}>
        <rect x={hip[0] - 7.5} y={hip[1] - torsoLen - 1} width="15" height={torsoLen + 4} rx="4" fill="#fff" />
        <rect x={hip[0] - 6.5} y={hip[1] - torsoLen} width="13" height={torsoLen + 2} rx="3.4" fill={`url(#${uid}-shirt)`} />
      </g>
      {limb([hip, legs[0].k, legs[0].f], age.legs, 5.6)}
      {limb([shoulder, elbow, grip], skin, 3.4)}
      <image
        href={age.head}
        x={shoulder[0] - headW / 2 + 1.5}
        y={shoulder[1] - headW * 1.12 + bob}
        width={headW}
        height={headW * 1.25}
        transform={`rotate(${bob * 1.6} ${shoulder[0]} ${shoulder[1]})`}
        style={{ filter: "drop-shadow(1px 2px 0 rgba(0,0,0,.35))" }}
      />
    </svg>
  );
}
