"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./life.module.css";
import { CoconutTree, Crt, Desk } from "./art";
import { AGES, Rider, VEHICLES, type VehicleId } from "./Rider";
import { Album, STAMPS, type StampId } from "./Album";
import { useSound } from "./sound";
import { Career } from "./Career";
import { Patch } from "./Patch";

const Portal3D = dynamic(() => import("./Portal3D"), { ssr: false });

/**
 * Story Mode — The Curious Kid.
 *
 * One tall scroll track with a pinned stage. Scroll progress p (0..1) is the film's timeline:
 *   [data-show="a b"] fades an element in at a and out at b
 *   [data-t="a b"]    gives it --t, its local progress from a to b (0..1), for CSS transforms
 * The 3D portal reads the same progress through a ref. Native scroll only: it reverses exactly
 * and never hijacks. See docs/life-exe/SCROLL_TIMELINE.md.
 */

export const CHAPTERS = [
  { id: "00", name: "Press start", at: 0 },
  { id: "01", name: "Through the screen", at: 0.05 },
  { id: "02", name: "Growing up in Kerala", at: 0.2 },
  { id: "03", name: "Channel surfing", at: 0.372 },
  { id: "04", name: "2004 · the computer", at: 0.512 },
  { id: "05", name: "Mix. Edit. Experiment. Repeat.", at: 0.76 },
  { id: "06", name: "Curiosity becomes a career", at: 1.01 },
  { id: "07", name: "Imagination, unlocked", at: 1.15 },
  { id: "08", name: "No final level", at: 1.2 },
] as const;

const PORTAL_END = 0.2;
const KERALA: [number, number] = [0.19, 0.37];
const TV: [number, number] = [0.355, 0.5];

const CHANNELS = [
  { no: 1, band: "After school", title: "Cartoons", tone: "toon", shows: [["swat-kats", "SWAT Kats"], ["dexter", "Dexter's Laboratory"], ["tom-jerry", "Tom and Jerry"], ["cartoon-network", "Cartoon Network"]] },
  { no: 2, band: "Sunday morning", title: "Heroes & legends", tone: "sun", shows: [["shaktimaan", "Shaktimaan"], ["jai-hanuman", "Jai Hanuman"], ["spiderman", "Spider-Man"], ["batman", "Batman"], ["marvel", "Marvel"]] },
  { no: 3, band: "Friday night", title: "Cinema", tone: "film", shows: [["rajamanikyam", "Rajamanikyam"], ["pingami", "Pingami"], ["lagaan", "Lagaan"]] },
  { no: 4, band: "Player 1", title: "Games", tone: "game", shows: [["road-rash", "Road Rash"], ["mario", "Super Mario"], ["nfs", "NFS: Most Wanted"], ["gta", "GTA: Vice City"], ["console", "My cartridge console"]] },
] as const;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const FADE = 0.018;
const local = (p: number, [a, b]: [number, number]) => clamp((p - a) / (b - a));

