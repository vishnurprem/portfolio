"use client";

import { useEffect, useRef, useState } from "react";
import s from "./audio-demo.module.css";

/**
 * SpeedRadio's audio continuity rules, playable.
 * The sound is synthetic: speech-like tones generated in the browser, so no real
 * clip, creator or staging audio is published. Nothing plays until pressed.
 */

type Clip = { title: string; station: string; base: number; dur: number; seed: number; hue: string };

const CLIPS: Clip[] = [
  { title: "What makes a morning routine work?", station: "Better Habits", base: 132, dur: 9, seed: 1, hue: "#ea1c25" },
  { title: "The ten-minute walk rule", station: "Better Habits", base: 196, dur: 7, seed: 2, hue: "#09d1c7" },
  { title: "Why I stopped snoozing", station: "Better Habits", base: 165, dur: 7, seed: 3, hue: "#fedd01" },
];
/** the clip a rejected design would have started on the profile, on top of the feed */
const SHEET_CLIP: Clip = { title: "A second player", station: "Sheet", base: 240, dur: 7, seed: 4, hue: "#888" };

type Screen = "home" | "profile";
type Mode = "rules" | "rejected";

/** Render a speech-like buffer: a few harmonics, a wandering pitch, syllables and word gaps. */
function makeVoice(ctx: BaseAudioContext, c: Clip) {
  const rate = 22050;
  const n = Math.floor(c.dur * rate);
  const buf = ctx.createBuffer(1, n, rate);
  const d = buf.getChannelData(0);
  let phase = 0;
  let r = c.seed * 9301;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  // syllable plan: [start, length] pairs with short gaps between words
  const syl: [number, number][] = [];
  for (let t = 0.15; t < c.dur - 0.3; ) {
    const len = 0.12 + rnd() * 0.16;
    syl.push([t, len]);
    t += len + (rnd() < 0.22 ? 0.28 + rnd() * 0.25 : 0.03 + rnd() * 0.05);
  }
  let si = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    while (si < syl.length - 1 && t > syl[si][0] + syl[si][1]) si++;
    const [st, len] = syl[si];
    const u = (t - st) / len;
    const env = u >= 0 && u <= 1 ? Math.sin(Math.PI * u) ** 1.6 : 0;
    const f = c.base * (1 + 0.1 * Math.sin(2 * Math.PI * 0.6 * t + c.seed) + 0.05 * Math.sin(2 * Math.PI * 3.1 * t));
    phase += (2 * Math.PI * f) / rate;
    let v = 0;
    for (let k = 1; k <= 6; k++) v += Math.sin(k * phase) * (k === 2 || k === 3 ? 0.55 : 0.35) / k;
    d[i] = v * env * 0.5;
  }
  return buf;
}

