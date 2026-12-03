"use client";

import { useEffect, useRef, useState } from "react";
import { chapters, openFrame } from "@/content/chapters";
import styles from "./LivingFrame.module.css";

/**
 * THE LIVING FRAME — SCENE 04, BEHIND THE FRAMES
 *
 * One rectangle, seven lives. As the chapters scroll past, a single frame
 * match-cuts through the geometry of each stage of the journey:
 *   CRT → edit timeline → design canvas → product UI → phone → spatial → open
 *
 * - Scroll-scrubbed GSAP timeline; the frame itself is CSS-sticky (no pinning,
 *   no scroll hijack, natural scroll speed).
 * - Reduced motion: same states, applied instantly per chapter (no tweening).
 * - No JS: the CRT state renders; all chapter text is plain HTML.
 * The stage is decorative (aria-hidden) — the chapters carry the meaning.
 */

const STEPS = [...chapters.map((c) => ({ label: c.frameLabel, name: c.name })), { label: openFrame.frameLabel, name: openFrame.name }];

type FrameProps = {
  w: number;
  h: number;
  r: number;
  bw: number;
  bc: string;
  bg: string;
  ry: number;
  rx: number;
  sh: string;
};

const SH = "0px 30px 60px -30px rgba(20,21,18,0.45)";
const SH0 = "0px 30px 60px -30px rgba(20,21,18,0)";

/** Geometry for each stage, from a base unit M (fits the stage). */
function stateFor(i: number, W: number, H: number): FrameProps {
  const M = Math.min(W, H * 1.3);
  const cap = (h: number) => Math.min(h, H * 0.9);
  switch (i) {
    case 0: // CRT, 4:3, thick beige bezel
      return { w: M * 0.74, h: cap(M * 0.58), r: 26, bw: 16, bc: "#e6dfcb", bg: "#0d0f0c", ry: 0, rx: 0, sh: SH };
    case 1: // NLE timeline, wide
      return { w: M * 0.96, h: cap(M * 0.56), r: 6, bw: 2, bc: "#2a2b26", bg: "#1d1e1a", ry: 0, rx: 0, sh: SH };
    case 2: // design canvas
      return { w: M * 0.9, h: cap(M * 0.62), r: 3, bw: 1, bc: "#141512", bg: "#e9e6dc", ry: 0, rx: 0, sh: SH };
    case 3: // product interface
      return { w: M * 0.92, h: cap(M * 0.6), r: 10, bw: 1, bc: "#141512", bg: "#fbfaf6", ry: 0, rx: 0, sh: SH };
    case 4: // phone, 9:19.5
      return { w: cap(M * 0.78) * 0.47, h: cap(M * 0.78), r: 40, bw: 9, bc: "#141512", bg: "#141512", ry: 0, rx: 0, sh: SH };
    case 5: // spatial window
      return { w: M * 0.96, h: cap(M * 0.6), r: 0, bw: 1, bc: "#d7fe42", bg: "#141512", ry: -14, rx: 4, sh: SH };
    default: // open frame
      return { w: M * 0.92, h: cap(M * 0.64), r: 0, bw: 1, bc: "rgba(20,21,18,0)", bg: "rgba(20,21,18,0)", ry: 0, rx: 0, sh: SH0 };
  }
}

const toGsap = (s: FrameProps) => ({
  width: s.w,
  height: s.h,
  borderRadius: s.r,
  borderWidth: s.bw,
  borderColor: s.bc,
  backgroundColor: s.bg,
  rotationY: s.ry,
  rotationX: s.rx,
  boxShadow: s.sh,
});

