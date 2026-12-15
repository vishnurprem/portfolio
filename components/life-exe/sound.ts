"use client";

import { useCallback, useMemo, useRef, useState } from "react";

/** Tiny synthesised sound set (Web Audio, no files). Off by default; the visitor turns it on. */
type Cue = "start" | "blip" | "channel" | "whoosh" | "tune0" | "tune1" | "tune2" | "tune3";
// original little themes per channel (not taken from any show): cartoon bounce, heroic fanfare, filmy strings, 8-bit run
const TUNES: [number, number][][] = [
  [[523, .12], [659, .12], [784, .12], [659, .12], [880, .24], [784, .12], [659, .12], [523, .36], [587, .12], [698, .12], [880, .24], [784, .48]],
  [[392, .3], [392, .1], [523, .4], [659, .3], [587, .15], [523, .15], [784, .6], [659, .2], [784, .2], [1047, .8]],
  [[440, .4], [494, .2], [523, .4], [587, .2], [659, .6], [587, .2], [523, .2], [494, .4], [440, .8]],
  [[330, .1], [392, .1], [523, .1], [659, .1], [784, .1], [659, .1], [784, .2], [1047, .1], [988, .1], [880, .1], [784, .3], [659, .1], [784, .5]],
];

export function useSound() {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const onRef = useRef(false);

  const play = useCallback((cue: Cue) => {
    if (!onRef.current) return;
    const ac = (ctx.current ??= new AudioContext());
    const t = ac.currentTime;
    const out = ac.createGain();
    out.connect(ac.destination);
    out.gain.value = 0.12;
    const tone = (f: number, at: number, d: number, type: OscillatorType = "square") => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t + at);
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(1, t + at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
      o.connect(g).connect(out); o.start(t + at); o.stop(t + at + d + 0.02);
    };
    const noise = (d: number, from: number, to: number) => {
      const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = b; f.type = "bandpass"; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      src.connect(f).connect(g).connect(out); src.start(t);
    };
    if (cue === "start") [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.14));
    if (cue === "blip") tone(880, 0, 0.08);
    if (cue === "channel") noise(0.18, 3000, 1500);
    if (cue === "whoosh") noise(1.2, 200, 4000);
    if (cue.startsWith("tune")) {
      const seq = TUNES[Number(cue[4])]; let at = 0;
      for (let r = 0; r < 2; r++) for (const [f, d] of seq) { tone(f, at, d * .9, cue === "tune2" ? "triangle" : "square"); tone(f / 2, at, d * .9, "triangle"); at += d; }
    }
  }, []);

  const toggle = useCallback(() => {
    const next = !onRef.current;
    onRef.current = next;
    if (next) { ctx.current ??= new AudioContext(); void ctx.current.resume(); }
    setOn(next);
  }, []);

  return useMemo(() => ({ on, play, toggle }), [on, play, toggle]);
}
