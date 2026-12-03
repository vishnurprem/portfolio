import Image from "next/image";
import type { Project } from "@/content/projects";
import styles from "./ProjectPoster.module.css";

/**
 * A project's key art. Until approved product imagery exists, it renders an
 * abstract typographic poster built from the project's motif — explicitly
 * labelled as a placeholder, never dressed up as a real interface.
 */
export function ProjectPoster({
  project,
  size = "feature",
  priority = false,
}: {
  project: Project;
  size?: "feature" | "hero" | "thumb";
  priority?: boolean;
}) {
  const { tone } = project;
  const style = {
    ["--p-bg" as string]: tone.bg,
    ["--p-fg" as string]: tone.fg,
    ["--p-accent" as string]: tone.accent,
  };

  return (
    <div className={styles.poster} data-size={size} style={style}>
      {project.heroImage ? (
        <Image
          src={project.heroImage}
          alt=""
          fill
          priority={priority}
          sizes={size === "hero" ? "100vw" : "(min-width: 1024px) 60vw, 100vw"}
          className={styles.img}
        />
      ) : (
        <>
          <div className={styles.art} data-depth aria-hidden="true">
            <Motif motif={tone.motif} />
          </div>
          <div className={styles.titleCard} aria-hidden="true">
            <span className={`t-mono ${styles.billing}`}>A Vishnu R Prem production · No. {project.index}</span>
            <span className={styles.posterTitle}>{project.title}</span>
          </div>
          {size !== "thumb" && (
            <span className={`placeholder-tag ${styles.tag}`}>Key art placeholder — add approved product imagery</span>
          )}
        </>
      )}
      <span className={styles.frameMarks} aria-hidden="true" />
    </div>
  );
}

/* Deterministic pseudo-random so server and client render identically */
function seeded(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function Motif({ motif }: { motif: Project["tone"]["motif"] }) {
  switch (motif) {
    case "waveform": {
      const bars = Array.from({ length: 56 }, (_, i) => {
        const env = Math.sin((i / 55) * Math.PI);
        return 6 + env * (20 + seeded(i + 3) * 70);
      });
      return (
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={styles.svg}>
          <line x1="0" y1="125" x2="400" y2="125" stroke="var(--p-fg)" strokeOpacity=".15" />
          {bars.map((h, i) => (
            <rect
              key={i}
              x={18 + i * 6.6}
              y={125 - h / 2}
              width="3"
              height={h}
              fill={i > 18 && i < 34 ? "var(--p-accent)" : "var(--p-fg)"}
              fillOpacity={i > 18 && i < 34 ? 1 : 0.35}
            />
          ))}
          <circle cx="200" cy="125" r="62" fill="none" stroke="var(--p-fg)" strokeOpacity=".18" />
          <circle cx="200" cy="125" r="96" fill="none" stroke="var(--p-fg)" strokeOpacity=".08" />
        </svg>
      );
    }
    case "wireframe": {
      const lines = [];
      for (let i = -10; i <= 10; i++) {
        lines.push(<line key={`v${i}`} x1={200 + i * 14} y1="140" x2={200 + i * 60} y2="260" />);
      }
      for (let j = 0; j < 8; j++) {
        const y = 140 + Math.pow(j / 7, 1.8) * 120;
        lines.push(<line key={`h${j}`} x1="0" y1={y} x2="400" y2={y} />);
      }
      return (
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={styles.svg}>
          <g stroke="var(--p-fg)" strokeOpacity=".22" strokeWidth=".8">{lines}</g>
          {/* wire structure: a building frame */}
          <g stroke="var(--p-accent)" strokeWidth="1.2" fill="none">
            <path d="M150 170 L150 80 L210 60 L270 80 L270 170 L210 190 Z" />
            <path d="M150 80 L210 100 L270 80 M210 100 L210 190" />
            <path d="M150 125 L210 145 L270 125" strokeOpacity=".6" />
          </g>
          <g fill="var(--p-accent)">
            <circle cx="210" cy="60" r="2.5" />
            <circle cx="150" cy="80" r="2.5" />
            <circle cx="270" cy="170" r="2.5" />
          </g>
        </svg>
      );
    }
    case "layers":
      return (
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={styles.svg}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${120 + i * 22} ${150 - i * 26})`}>
              <rect width="150" height="96" fill="var(--p-bg)" stroke="var(--p-fg)" strokeWidth="1" />
              <rect x="12" y="14" width={50 + i * 12} height="6" fill="var(--p-fg)" fillOpacity=".7" />
              <rect x="12" y="28" width="96" height="3" fill="var(--p-fg)" fillOpacity=".25" />
              <rect x="12" y="36" width="80" height="3" fill="var(--p-fg)" fillOpacity=".25" />
              {i === 3 && <rect x="118" y="-8" width="22" height="14" fill="var(--p-accent)" />}
            </g>
          ))}
        </svg>
      );
    case "routes":
      return (
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={styles.svg}>
          <g fill="var(--p-fg)" fillOpacity=".18">
            {Array.from({ length: 18 * 11 }, (_, k) => (
              <circle key={k} cx={12 + (k % 18) * 22} cy={12 + Math.floor(k / 18) * 22} r="1" />
            ))}
          </g>
          <path
            d="M34 210 C 90 210, 90 120, 144 120 S 210 56, 254 56 S 330 144, 364 100"
            fill="none"
            stroke="var(--p-accent)"
            strokeWidth="2"
            strokeDasharray="5 6"
          />
          {[
            [34, 210],
            [144, 120],
            [254, 56],
            [364, 100],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x - 9} ${y - 9})`}>
              <rect width="18" height="18" fill="var(--p-bg)" stroke="var(--p-fg)" />
              <path d="M3 6 H15 M3 12 H15" stroke="var(--p-fg)" strokeOpacity=".6" />
            </g>
          ))}
        </svg>
      );
  }
}