export function LivingFrame() {
  const section = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let ctx: { revert(): void } | undefined;
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled || !stage.current || !frame.current || !list.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const st = stage.current;
      const fr = frame.current;
      const layers = Array.from(fr.querySelectorAll<HTMLElement>("[data-layer]"));
      const brackets = st.querySelector<HTMLElement>("[data-brackets]");
      const dims = () => ({ W: st.clientWidth, H: st.clientHeight });

      ctx = gsap.context(() => {
        const apply = (i: number) => {
          const { W, H } = dims();
          gsap.set(fr, toGsap(stateFor(i, W, H)));
          layers.forEach((l, k) => gsap.set(l, { autoAlpha: k === i ? 1 : 0 }));
          if (brackets) gsap.set(brackets, { autoAlpha: i === STEPS.length - 1 ? 1 : 0 });
        };
        apply(0);

        let last = -1;
        const onIndex = (i: number) => {
          if (i === last) return;
          last = i;
          setActive(i);
          if (reduced) apply(i);
        };

        if (reduced) {
          ScrollTrigger.create({
            trigger: list.current,
            start: "top 60%",
            end: "bottom 60%",
            onUpdate: (self) => onIndex(Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length))),
            onRefresh: () => apply(Math.max(last, 0)),
          });
          return;
        }

        const tl = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          scrollTrigger: {
            trigger: list.current,
            start: "top 60%",
            end: "bottom 60%",
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => onIndex(Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length))),
          },
        });

        for (let i = 1; i < STEPS.length; i++) {
          const at = i - 0.32;
          const target = () => {
            const { W, H } = dims();
            return stateFor(i, W, H);
          };
          tl.to(
            fr,
            {
              width: () => target().w,
              height: () => target().h,
              borderRadius: () => target().r,
              borderWidth: () => target().bw,
              borderColor: () => target().bc,
              backgroundColor: () => target().bg,
              rotationY: () => target().ry,
              rotationX: () => target().rx,
              boxShadow: () => target().sh,
              duration: 0.64,
            },
            at,
          );
          // match cut: outgoing content clears just before the geometry lands
          tl.to(layers[i - 1], { autoAlpha: 0, duration: 0.22, ease: "power1.in" }, at + 0.06);
          tl.fromTo(layers[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.26, ease: "power1.out" }, at + 0.38);
        }
        if (brackets) tl.fromTo(brackets, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, STEPS.length - 1 - 0.1);
        tl.to({}, { duration: 0.01 }, STEPS.length); // hold the final frame
      }, section);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div ref={section} className={styles.layout}>
      <div className={styles.stageCol}>
        <div className={styles.sticky}>
          <div ref={stage} className={styles.stage} aria-hidden="true">
            <div ref={frame} className={styles.frame}>
              <LayerCRT />
              <LayerTimeline />
              <LayerCanvas />
              <LayerInterface />
              <LayerPhone />
              <LayerSpatial />
              <LayerOpen />
            </div>
            <span className={styles.brackets} data-brackets />
          </div>
          <div className={`t-mono ${styles.caption}`} aria-hidden="true">
            <span className={styles.capNum}>
              FR {pad(active + 1)}<span className="t-muted">/{pad(STEPS.length)}</span>
            </span>
            <span className={styles.capLabel}>{STEPS[active].label}</span>
            <span className={styles.ticks}>
              {STEPS.map((_, i) => (
                <i key={i} data-on={i <= active || undefined} />
              ))}
            </span>
          </div>
        </div>
      </div>

      <ol ref={list} className={styles.chapters}>
        {chapters.map((c, i) => (
          <li key={c.id} className={styles.chapter} data-active={active === i || undefined}>
            <p className={`t-mono ${styles.chNum}`}>
              <span>Chapter {c.number}</span>
              {c.era && <span className="t-muted">{c.era}</span>}
            </p>
            <h3 className={`t-h3 ${styles.chName}`}>{c.name}</h3>
            <p className={styles.chDesc}>{c.description}</p>
            <dl className={styles.chDl}>
              <div>
                <dt className="t-mono t-muted">What it gave me</dt>
                <dd>{c.gained}</dd>
              </div>
              <div>
                <dt className="t-mono t-muted">How I design today</dt>
                <dd>{c.today}</dd>
              </div>
            </dl>
          </li>
        ))}
        <li className={`${styles.chapter} ${styles.chapterOpen}`} data-active={active === STEPS.length - 1 || undefined}>
          <p className={`t-mono ${styles.chNum}`}>
            <span>Chapter {openFrame.number}</span>
            <span className="t-muted">Next</span>
          </p>
          <h3 className={`t-h3 ${styles.chName}`}>{openFrame.name}</h3>
          <p className={`t-serif ${styles.chOpenLine}`}>{openFrame.line}</p>
        </li>
      </ol>
    </div>
  );
}

/* ---- Frame contents (decorative illustrations, not product screenshots) --- */

