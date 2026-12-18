import type { Block, Evidence as Ev, FlowActor } from "@/content/types";
import c from "./case.module.css";

type B<T extends Block["type"]> = Extract<Block, { type: T }>;

export function EvidenceStrip({ items, caption }: { items: Ev[]; caption?: string }) {
  return (
    <figure className={c.evidence} data-reveal>
      <ul>
        {items.map((m) => (
          <li key={m.label}>
            <span className={c.kind}>{m.kind}</span>
            <span className={c.evValue}>{m.value}</span>
            <span className={c.evLabel}>{m.label}</span>
            {m.note && <span className={c.evNote}>{m.note}</span>}
          </li>
        ))}
      </ul>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function StatusList({ items }: B<"status">) {
  return (
    <ul className={c.status} data-reveal aria-label="Status of each part of the work">
      {items.map((it) => (
        <li key={it.label}>
          <span className={c.statusLabel}>
            {it.label}
            {it.note && <span className={c.statusNote}>{it.note}</span>}
          </span>
          <span className={`${c.kind} ${c.state}`} data-state={it.state}>
            {it.state}
          </span>
        </li>
      ))}
    </ul>
  );
}

const ACTOR: Record<FlowActor, string> = {
  me: "Me",
  ai: "AI-assisted, my direction",
  team: "Team",
  lead: "Founder / leadership",
  gate: "Human approval",
  auto: "Automated",
};

export function Flow({ title, mode, stages, loop }: B<"flow">) {
  const used = new Set(stages.map((s) => s.actor));
  return (
    <figure className={c.flow} data-reveal data-wide>
      <div className={c.flowHead}>
        <h3>{title}</h3>
        <p className={c.flowMode}>{mode}</p>
      </div>
      <ol className={c.flowList}>
        {stages.map((s) => (
          <li key={s.label} data-actor={s.actor}>
            <span className={c.flowStage}>{s.label}</span>
            <span className={c.flowActor}>{ACTOR[s.actor]}</span>
            {s.detail && <span className={c.flowDetail}>{s.detail}</span>}
          </li>
        ))}
      </ol>
      {(used.has("gate") || used.has("auto")) && (
        <ul className={c.flowLegend} aria-label="Legend">
          {used.has("gate") && (
            <li>
              <i data-k="gate" aria-hidden="true" />A person approves or sends it back
            </li>
          )}
          {used.has("auto") && (
            <li>
              <i data-k="auto" aria-hidden="true" />Runs automatically
            </li>
          )}
        </ul>
      )}
      {loop && <p className={c.flowLoop}>{loop}</p>}
    </figure>
  );
}

export function Note({ label, text }: B<"note">) {
  return (
    <aside className={c.note} data-reveal>
      <strong>{label}</strong>
      <p>{text}</p>
    </aside>
  );
}

export function CodeTrio({ caption, items }: B<"code">) {
  return (
    <figure className={c.code} data-reveal data-wide>
      <div className={c.codeGrid}>
        {items.map((it) => (
          <figure key={it.title}>
            <figcaption>{it.title}</figcaption>
            <pre tabIndex={0} aria-label={`${it.title} code excerpt`}>
              <code>{it.code}</code>
            </pre>
          </figure>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function Tools({ items }: B<"tools">) {
  return (
    <ul className={c.tools} data-wide>
      {items.map((t) => (
        <li key={t.title} data-reveal>
          <h3>{t.title}</h3>
          <p>{t.text}</p>
          {t.facts.length > 0 && (
            <ul>
              {t.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          <p className={c.toolState}>
            <span className={`${c.kind} ${c.state}`} data-state={t.state}>
              {t.state}
            </span>
            {t.stateNote}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function Measures({ items }: B<"measures">) {
  return (
    <div className={c.measures} data-reveal>
      <h3>what I&apos;d measure next</h3>
      <dl>
        {items.map((m) => (
          <div key={m.metric}>
            <dt>{m.metric}</dt>
            <dd>{m.definition}</dd>
          </div>
        ))}
      </dl>
      <p>What I proposed we measure.</p>
    </div>
  );
}

/**
 * Explanatory diagram, redrawn from my engagement spec: the minimum strength a
 * reason to return needs before the product may interrupt someone, by state.
 * The points are the spec's design values, not measurements.
 */
const CURVE = [
  { state: "Idle", v: 95 },
  { state: "Cooling", v: 70 },
  { state: "At risk", v: 55 },
  { state: "Dormant", v: 65 },
  { state: "Long gone", v: 75 },
];

export function ThresholdCurve() {
  const W = 640;
  const H = 300;
  const L = 56;
  const R = 24;
  const T = 24;
  const Bm = 54;
  const x = (i: number) => L + (i * (W - L - R)) / (CURVE.length - 1);
  const y = (v: number) => T + ((100 - v) * (H - T - Bm)) / 60; // axis 40–100
  const pts = CURVE.map((p, i) => `${x(i)},${y(p.v)}`).join(" ");
  return (
    <figure className={c.evidence} data-reveal style={{ maxWidth: "46rem" }}>
      <span className={c.kind}>Engagement threshold</span>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="thr-title thr-desc" style={{ width: "100%", height: "auto", marginTop: "0.8rem" }}>
        <title id="thr-title">How good a reason the app needs before it disturbs someone</title>
        <desc id="thr-desc">
          The interrupt threshold by state, from my spec: Idle 95, Cooling 70, At risk 55, Dormant 65, Long gone 75. It falls as someone starts to drift, then rises again, so repeated silence makes the engine quieter, not louder.
        </desc>
        {[40, 60, 80, 100].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d9d9d4" strokeDasharray="3 5" />
            <text x={L - 10} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#6b6b6b">
              {v}
            </text>
          </g>
        ))}
        <text x={14} y={T + (H - T - Bm) / 2} fontSize="12" fill="#6b6b6b" transform={`rotate(-90 14 ${T + (H - T - Bm) / 2})`} textAnchor="middle">
          bar to interrupt
        </text>
        <polyline points={pts} fill="none" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <rect x={x(2) - 30} y={y(55) - 4} width="60" height="10" fill="#ffd43b" opacity="0.6" rx="3" />
        {CURVE.map((p, i) => (
          <g key={p.state}>
            <circle cx={x(i)} cy={y(p.v)} r="6" fill="#fdfdfb" stroke="#111" strokeWidth="2" />
            <text x={x(i)} y={y(p.v) - 14} textAnchor="middle" fontSize="13" fontWeight="600" fill="#111">
              {p.v}
            </text>
            <text x={x(i)} y={H - Bm + 24} textAnchor="middle" fontSize="13" fill="#111">
              {p.state}
            </text>
          </g>
        ))}
        <text x={x(3) + 10} y={y(65) + 34} fontSize="12" fill="#6b6b6b">
          rises again: silence is a signal
        </text>
      </svg>
      <figcaption>How strong the reason has to be before we send anything, based on where the listener is.</figcaption>
    </figure>
  );
}