export function AudioDemo() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<Mode>("rules");
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0); // which clip is the active source
  const [layered, setLayered] = useState(false);
  const [progress, setProgress] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  const ctx = useRef<AudioContext | null>(null);
  const bufs = useRef<AudioBuffer[]>([]);
  const sheetBuf = useRef<AudioBuffer | null>(null);
  const src = useRef<AudioBufferSourceNode | null>(null);
  const extra = useRef<AudioBufferSourceNode | null>(null);
  const startedAt = useRef(0);
  const offset = useRef(0);
  const curRef = useRef(0);
  const screenRef = useRef<Screen>("home");
  const feedPos = useRef(0);

  const say = (m: string) => setLog((l) => [m, ...l].slice(0, 4));

  const ensure = async () => {
    if (!ctx.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx.current = new AC();
      bufs.current = CLIPS.map((c) => makeVoice(ctx.current!, c));
      sheetBuf.current = makeVoice(ctx.current, SHEET_CLIP);
    }
    if (ctx.current.state === "suspended") await ctx.current.resume();
    return ctx.current;
  };

  const out = (a: AudioContext, gain: number) => {
    const g = a.createGain();
    g.gain.value = gain;
    g.connect(a.destination);
    return g;
  };

  const position = () => (ctx.current && src.current ? offset.current + (ctx.current.currentTime - startedAt.current) : offset.current);

  const stopMain = () => {
    if (src.current) {
      src.current.onended = null;
      try { src.current.stop(); } catch {}
      src.current.disconnect();
      src.current = null;
    }
  };
  const stopExtra = () => {
    if (extra.current) {
      try { extra.current.stop(); } catch {}
      extra.current.disconnect();
      extra.current = null;
      setLayered(false);
    }
  };

  /** Start clip i from `at` seconds. Loops only on Home, full screen. */
  const start = (a: AudioContext, i: number, at: number) => {
    stopMain();
    const b = bufs.current[i];
    const node = a.createBufferSource();
    node.buffer = b;
    node.loop = screenRef.current === "home" && i === 0;
    node.connect(out(a, 0.22));
    const off = at % b.duration;
    node.start(0, off);
    startedAt.current = a.currentTime;
    offset.current = off;
    src.current = node;
    curRef.current = i;
    setCur(i);
    node.onended = () => {
      // the rule for the mini player: a finished clip advances to the next one
      if (src.current !== node) return;
      if (i === 0) feedPos.current = 0;
      const next = (i + 1) % CLIPS.length;
      say(`Clip ${i + 1} ended in the mini player, so clip ${next + 1} plays next.`);
      start(a, next, 0);
    };
  };

  const togglePlay = async () => {
    const a = await ensure();
    if (playing) {
      offset.current = position();
      if (curRef.current === 0) feedPos.current = offset.current;
      stopMain();
      stopExtra();
      setPlaying(false);
      say("Paused. Nothing will start by itself until you press play.");
    } else {
      const at = curRef.current === 0 ? feedPos.current : offset.current;
      start(a, curRef.current, at);
      setPlaying(true);
      say(screenRef.current === "home" ? "Playing the feed clip. Full screen, it loops until you swipe." : `Playing clip ${curRef.current + 1} in the mini player.`);
    }
  };

  const openProfile = async () => {
    if (screenRef.current === "profile") return;
    screenRef.current = "profile";
    setScreen("profile");
    if (!playing) {
      say("Opened the profile. You'd paused, so it stays quiet.");
      return;
    }
    if (src.current) src.current.loop = false; // the same sound keeps going, but now advances when it ends
    if (mode === "rejected") {
      const a = await ensure();
      const node = a.createBufferSource();
      node.buffer = sheetBuf.current!;
      node.loop = true;
      node.connect(out(a, 0.22));
      node.start();
      extra.current = node;
      setLayered(true);
      say("Rejected version: the sheet starts its own player. Two voices at once.");
    } else {
      say("Opened the profile. The clip you were hearing moved into the mini player, uninterrupted.");
    }
  };

  const backHome = async () => {
    if (screenRef.current === "home") return;
    screenRef.current = "home";
    setScreen("home");
    stopExtra();
    if (!playing) {
      say("Back on Home, still paused.");
      return;
    }
    const a = await ensure();
    if (curRef.current === 0 && src.current) {
      src.current.loop = true;
      say("Back on Home. The feed clip never stopped, and loops again full screen.");
    } else {
      start(a, 0, feedPos.current);
      say("Back on Home. The feed clip picks up where it stopped.");
    }
  };

  // progress bar while playing
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const b = bufs.current[curRef.current];
      if (b) setProgress((position() % b.duration) / b.duration);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, cur]);

  // stop everything when the demo leaves the page or the tab is hidden
  useEffect(() => {
    const hide = () => {
      if (document.hidden && src.current) {
        offset.current = position();
        stopMain();
        stopExtra();
        setPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stopMain();
      stopExtra();
      ctx.current?.close();
    };
  }, []);

  const clip = CLIPS[cur];

  return (
    <figure className={s.demo} data-reveal>
      <div className={s.head}>
        <p className={s.badge}>Try it · synthetic audio</p>
        <p className={s.sub}>Speech-like tones generated in your browser stand in for real clips. Use headphones or low volume.</p>
      </div>

      <div className={s.body}>
        <div className={s.phone} data-screen={screen} aria-hidden="true">
          {screen === "home" ? (
            <div className={s.feed} style={{ ["--hue" as string]: CLIPS[0].hue }}>
              <span className={s.station}>{CLIPS[0].station}</span>
              <span className={s.clipTitle}>{CLIPS[0].title}</span>
              <span className={s.card}>
                <span className={s.eq} data-on={playing && cur === 0}>
                  <i /><i /><i /><i /><i />
                </span>
                <span className={s.lines}>
                  <i /><i /><i />
                </span>
              </span>
              <span className={s.bar}><i style={{ width: `${cur === 0 ? progress * 100 : 0}%` }} /></span>
            </div>
          ) : (
            <div className={s.profile}>
              <span className={s.avatar} />
              <span className={s.pName}>{CLIPS[0].station}</span>
              <span className={s.pList}>
                {CLIPS.map((c2, i) => (
                  <span key={c2.title} data-on={i === cur}>{i + 1}. {c2.title}</span>
                ))}
              </span>
              {layered && <span className={s.sheet}>Sheet player ▶</span>}
              <span className={s.mini} style={{ ["--hue" as string]: clip.hue }}>
                <span className={s.eq} data-on={playing}>
                  <i /><i /><i />
                </span>
                <span className={s.miniTitle}>{clip.title}</span>
                <span className={s.miniBar}><i style={{ width: `${progress * 100}%` }} /></span>
              </span>
            </div>
          )}
        </div>

        <div className={s.panel}>
          <div className={s.controls}>
            <button type="button" className={s.btn} onClick={togglePlay} aria-pressed={playing}>
              {playing ? "❚❚ Pause" : "▶ Play"}
            </button>
            <button type="button" className={s.btn} onClick={openProfile} disabled={screen === "profile"}>
              Open the profile
            </button>
            <button type="button" className={s.btn} onClick={backHome} disabled={screen === "home"}>
              ← Back to Home
            </button>
          </div>

          <fieldset className={s.mode}>
            <legend>Version</legend>
            <label>
              <input type="radio" name="audio-mode" checked={mode === "rules"} onChange={() => { setMode("rules"); stopExtra(); }} /> The rules I wrote
            </label>
            <label>
              <input type="radio" name="audio-mode" checked={mode === "rejected"} onChange={() => setMode("rejected")} /> Rejected: a sheet with its own player
            </label>
          </fieldset>

          <p className={s.now}>
            <span>Now hearing</span>
            <strong>
              {playing ? `Clip ${cur + 1}${layered ? " + a second player" : ""}` : "Nothing (paused)"}
            </strong>
            <span>{screen === "home" ? "Home, full screen" : "Profile, mini player"}</span>
          </p>

          <ol className={s.log} aria-live="polite" aria-label="What just happened">
            {log.length === 0 ? <li>Press play, then open the profile and come back.</li> : log.map((m, i) => <li key={`${i}-${m}`}>{m}</li>)}
          </ol>
        </div>
      </div>
    </figure>
  );
}