function LayerCRT() {
  return (
    <div data-layer className={`${styles.layer} ${styles.crt}`}>
      <p>C:\&gt; CREATIVE_SYSTEM</p>
      <p>&gt; photoshop.exe</p>
      <p>&gt; premiere.exe</p>
      <p className={styles.crtReady}>
        &gt; dream<span className={styles.caret}>_</span>
      </p>
      <span className={styles.scan} />
    </div>
  );
}

function LayerTimeline() {
  return (
    <div data-layer className={`${styles.layer} ${styles.nle}`}>
      <div className={styles.nleViewer}>
        <span className={styles.nleImg} />
        <span className={styles.nleTc}>00:01:18:12</span>
      </div>
      <div className={styles.nleTracks}>
        {[
          ["V2", [[8, 18, "c1"], [44, 22, "c1"]]],
          ["V1", [[2, 30, "c2"], [33, 26, "c3"], [60, 34, "c2"]]],
          ["A1", [[2, 56, "c4"], [60, 34, "c4"]]],
        ].map(([name, clips]) => (
          <div key={name as string} className={styles.nleTrack}>
            <span>{name as string}</span>
            <div>
              {(clips as [number, number, string][]).map(([l, w, c], k) => (
                <i key={k} className={styles[c]} style={{ left: `${l}%`, width: `${w}%` }}>
                  {name === "V1" && k === 0 ? "PRO18" : ""}
                </i>
              ))}
            </div>
          </div>
        ))}
        <span className={styles.playhead} />
      </div>
    </div>
  );
}

function LayerCanvas() {
  return (
    <div data-layer className={`${styles.layer} ${styles.canvas}`}>
      <div className={styles.artA}>
        <span className={styles.artLabel}>Poster</span>
        <b>Aa</b>
        <i />
        <i />
      </div>
      <div className={styles.artB}>
        <span className={styles.artLabel}>Identity — v3</span>
        <span className={styles.artMark} />
        <span className={styles.handles} />
      </div>
      <svg className={styles.cursor} viewBox="0 0 16 22">
        <path d="M1 1 L1 17 L5.5 13 L8.5 20 L11 19 L8 12 L14 12 Z" fill="#141512" stroke="#f2efe6" strokeWidth="1" />
      </svg>
    </div>
  );
}

function LayerInterface() {
  return (
    <div data-layer className={`${styles.layer} ${styles.ui}`}>
      <div className={styles.uiBar}>
        <i />
        <span />
      </div>
      <div className={styles.uiBody}>
        <div className={styles.uiSide}>
          {[60, 44, 52, 38].map((w, i) => (
            <i key={i} style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className={styles.uiMain}>
          {[0, 1, 2, 3, 4].map((r) => (
            <div key={r} className={styles.uiRow} data-flag={r === 3 || undefined}>
              <i style={{ width: `${30 + ((r * 17) % 30)}%` }} />
              <i style={{ width: "14%" }} />
              {r === 3 && <span className={styles.uiFlag}>edge case</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LayerPhone() {
  return (
    <div data-layer className={`${styles.layer} ${styles.phone}`}>
      <span className={styles.notch} />
      <div className={styles.phoneRings}>
        <i />
        <i />
        <i />
        <b />
      </div>
      <div className={styles.phoneWave}>
        {Array.from({ length: 22 }, (_, i) => (
          <i key={i} style={{ height: `${20 + Math.abs(Math.sin(i * 1.7)) * 80}%` }} />
        ))}
      </div>
      <div className={styles.phoneLines}>
        <i />
        <i />
      </div>
    </div>
  );
}

function LayerSpatial() {
  return (
    <div data-layer className={`${styles.layer} ${styles.spatial}`}>
      <div className={styles.floor} />
      <svg className={styles.cube} viewBox="0 0 120 120" fill="none" stroke="#d7fe42" strokeWidth="1.2">
        <path d="M30 40 L60 25 L90 40 L90 80 L60 95 L30 80 Z" />
        <path d="M30 40 L60 55 L90 40 M60 55 L60 95" />
      </svg>
      <span className={styles.spatialTag}>x 12.4 · y 0.0 · z −3.8</span>
    </div>
  );
}

function LayerOpen() {
  return (
    <div data-layer className={`${styles.layer} ${styles.open}`}>
      <span className={styles.openWord}>Next</span>
      <span className={styles.openMeta}>Aspect ratio: unknown</span>
    </div>
  );
}
