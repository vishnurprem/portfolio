"use client";

import { useCallback, useMemo, useRef, useState } from "react";

/** Tiny synthesised sound set (Web Audio, no files). Off by default; the visitor turns it on. */
type Cue = "start" | "blip" | "channel" | "whoosh";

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
  }, []);

  const toggle = useCallback(() => {
    setOn((v) => {
      onRef.current = !v;
      if (!v) { ctx.current ??= new AudioContext(); void ctx.current.resume(); }
      return !v;
    });
  }, []);

  return useMemo(() => ({ on, play, toggle }), [on, play, toggle]);
}
