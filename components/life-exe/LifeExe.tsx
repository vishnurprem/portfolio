"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./life.module.css";
import { Arcade, Bicycle, CoconutTree, Crt, Desk, Floaters, KeralaHouse, Television } from "./art";

/**
 * LIFE.EXE — The Curious Kid (vertical slice).
 *
 * One tall scroll track with a pinned stage. Scroll progress p (0..1) is the film's timeline:
 *   [data-show="a b"] fades an element in at a and out at b
 *   [data-t="a b"]    gives it --t, its local progress from a to b (0..1), for CSS transforms
 * Everything is driven by the browser's own scroll, so it reverses predictably, works with
 * keyboard and screen readers, and never hijacks scrolling. See docs/life-exe/SCROLL_TIMELINE.md.
 */

export const CHAPTERS = [
  { id: "00", name: "Press start", at: 0 },
  { id: "01", name: "Before screens became work", at: 0.1 },
  { id: "02", name: "The computer that changed everything", at: 0.37 },
  { id: "03", name: "Mix. Edit. Experiment. Repeat.", at: 0.66 },
  { id: "04", name: "Still being built", at: 0.86 },
] as const;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const FADE = 0.018;

export function LifeExe() {
  const track = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const shows = [...root.querySelectorAll<HTMLElement>("[data-show]")].map((el) => {
      const [a, b] = el.dataset.show!.split(" ").map(Number);
      return { el, a, b };
    });
    const ts = [...root.querySelectorAll<HTMLElement>("[data-t]")].map((el) => {
      const [a, b] = el.dataset.t!.split(" ").map(Number);
      return { el, a, b };
    });
    let raf = 0;
    let lastCh = -1;
    const frame = () => {
      raf = 0;
      const r = root.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      root.style.setProperty("--p", p.toFixed(4));
      for (const { el, a, b } of shows) {
        const o = Math.min(clamp((p - a) / FADE + 1), clamp((b - p) / FADE + (b >= 1 ? 1 : 0)));
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o > 0.001 ? "visible" : "hidden";
      }
      for (const { el, a, b } of ts) el.style.setProperty("--t", clamp((p - a) / (b - a)).toFixed(4));
      let ch = 0;
      CHAPTERS.forEach((c, i) => { if (p >= c.at - 0.001) ch = i; });
      if (ch !== lastCh) { lastCh = ch; setChapter(ch); }
      setProgress(p);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const goTo = useCallback((at: number) => {
    const root = track.current;
    if (!root) return;
    const top = root.offsetTop + at * (root.offsetHeight - window.innerHeight);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top + 2, behavior: still ? "auto" : "smooth" });
  }, []);

  return (
    <main className={s.world}>
      <a href="#life-text" className={s.skip}>Skip to the story as text</a>

      <div ref={track} className={s.track}>
        <div className={s.stage}>
          {/* ───────── SCENE 00 — the portal ───────── */}
          <section className={s.portal} data-show="0 0.11" data-t="0.015 0.1" aria-label="Press start">
            <div className={s.portalFrags} aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
            </div>
            <div className={s.portalInner}>
              <p className={s.hand}>about me, the long version</p>
              <h1 className={s.portalTitle}>LIFE.EXE</h1>
              <p className={s.portalSub}>The Curious Kid</p>
              <button type="button" className={s.cabinet} onClick={() => goTo(0.1)} aria-label="Press start: begin the story">
                <Arcade />
                <span className={s.cabinetBlink}>Press start</span>
              </button>
              <p className={s.portalHint}>There&apos;s more to this story. <span aria-hidden="true">Scroll ↓</span></p>
            </div>
          </section>

          {/* ───────── SCENE 01 — Kerala, before screens became work ───────── */}
          <section className={s.kerala} data-show="0.08 0.39" data-t="0.08 0.36" aria-label="Chapter 01: Before screens became work">
            <div className={`${s.layer} ${s.sky}`} />
            <div className={s.sun} />
            <div className={`${s.layer} ${s.hills}`} />
            <div className={`${s.layer} ${s.farTrees}`} aria-hidden="true">
              {Array.from({ length: 16 }, (_, i) => <CoconutTree key={i} className={s.farTree} style={{ ["--i" as string]: i }} />)}
            </div>
            <div className={`${s.layer} ${s.houses}`} aria-hidden="true">
              <KeralaHouse className={s.house} style={{ left: "8%" }} />
              <KeralaHouse className={s.house} style={{ left: "52%" }} variant={2} />
              <KeralaHouse className={s.house} style={{ left: "96%" }} />
              <KeralaHouse className={s.house} style={{ left: "140%" }} variant={2} />
            </div>
            <div className={`${s.layer} ${s.road}`} />
            <div className={`${s.layer} ${s.nearTrees}`} aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => <CoconutTree key={i} className={s.nearTree} style={{ ["--i" as string]: i }} />)}
            </div>
            <div className={s.rider} aria-hidden="true">
              <Bicycle />
            </div>
            <div className={s.tvZoom} data-t="0.3 0.37" aria-hidden="true">
              <Television />
            </div>

            <p className={`${s.line} ${s.lineKid}`} data-show="0.11 0.17">Before screens became my workplace, they were just another part of growing up.</p>
            <p className={`${s.line} ${s.lineKid}`} data-show="0.17 0.23">School, cartoons, cycling with friends, video games and the excitement of trying something new.</p>
            <p className={`${s.line} ${s.lineKid} ${s.lineBig}`} data-show="0.23 0.3">I didn&apos;t know what design was. <em>I was just curious.</em></p>
            <span className={`${s.chapterTag} ${s.tagWarm}`} data-show="0.1 0.3">01 · Kerala</span>
          </section>

          {/* ───────── SCENE 02 — 2004, the computer that changed everything ───────── */}
          <section className={s.room} data-show="0.355 0.67" data-t="0.355 0.66" aria-label="Chapter 02: The computer that changed everything">
            <div className={s.roomZoom} data-t="0.57 0.66">
              <div className={s.wall} />
              <div className={s.window} aria-hidden="true"><CoconutTree className={s.windowTree} /></div>
              <div className={s.calendar} aria-hidden="true"><b>2004</b></div>
              <Desk className={s.desk} />
              <div className={s.crt} aria-hidden="true">
                <Crt />
                <div className={s.screen}>
                  <span className={s.screenOff} data-show="0.355 0.45" />
                  <div className={s.boot} data-show="0.45 0.505">
                    <p>Starting up…</p>
                    <p>Memory test: 128 MB OK</p>
                    <p>Detecting drives… CD-ROM</p>
                    <p>Loading desktop_</p>
                  </div>
                  <div className={s.desktop} data-show="0.5 1">
                    <span className={s.icon}>My Computer</span>
                    <span className={s.icon}>Paint</span>
                    <span className={s.icon}>Movie Maker</span>
                    <span className={s.icon}>Internet</span>
                    <div className={s.dialup} data-show="0.52 1">
                      <b>Dial-up connection</b>
                      <span>Dialling… 56 kbps</span>
                      <i className={s.dialBar} />
                    </div>
                    <div className={s.taskbar}><b>start</b><span>12:04 PM</span></div>
                  </div>
                </div>
                <span className={s.led} data-show="0.44 1" />
              </div>
            </div>
            <p className={`${s.line} ${s.lineRoom}`} data-show="0.385 0.44">In 2004, I got my IBM PC.</p>
            <p className={`${s.line} ${s.lineRoom}`} data-show="0.44 0.5">I didn&apos;t realise it then, but that computer would change the direction of my life.</p>
            <p className={`${s.line} ${s.lineRoom} ${s.lineBig}`} data-show="0.5 0.57">It wasn&apos;t just something I wanted to use. <em>It was something I wanted to understand.</em></p>
            <span className={`${s.chapterTag} ${s.tagCrt}`} data-show="0.37 0.57">02 · 2004</span>
          </section>

          {/* ───────── SCENE 03 — Mix. Edit. Experiment. Repeat. ───────── */}
          <section className={s.universe} data-show="0.64 0.88" data-t="0.64 0.88" aria-label="Chapter 03: Mix. Edit. Experiment. Repeat.">
            <div className={s.psy} aria-hidden="true" />
            <Floaters className={s.floaters} />
            <h2 className={s.mixTitle} data-show="0.66 0.86" aria-label="Mix. Edit. Experiment. Repeat.">
              <span>Mix.</span><span>Edit.</span><span>Experiment.</span><span>Repeat.</span>
            </h2>
            <p className={`${s.line} ${s.lineUni}`} data-show="0.69 0.74">I started experimenting with music and video.</p>
            <p className={`${s.line} ${s.lineUni}`} data-show="0.74 0.79">I would take dance sequences from old Malayalam movies and replace their music with English tracks, sometimes Michael Jackson.</p>
            <p className={`${s.line} ${s.lineUni}`} data-show="0.79 0.84">I wanted to see how different music could completely change the feeling of a scene.</p>
            <div className={s.timeline} data-show="0.7 0.87" aria-hidden="true">
              <span className={s.tlLabel}>REMIX_A_MEMORY.wmv</span>
              <div className={s.tlTrack}><i /><i /><i /><i /><i /></div>
              <div className={s.tlTrack}><b /><b /><b /></div>
              <span className={s.playhead} />
            </div>
          </section>

          {/* ───────── coming next + closing ───────── */}
          <section className={s.next} data-show="0.86 1" aria-label="Still being built">
            <p className={s.pixel}>Chapters 04 to 07 · loading</p>
            <ol className={s.nextList}>
              <li><b>04</b> Curiosity becomes a career</li>
              <li><b>05</b> The ideas that needed more hands</li>
              <li><b>06</b> Imagination, unlocked</li>
              <li><b>07</b> No final level</li>
            </ol>
            <h2 className={s.closing}>Same kid.<br /><em>Bigger playground.</em></h2>
            <p className={s.closingSub}>The tools have changed. The curiosity hasn&apos;t.</p>
            <div className={s.actions}>
              <Link href="/work" className={s.btnPrimary}>Explore the work</Link>
              <Link href="/" className={s.btnGhost}>Back to portfolio</Link>
              <button type="button" className={s.btnGhost} onClick={() => goTo(0)}>Replay ↺</button>
            </div>
          </section>
        </div>
      </div>

      {/* ───────── arcade controller ───────── */}
      <nav className={s.controller} aria-label="LIFE.EXE chapters">
        <Link href="/" className={s.ctlExit} aria-label="Exit to portfolio">✕</Link>
        <button type="button" className={s.ctlBtn} onClick={() => goTo(CHAPTERS[Math.max(0, chapter - 1)].at)} disabled={chapter === 0} aria-label="Previous chapter">◂</button>
        <div className={s.ctlInfo}>
          <span className={s.ctlChapter}>{CHAPTERS[chapter].id} · {CHAPTERS[chapter].name}</span>
          <span className={s.ctlBar}><i style={{ width: `${(progress * 100).toFixed(1)}%` }} /></span>
        </div>
        <button type="button" className={s.ctlBtn} onClick={() => goTo(CHAPTERS[Math.min(CHAPTERS.length - 1, chapter + 1)].at)} disabled={chapter === CHAPTERS.length - 1} aria-label="Next chapter">▸</button>
        <Link href="/work" className={s.ctlWork}>Skip to work</Link>
      </nav>

      {/* the whole story as plain text: screen readers, no-JS, and anyone who'd rather read */}
      <section id="life-text" className={s.text} aria-label="The story as text">
        <h2>LIFE.EXE · The Curious Kid, as text</h2>
        <h3>01 · Before screens became work</h3>
        <p>Before screens became my workplace, they were just another part of growing up. School, cartoons, cycling with friends, video games and the excitement of trying something new. I didn&apos;t know what design was. I was just curious.</p>
        <h3>02 · The computer that changed everything</h3>
        <p>In 2004, I got my IBM PC. I didn&apos;t realise it then, but that computer would change the direction of my life. It wasn&apos;t just something I wanted to use. It was something I wanted to understand.</p>
        <h3>03 · Mix. Edit. Experiment. Repeat.</h3>
        <p>I started experimenting with music and video. I would take dance sequences from old Malayalam movies and replace their music with English tracks, sometimes Michael Jackson. I wanted to see how different music could completely change the feeling of a scene.</p>
        <p>Same kid. Bigger playground. The tools have changed. The curiosity hasn&apos;t.</p>
      </section>
    </main>
  );
}