export function LifeExe() {
  const track = useRef<HTMLDivElement>(null);
  const portalP = useRef(0);
  const portalOn = useRef(true);
  const [chapter, setChapter] = useState(0);
  const [progress, setProgress] = useState(0);
  const [overall, setOverall] = useState(0);
  const [gl, setGl] = useState<boolean | null>(null);
  const [ride, setRide] = useState<VehicleId | null>(null);
  const [chOffset, setChOffset] = useState(0);
  const [found, setFound] = useState<StampId[]>([]);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [readOpen, setReadOpen] = useState(false);
  const [toast, setToast] = useState<StampId | null>(null);
  const [fact, setFact] = useState<string | null>(null);
  const factOn = (e: React.SyntheticEvent<HTMLElement>) => setFact(e.currentTarget.dataset.fact ?? null);
  const factOff = () => setFact(null);
  const sound = useSound();

  useEffect(() => {
    try { setFound(JSON.parse(localStorage.getItem("lifeexe.album") || "[]")); } catch {}
  }, []);
  const collect = useCallback((id: StampId) => {
    setFound((f) => {
      if (f.includes(id)) return f;
      const next = [...f, id];
      try { localStorage.setItem("lifeexe.album", JSON.stringify(next)); } catch {}
      setToast(id);
      window.setTimeout(() => setToast((t) => (t === id ? null : t)), 2600);
      return next;
    });
  }, []);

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
      portalP.current = clamp(p / PORTAL_END);
      portalOn.current = p < PORTAL_END + 0.01;
      for (const { el, a, b } of shows) {
        const o = Math.min(clamp((p - a) / FADE + 1), clamp((b - p) / FADE + (b >= 1 ? 1 : 0)));
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o > 0.001 ? "visible" : "hidden";
        const on = o > 0.3 ? "1" : "0";
        if (el.dataset.on !== on) el.dataset.on = on;
      }
      for (const { el, a, b } of ts) el.style.setProperty("--t", clamp((p - a) / (b - a)).toFixed(4));
      let ch = 0;
      CHAPTERS.forEach((c, i) => { if (p >= c.at - 0.001) ch = i; });
      const ce = document.getElementById("career"), cl = document.getElementById("closing");
      if (ce && ce.getBoundingClientRect().top <= 1) ch = 6;
      const ai = document.getElementById("ai");
      if (ai && ai.getBoundingClientRect().top < window.innerHeight * 0.5) ch = 7;
      if (cl && cl.getBoundingClientRect().top < window.innerHeight * 0.5) ch = 8;
      if (ch !== lastCh) { lastCh = ch; setChapter(ch); }
      setProgress(p);
      setOverall(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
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
    const el = at > 1.18 ? document.getElementById("closing") : at > 1.1 ? document.getElementById("ai") : at > 1 ? document.getElementById("career") : null;
    const top = el ? el.offsetTop : root.offsetTop + at * (root.offsetHeight - window.innerHeight);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top + 2, behavior: still ? "auto" : "smooth" });
  }, []);

  const start = useCallback(() => {
    sound.play("start");
    collect("arcade");
    goTo(0.205);
  }, [goTo, collect, sound]);
  const onReady = useCallback((ok: boolean) => setGl(ok), []);

  // portal whoosh, once per crossing
  const whooshed = useRef(false);
  useEffect(() => {
    if (progress > 0.09 && progress < 0.2 && !whooshed.current) { whooshed.current = true; sound.play("whoosh"); collect("arcade"); }
    if (progress < 0.05) whooshed.current = false;
  }, [progress, sound, collect]);

  /* Kerala ride state */
  const kt = local(progress, KERALA);
  const autoRide: VehicleId = kt < 0.38 ? "bsa" : kt < 0.7 ? "herc" : "kin";
  const vehicle = ride ?? autoRide;
  const ageKey = vehicle === "bsa" ? (kt < 0.2 ? "06" : "09") : vehicle === "herc" ? "11" : "16";
  const spin = kt * 4200;
  const bob = -Math.abs(Math.sin(kt * 70)) * 3.2;

  /* TV state */
  const tt = local(progress, TV);
  const autoCh = Math.min(3, Math.max(0, Math.floor((tt - 0.16) / 0.16)));
  const channel = (((autoCh + chOffset) % 4) + 4) % 4;
  const nearCut = tt > 0.16 && tt < 0.8 && Math.abs(((tt - 0.16) / 0.16) % 1) < 0.08;
  const lastChannel = useRef(channel);
  useEffect(() => {
    if (lastChannel.current !== channel) { lastChannel.current = channel; sound.play("channel"); }
  }, [channel, sound]);

  const switchRide = (v: VehicleId) => {
    setRide((r) => (r === v ? null : v));
    collect(v);
    sound.play("blip");
  };
  const zap = (d: number) => {
    setChOffset((o) => o + d);
    collect("tv");
  };

  const lines = useMemo(() => ({ ch: CHANNELS[channel] }), [channel]);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setBeat((b) => b + 1), playing ? 1100 : 2200);
    return () => window.clearInterval(id);
  }, [playing]);
  useEffect(() => { setPlaying(false); }, [channel]);
  const show = lines.ch.shows[beat % lines.ch.shows.length];
  const play = () => {
    collect("tv");
    setPlaying((v) => !v);
    if (!sound.on) sound.toggle();
    sound.play(`tune${channel}` as "tune0");
  };

  return (
    <main className={s.world}>
      <button type="button" className={s.skip} onClick={() => setReadOpen(true)}>Open reading mode (the story as text)</button>

      <div ref={track} className={s.track}>
        <div className={s.stage}>
          {/* ───────── 00/01 — arcade cabinet → portal (WebGL) ───────── */}
          <section className={s.portal3d} data-show="0 0.205" aria-label="Press start">
            <Portal3D progress={portalP} active={portalOn} onStart={start} onReady={onReady} />
            {gl === false && <div className={s.portalFallback} data-t="0 0.2" aria-hidden="true" />}
            <div className={s.flash} data-t="0.17 0.215" aria-hidden="true" />
          </section>

          <section className={s.intro} data-show="0 0.035" aria-label="Story Mode, The Curious Kid">
            <div className={s.collage} aria-hidden="true">
              <figure className={`${s.pol} ${s.pol1}`}><img src="/images/life-exe/polaroid-02.webp" alt="" /><figcaption>me, early 90s?</figcaption></figure>
              <figure className={`${s.pol} ${s.pol2}`}><img src="/images/life-exe/polaroid-03.webp" alt="" /></figure>
              <figure className={`${s.pol} ${s.pol3}`}><img src="/images/life-exe/polaroid-05.webp" alt="" /></figure>
              <img className={`${s.sticker} ${s.stBike}`} src="/images/life-exe/bike-bsa-mongoose.webp" alt="" />
              <span className={`${s.tag} ${s.tagP1}`}>Player 1</span>
              <span className={s.introPatch}><img src="/images/life-exe/ref/kerala-logo.webp" alt="Kerala, God's Own Country" /><i>made in</i></span>
              <span className={s.tape} />
            </div>
            <div className={s.introText}>
              <p className={s.hand}>about me, the long version</p>
              <h1 className={s.portalTitle}><span>Story</span> <span>Mode</span></h1>
              <p className={s.portalSub}>The Curious Kid</p>
              <p className={s.scrollCue}><span className={s.mouse} aria-hidden="true"><i /></span> Scroll to begin</p>
            </div>
          </section>

          {/* ───────── 02 — Kerala: one continuous ride, growing up ───────── */}
          <section className={s.kerala} data-show="0.19 0.372" data-t="0.19 0.37" aria-label="Chapter 02: Growing up in Kerala">
            <div className={s.sky} />
            <div className={s.sun} />
            <div className={`${s.strip} ${s.palms}`} aria-hidden="true" />
            <div className={`${s.strip} ${s.roadside}`} aria-hidden="true">
              <figure className={s.poster} style={{ left: "6%" }}><img src="/images/life-exe/polaroid-04.webp" alt="" /></figure>
              <figure className={s.poster} style={{ left: "41%" }}><img src="/images/life-exe/polaroid-06.webp" alt="" /></figure>
              <figure className={s.poster} style={{ left: "77%" }}><img src="/images/life-exe/polaroid-07.webp" alt="" /></figure>
            </div>
            <div className={s.road} aria-hidden="true" />
            <div className={s.rider}>
              <div className={s.rig} key={vehicle}>
                <Rider v={vehicle} age={AGES[ageKey]} spin={spin} bob={bob} uid="rider" />
              </div>
              <p className={s.rideNote}>
                <b>{VEHICLES[vehicle].name}</b> {VEHICLES[vehicle].note}
              </p>
            </div>

            <p className={s.say} data-show="0.2 0.258">School, cartoons, cycling till the streetlights came on.</p>
            <p className={`${s.say} ${s.sayBig}`} data-show="0.282 0.36">Didn&apos;t know the word &lsquo;design&rsquo; yet. <em>Just knew I liked making things.</em></p>

            <div className={s.garage} role="group" aria-label="Switch the ride">
              {(Object.keys(VEHICLES) as VehicleId[]).map((v) => (
                <button key={v} type="button" aria-pressed={vehicle === v} onClick={() => switchRide(v)}>
                  {VEHICLES[v].name}
                </button>
              ))}
            </div>
          </section>

          {/* ───────── 03 — the Onida at home: channel surfing ───────── */}
          <section className={s.tvRoom} data-show="0.355 0.505" data-t="0.355 0.5" aria-label="Chapter 03: Channel surfing">
            <div className={s.tvWall} />
            <div className={s.tvZoom2}>
              <div className={s.tvSet}>
                <img src="/images/life-exe/tv-onida.webp" alt="The Onida television at home" className={s.tvImg} />
                <div className={`${s.tvScreen} ${s[`tone_${lines.ch.tone}`]}`} aria-live="polite">
                  <button type="button" className={`${s.chCard} ${playing ? s.chPlaying : ""}`} key={channel} onClick={play} aria-label={`${playing ? "Pause" : "Play"} channel ${lines.ch.no}: ${lines.ch.title}`}>
                    <img key={show[0]} src={`/images/life-exe/ref/${show[0]}.webp`} alt="" className={s.chImg} />
                    <span className={s.chNo}>CH {String(lines.ch.no).padStart(2, "0")}</span>
                    <span className={s.chStrip}>
                      <span className={s.chBand}>{lines.ch.band} · {lines.ch.title}</span>
                      <strong className={s.chTitle}>{show[1]}</strong>
                    </span>
                    <span className={s.chPlay} aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
                  </button>
                  <span className={s.static} style={{ opacity: nearCut ? 0.9 : 0.08 }} />
                  <span className={s.tvGlare} />
                </div>
                <div className={s.tvKnobs}>
                  <button type="button" onClick={() => zap(1)} aria-label="Next channel">CH ▲</button>
                  <button type="button" onClick={() => zap(-1)} aria-label="Previous channel">CH ▼</button>
                </div>
              </div>
            </div>
            <p className={s.say} data-show="0.372 0.46">The TV was my first window to the world. <em>Also my first fight over the remote.</em></p>
          </section>

          {/* ───────── 04 — 2004, the computer (prototype art, being replaced) ───────── */}
          <section className={s.room} data-show="0.5 0.744" data-t="0.5 0.736" aria-label="Chapter 04: The computer that changed everything">
            <div className={s.roomZoom} data-t="0.667 0.736">
              <div className={s.wall} />
              <div className={s.window} aria-hidden="true"><CoconutTree className={s.windowTree} /></div>
              <div className={s.calendar} aria-hidden="true"><b>2004</b></div>
              <Desk className={s.desk} />
              <button type="button" className={s.crt} onClick={() => { collect("ibm"); sound.play("blip"); }} aria-label="The IBM PC: add it to the memory album">
                <Crt />
                <span className={s.screen}>
                  <span className={s.screenOff} data-show="0.5 0.574" />
                  <span className={s.boot} data-show="0.574 0.616">
                    <span>Starting up…</span>
                    <span>Memory test: 128 MB OK</span>
                    <span>Detecting drives… CD-ROM</span>
                    <span>Loading desktop_</span>
                  </span>
                  <span className={s.desktop} data-show="0.612 1">
                    <span className={s.icon}>My Computer</span>
                    <span className={s.icon}>Paint</span>
                    <span className={s.icon}>Movie Maker</span>
                    <span className={s.icon}>Internet</span>
                    <span className={s.dialup} data-show="0.628 1">
                      <b>Dial-up connection</b>
                      <span>Dialling… 56 kbps</span>
                      <i className={s.dialBar} />
                    </span>
                    <span className={s.taskbar}><b>start</b><span>12:04 PM</span></span>
                  </span>
                </span>
                <span className={s.led} data-show="0.566 1" />
              </button>
            </div>
            <p className={s.say} data-show="0.523 0.57">2004. An IBM PC came home. <em>Best day ever.</em></p>
            <p className={`${s.say} ${s.sayBig}`} data-show="0.594 0.66">I didn&apos;t want to just use it. <em>I wanted to know how it worked.</em></p>
          </section>

          {/* ───────── 05 — Mix. Edit. Experiment. Repeat. (prototype art) ───────── */}
          <section className={s.universe} data-show="0.721 1" data-t="0.721 1" aria-label="Chapter 05: Mix. Edit. Experiment. Repeat.">
            <div className={s.psy} aria-hidden="true" />
            <div className={s.remixPair} data-show="0.74 0.98"><figure className={s.remixGif} tabIndex={0} onMouseEnter={factOn} onFocus={factOn} onMouseLeave={factOff} onBlur={factOff} data-fact="Same dance, new song, whole new feeling. That was the whole experiment."><img src="/images/life-exe/ref/malayalam-dance.gif" alt="" /><figcaption>the dance</figcaption></figure><span className={s.remixPlus}>+</span><figure className={`${s.remixGif} ${s.remixGif2}`} tabIndex={0} onMouseEnter={factOn} onFocus={factOn} onMouseLeave={factOff} onBlur={factOff} data-fact="Sometimes Michael Jackson. Sometimes it even matched the beat."><img src="/images/life-exe/ref/mj-dance.webp" alt="" /><figcaption>the music</figcaption></figure></div>
            {fact && <p className={s.factBox} role="status"><b>fun fact</b>{fact}</p>}
            <div className={s.collageU}>
              {([["winamp", 55, 5, -6, 0.9, "Winamp + the visualiser = my first light show. Zero lights involved."], ["moviemaker", 76, 8, 5, 0.85, "Movie Maker: where Malayalam dance scenes met Michael Jackson. Nobody asked. I did it anyway."], ["yashica", 5, 28, -8, 0.75, "Yashica: point, shoot, and find out two weeks later."], ["kodak", 59, 24, 9, 0.7, "Kodak film. 36 shots. Every one of them counted."], ["k300i", 6, 58, -12, 0.75, "My own Sony Ericsson K300i. Got it after 10th standard, 2007. Felt like a CEO."], ["walkman", 20, 74, 7, 0.75, "Cassettes + a pencil to rewind them. The original loading screen."], ["cd-walkman", 37, 72, -5, 0.75, "CD Walkman rule no.1: do not walk. It skips."], ["headphones", 54, 70, 12, 0.7, "The orange foam ones. Every kid had them. I was every kid."]] as const).map(([k, x, y, r, z, fact], i) => (
                <span key={k} className={s.uObj} data-fact={fact} tabIndex={0} onMouseEnter={factOn} onFocus={factOn} onMouseLeave={factOff} onBlur={factOff} onClick={factOn} style={{ left: `${x}%`, top: `${y}%`, ["--r" as string]: `${r}deg`, ["--z" as string]: z, ["--i" as string]: i }}><img src={`/images/life-exe/ref/${k}.webp`} alt="" /></span>
              ))}
            </div>
            <h2 className={s.mixTitle} data-show="0.736 0.98" aria-label="Mix. Edit. Experiment. Repeat.">
              <span>Mix.</span><span>Edit.</span><span>Experiment.</span><span>Repeat.</span>
            </h2>
            <p className={`${s.say} ${s.sayUni}`} data-show="0.76 0.84">I swapped music in Malayalam movie dance scenes. <em>Sometimes Michael Jackson.</em> It worked. Mostly.</p>
            <div className={s.timeline} data-show="0.767 0.98" aria-hidden="true">
              <span className={s.tlLabel}>REMIX_A_MEMORY.wmv</span>
              <div className={s.tlTrack}><i /><i /><i /><i /><i /></div>
              <div className={s.tlTrack}><b /><b /><b /></div>
              <span className={s.playhead} />
            </div>
          </section>

        </div>
      </div>

      <Career />

      <section id="ai" className={s.aiSec} aria-label="Chapter 07: Imagination, unlocked">
        <span className={s.aiPatch}><Patch big="AI" small="NATIVE BUILDER" ribbon="POWER-UP" shape="rosette" tone="pink" tilt={-8} /></span>
        <span className={s.pixel}>07 · imagination, unlocked</span>
        <h2 className={s.aiTitle}>Ideas were never the problem.<br /><em>Hands were.</em></h2>
        <p className={s.aiLead}>For years I needed developers, animators, 3D folks and very patient friends to bring my ideas to life. They made me better. Now the tools have caught up, and I can build more of it myself. The taste and the curiosity? Still homemade.</p>
        <ol className={s.aiGrid}>
          {([
            ["/images/life-exe/polaroid-03.webp", "/images/life-exe/head-age-09.webp", "An old album photo", "a character that rides through this page"],
            ["/images/life-exe/ref/console.webp", "", "A cartridge-console memory", "Don't Pull Me, a game you can play", "/#play"],
            ["/images/life-exe/ref/moviemaker.webp", "/images/work/speedradio/hero-v2.webp", "Movie Maker experiments", "a video ad engine for SpeedRadio", "/work/speedradio"],
          ] as const).map(([a, b, from, to, href]) => (
            <li key={from} className={s.aiPair}>
              <span className={s.aiFrom}><img src={a} alt="" loading="lazy" /><i>{from}</i></span>
              <span className={s.aiArrow} aria-hidden="true">→</span>
              <span className={s.aiTo}>{b ? <img src={b} alt="" loading="lazy" /> : <b className={s.aiPlay}>▶ PLAY</b>}<i>{href ? <a href={href}>{to}</a> : to}</i></span>
            </li>
          ))}
        </ol>
        <p className={s.aiEnd}>This website? Yep. One of those experiments.</p>
      </section>
      {/* ───────── closing ───────── */}
      <section className={`${s.next} ${s.nextStatic}`} id="closing" aria-label="Same kid, bigger playground">
        <p className={s.pixel}>07 · no final level</p>
        <h2 className={s.closing}>Same kid.<br /><em>Bigger playground.</em></h2>
        <p className={s.closingSub}>The tools changed. The kid didn&apos;t. Thanks for scrolling all the way. Let&apos;s make something together.</p>
        <div className={s.actions}>
          <Link href="/work" className={s.btnPrimary}>Explore the work</Link>
          <button type="button" className={s.btnGhost} data-brewbot-perch onClick={() => window.dispatchEvent(new Event("open-coffee"))}>Talk with me ☕</button>
          <Link href="/" className={s.btnGhost}>Back to portfolio</Link>
          <button type="button" className={s.btnGhost} onClick={() => goTo(0)}>Replay ↺</button>
        </div>
      </section>

      {/* ───────── arcade HUD ───────── */}
      <nav className={s.controller} aria-label="Story Mode controls">
        <Link href="/" className={s.ctlIcon} aria-label="Exit to portfolio" title="Exit">✕</Link>
        <button type="button" className={s.ctlIcon} onClick={() => goTo(CHAPTERS[Math.max(0, chapter - 1)].at)} disabled={chapter === 0} aria-label="Previous chapter">◂</button>
        <div className={s.ctlInfo}>
          <span className={s.ctlChapter}>{CHAPTERS[chapter].id} · {CHAPTERS[chapter].name}</span>
          <span className={s.ctlBar}>
            <i style={{ width: `${(overall * 100).toFixed(1)}%` }} />
            {CHAPTERS.map((c) => <b key={c.id} style={{ left: `${Math.min(c.at, 1) * 52}%` }} />)}
          </span>
        </div>
        <button type="button" className={s.ctlIcon} onClick={() => goTo(CHAPTERS[Math.min(CHAPTERS.length - 1, chapter + 1)].at)} disabled={chapter === CHAPTERS.length - 1} aria-label="Next chapter">▸</button>
        <button type="button" className={s.ctlIcon} onClick={sound.toggle} aria-pressed={sound.on} aria-label={sound.on ? "Sound off" : "Sound on"} title="Sound">{sound.on ? "♪" : "♪̸"}</button>
        <button type="button" className={`${s.ctlIcon} ${s.ctlAlbum}`} onClick={() => setAlbumOpen(true)} aria-label={`Memory album, ${found.length} of ${STAMPS.length} found`} title="Memory album">
          ✉<span>{found.length}</span>
        </button>
        <button type="button" className={s.ctlIcon} onClick={() => setReadOpen(true)} aria-label="Reading mode" title="Read as text">Aa</button>
        <Link href="/work" className={s.ctlWork}>Work →</Link>
      </nav>

      {toast && (
        <div className={s.toast} role="status">
          <b>Memory found</b> {STAMPS.find((x) => x.id === toast)?.title}
        </div>
      )}

      {albumOpen && <Album found={found} onClose={() => setAlbumOpen(false)} />}

      {readOpen && (
        <div className={s.reader} role="dialog" aria-modal="true" aria-label="Story Mode as text">
          <div className={s.readerInner}>
            <button type="button" className={s.readerClose} onClick={() => setReadOpen(false)} autoFocus>Close ✕</button>
            <h2>Story Mode · The Curious Kid</h2>
            <h3>Growing up in Kerala</h3>
            <p>Before screens became my workplace, they were just another part of growing up. School, cartoons, cycling with friends, video games and the excitement of trying something new. My rides went from a BSA Mongoose BMX to a Hercules around 2005, and later a Kinetic Honda. I didn&apos;t know what design was. I was just curious.</p>
            <h3>Channel surfing</h3>
            <p>Cartoons after school on the Onida at home: SWAT Kats, Dexter&apos;s Laboratory, Tom and Jerry. Shaktimaan and Jai Hanuman. Malayalam cinema like Rajamanikyam. Games like Road Rash, Super Mario, Need for Speed: Most Wanted and GTA: Vice City.</p>
            <h3>The computer that changed everything</h3>
            <p>2004. An IBM PC came home. <em>Best day ever.</em> I didn&apos;t realise it then, but that computer would change the direction of my life. It wasn&apos;t just something I wanted to use. It was something I wanted to understand.</p>
            <h3>Mix. Edit. Experiment. Repeat.</h3>
            <p>I started experimenting with music and video. I would take dance sequences from old Malayalam movies and replace their music with English tracks, sometimes Michael Jackson. I wanted to see how different music could completely change the feeling of a scene.</p>
            <h3>Curiosity becomes a career</h3>
            <p>After 2004 I kept learning Photoshop and how systems work. In college I studied mechanical engineering, designed posters for our mech fests, and edited, directed and acted in short films. After college I got my own bike.</p>
            <p>In 2012 I started my first job at Phykon in Technopark as a social media marketing executive, building websites in WordPress, HTML and CSS, and learning how marketing, print and ads work. In 2013 I moved to Bangalore to join MRM McCann, handling social media account management and strategy for Intel India.</p>
            <p>Around 2013–14 I joined GDS, a healthcare startup that became my real college. I started in social media, moved into QA and led the QA team. QA taught me how users think, what they expect and where they get stuck. It is my base. Around 2016–17 I asked the CTO if I could design a new app. He said yes without a second thought. That was my first UI project: Photoshop, PNG exports and Marvel prototypes, and design became part of the process. I was one of the early Figma beta users and brought Figma in, and designed many products there until 2020.</p>
            <p>In 2020 I started my own company, Legendary Studios. It didn't go the way I hoped. At Logic Plum I came in for a freelance prototype of a B2B AI product; it was part of the pitch when the platform raised $5M, and I joined and built their product design team over two years. At Proicere Digital (then P2D) I spent 1.5 years building their India design team. Now at SpeedRadio, a social app for one-minute audio, I'm the primary designer: from abstract ideas to prototypes, user tests and shipped designs, plus a video ad engine for reels and a full brand revamp.</p>
            <h3>Imagination, unlocked</h3>
            <p>I always had ideas. Some needed more hands: developers, animators, 3D artists, friends and colleagues, and that collaboration shaped me. Now the tools have shortened the distance between an idea and a working thing. This website? Yep. One of those experiments.</p>            <p><em>Same kid. Bigger playground. The tools changed. The kid didn&apos;t. Thanks for scrolling all the way. Let&apos;s make something together.</em></p>
          </div>
        </div>
      )}
    </main>
  );
}
