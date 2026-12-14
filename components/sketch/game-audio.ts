/**
 * Sound for "Don't Pull Me": every effect and the chiptune loop are synthesised with Web Audio,
 * so there are no audio files and nothing to license. Nothing plays until the player presses
 * "Let's play" (browsers require a gesture anyway).
 */
const MUTE_KEY = "vrp-dont-pull-me-muted-v1";

// a C-major-ish arcade loop: bass + lead, 16 steps per bar, 4 bars (MIDI notes, 0 = rest)
const BASS = [36, 0, 36, 0, 43, 0, 36, 0, 41, 0, 41, 0, 43, 0, 43, 0, 33, 0, 33, 0, 40, 0, 33, 0, 41, 0, 41, 0, 43, 0, 47, 0];
const LEAD = [
  72, 0, 76, 79, 0, 76, 0, 72, 77, 0, 76, 0, 74, 0, 0, 0,
  69, 0, 72, 76, 0, 72, 0, 69, 77, 0, 79, 0, 74, 0, 71, 0,
];
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

export class GameAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private music!: GainNode;
  private noise!: AudioBuffer;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private nextAt = 0;
  private tempo = 1;
  private streak = 0;
  private streakAt = 0;
  muted = false;

  constructor() {
    try { this.muted = localStorage.getItem(MUTE_KEY) === "1"; } catch { /* private mode */ }
  }

  /** Call from a click: creates/resumes the audio context. */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : .55; this.master.connect(ctx.destination);
      this.sfx = ctx.createGain(); this.sfx.gain.value = .8; this.sfx.connect(this.master);
      this.music = ctx.createGain(); this.music.gain.value = .22; this.music.connect(this.master);
      this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  setMuted(m: boolean) {
    this.muted = m;
    try { localStorage.setItem(MUTE_KEY, m ? "1" : "0"); } catch { /* ignore */ }
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : .55, this.ctx.currentTime, .03);
  }

  private tone(freq: number, dur: number, { type = "square" as OscillatorType, vol = .3, at = 0, slide = 0, out = this.sfx } = {}) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  }

  private hiss(dur: number, { vol = .3, at = 0, freq = 1800, q = 1, type = "bandpass" as BiquadFilterType } = {}) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfx); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }

  /** Doodle smashed: a pop that climbs with a quick streak. */
  pop() {
    const now = performance.now();
    this.streak = now - this.streakAt < 1200 ? Math.min(this.streak + 1, 8) : 0; this.streakAt = now;
    const f = hz(72 + [0, 2, 4, 5, 7, 9, 11, 12, 14][this.streak]);
    this.tone(f, .12, { type: "square", vol: .22, slide: 1.6 });
    this.hiss(.05, { vol: .15, freq: 3000 });
  }

  /** Name chip broken: a stony crack, then a little patter of grit. */
  crack() {
    this.hiss(.09, { vol: .45, freq: 900 + Math.random() * 500, q: 3 });
    this.tone(140 + Math.random() * 40, .1, { type: "triangle", vol: .3, slide: .5 });
    for (let i = 0; i < 3; i++) this.hiss(.03, { vol: .12, at: .12 + i * .07 + Math.random() * .03, freq: 2500, q: 4 });
  }

  /** Whole name gone. */
  fanfare() {
    [72, 76, 79, 84].forEach((m, i) => this.tone(hz(m), i === 3 ? .5 : .13, { vol: .25, at: i * .1 }));
    this.tone(hz(60), .6, { type: "triangle", vol: .3, at: .3 });
  }

  /** Countdown beep; `go` is the higher final one. */
  beep(go = false) { this.tone(go ? 1046 : 523, go ? .3 : .12, { vol: .2 }); }

  /** String snaps, then a sad descending wah-wah. */
  gameOver() {
    this.stopMusic();
    this.hiss(.18, { vol: .5, freq: 4000, q: .7, type: "highpass" });
    this.tone(900, .15, { type: "sawtooth", vol: .18, slide: .25 });
    [67, 66, 65].forEach((m, i) => this.tone(hz(m), .3, { type: "triangle", vol: .28, at: .35 + i * .32, slide: .97 }));
    this.tone(hz(64), .8, { type: "triangle", vol: .28, at: 1.31, slide: .9 });
  }

  /** Score saved. */
  coin() { this.tone(hz(83), .08, { vol: .2 }); this.tone(hz(88), .35, { vol: .2, at: .08 }); }

  /** Level up nudges the loop faster (1 = base). */
  setTempo(level: number) { this.tempo = Math.min(1.35, 1 + (level - 1) * .06); }

  startMusic() {
    const c = this.ctx; if (!c || this.timer) return;
    this.step = 0; this.nextAt = c.currentTime + .05;
    // look-ahead scheduler: steady even if a frame stutters
    this.timer = setInterval(() => {
      while (this.nextAt < c.currentTime + .15) {
        const i = this.step % 32, b = BASS[i], l = LEAD[i], len = .125 / this.tempo, at = this.nextAt - c.currentTime;
        if (b) this.tone(hz(b), len * 1.8, { type: "triangle", vol: .5, at, out: this.music });
        if (l) this.tone(hz(l), len * .9, { type: "square", vol: .16, at, out: this.music });
        if (i % 4 === 0) this.hissMusic(at, .05, .12); // hat
        if (i % 8 === 4) this.hissMusic(at, .1, .2); // snare
        this.step++; this.nextAt += len;
      }
    }, 40);
  }

  private hissMusic(at: number, dur: number, vol: number) {
    const c = this.ctx!; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = "highpass"; f.frequency.value = 5000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.music); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }

  stopMusic() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }

  close() { this.stopMusic(); void this.ctx?.close(); this.ctx = null; }
}
