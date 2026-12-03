/**
 * AudioManager — the site's single sound engine.
 *
 * Everything you hear is synthesised live with the Web Audio API: the startup
 * chime, the CRT, the whooshes, the cartoon pops and the adaptive music theme.
 * Nothing is sampled, so every sound is original and carries no licence.
 * Temporary-by-design: a composer can replace any voice later by swapping the
 * function in `SFX` or the layer in `Music` (see docs/AUDIO.md).
 *
 * Graph:
 *   music layers ─┐
 *   ambience ─────┼─► channel gains ─► master ─► compressor ─► out
 *   sfx voices ───┘            └─► reverb send ─┘
 *
 * Rules the brief asked for:
 * - muted by default; the AudioContext is created only inside a user gesture
 * - preference persisted locally; on return visits sound resumes on the
 *   visitor's first interaction, never on its own
 * - music state follows the active scene (set elsewhere with hysteresis);
 *   playback is never scrubbed by scroll and never restarts on a boundary
 * - SFX have cooldowns and a voice cap; hidden tabs fade to silence
 */

export type Channel = "master" | "music" | "ambience" | "sfx";
export type Scene = "opening" | "hero" | "story" | "work" | "playground" | "contact" | "none";
export type SfxName =
  | "click"
  | "power"
  | "crt"
  | "hdd"
  | "chime"
  | "rise"
  | "whoosh"
  | "digital"
  | "pop"
  | "blip"
  | "boing"
  | "shutter"
  | "pour"
  | "cup";

export type AudioState = {
  /** visitor wants sound (persisted) */
  enabled: boolean;
  /** context exists and is running */
  running: boolean;
  volumes: Record<Channel, number>;
  scene: Scene;
};

const PREF_KEY = "vrp-sound";
const VOL_KEY = "vrp-volumes";

const DEFAULT_VOLUMES: Record<Channel, number> = { master: 0.8, music: 0.55, ambience: 0.5, sfx: 0.7 };

type Layer = "pad" | "bass" | "arp" | "melody" | "drums";
type Amb = "hum" | "rain" | "room";

/** Music mix per scene — the theme evolves from nostalgia to confidence. */
const MIX: Record<Scene, Record<Layer, number> & { amb: Partial<Record<Amb, number>> }> = {
  opening: { pad: 0.5, bass: 0, arp: 0, melody: 0, drums: 0, amb: { hum: 0.55 } },
  hero: { pad: 0.42, bass: 0.6, arp: 0.32, melody: 0.5, drums: 0.5, amb: {} },
  story: { pad: 0.55, bass: 0.3, arp: 0, melody: 0.38, drums: 0, amb: { rain: 0.5 } },
  work: { pad: 0.38, bass: 0.35, arp: 0.14, melody: 0, drums: 0.22, amb: {} },
  playground: { pad: 0.3, bass: 0.5, arp: 0.5, melody: 0.45, drums: 0.6, amb: {} },
  contact: { pad: 0.55, bass: 0.18, arp: 0, melody: 0.42, drums: 0, amb: { room: 0.45 } },
  none: { pad: 0.3, bass: 0, arp: 0, melody: 0, drums: 0, amb: {} },
};

const COOLDOWN: Partial<Record<SfxName, number>> = {
  click: 50,
  pop: 70,
  blip: 70,
  boing: 160,
  whoosh: 400,
  rise: 900,
  digital: 600,
  chime: 2000,
  pour: 2500,
  cup: 800,
};

const MAX_VOICES = 10;

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// D major. Four bars: Dmaj9 · Bm9 · Gmaj7(#11) · Asus4→A
const CHORDS: number[][] = [
  [50, 57, 61, 64, 66], // D  A  C# E  F#
  [47, 54, 57, 61, 62], // B  F# A  C# D
  [43, 50, 54, 57, 61], // G  D  F# A  C#
  [45, 52, 57, 59, 62], // A  E  A  B  D  (sus)
];
const BASS = [38, 35, 31, 33];
// The recurring motif: [step(0–63), midi, length in 16ths]
const MOTIF: [number, number, number][] = [
  [0, 74, 3],
  [3, 76, 1],
  [4, 78, 4],
  [10, 81, 2],
  [12, 78, 4],
  [16, 76, 3],
  [19, 74, 1],
  [20, 71, 6],
  [28, 73, 2],
  [30, 74, 2],
  [32, 74, 3],
  [35, 76, 1],
  [36, 78, 4],
  [42, 83, 2],
  [44, 81, 4],
  [48, 78, 3],
  [51, 76, 1],
  [52, 74, 8],
  [62, 69, 2],
];

class Engine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private channels!: Record<Exclude<Channel, "master">, GainNode>;
  private reverb!: ConvolverNode;
  private reverbSend!: GainNode;
  private layers!: Record<Layer, GainNode>;
  private amb!: Record<Amb, GainNode>;
  private ambStarted = false;
  private noise: AudioBuffer | null = null;

  private state: AudioState = { enabled: false, running: false, volumes: { ...DEFAULT_VOLUMES }, scene: "none" };
  private listeners = new Set<() => void>();
  private lastPlayed = new Map<SfxName, number>();
  private voices = 0;
  private duck = 1;

  // music scheduler
  private bpm = 92;
  private step = 0;
  private nextTime = 0;
  private timer: number | null = null;
  private initialised = false;

  /* ---------------------------------------------------------------- state */
  getState = () => this.state;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private set(patch: Partial<AudioState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  /** Read persisted preference. Never creates an AudioContext. */
  init() {
    if (this.initialised || typeof window === "undefined") return;
    this.initialised = true;
    try {
      const pref = localStorage.getItem(PREF_KEY);
      const vols = localStorage.getItem(VOL_KEY);
      const volumes = vols ? { ...DEFAULT_VOLUMES, ...JSON.parse(vols) } : { ...DEFAULT_VOLUMES };
      this.set({ enabled: pref === "on", volumes });
    } catch {
      /* storage blocked → stay muted */
    }

    // Browsers only allow audio after a gesture. If the visitor chose sound on
    // a previous visit, resume on their first interaction here.
    const unlock = () => {
      if (this.state.enabled && !this.state.running) void this.start();
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock);

    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
        window.setTimeout(() => document.hidden && this.ctx?.suspend(), 400);
      } else if (this.state.enabled) {
        void this.ctx.resume().then(() => this.applyMaster());
      }
    });
  }

  /* ------------------------------------------------------------ lifecycle */
  /** Must be called from a user gesture (click / key). */
  async enable() {
    this.set({ enabled: true });
    this.persist();
    await this.start();
  }

  disable() {
    this.set({ enabled: false });
    this.persist();
    if (!this.ctx) return;
    const ctx = this.ctx;
    this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    window.setTimeout(() => {
      if (!this.state.enabled) {
        this.stopScheduler();
        void ctx.suspend();
        this.set({ running: false });
      }
    }, 600);
  }

  toggle() {
    return this.state.enabled ? this.disable() : this.enable();
  }

  setVolume(ch: Channel, v: number) {
    const volumes = { ...this.state.volumes, [ch]: Math.max(0, Math.min(1, v)) };
    this.set({ volumes });
    this.persist();
    if (!this.ctx) return;
    if (ch === "master") this.applyMaster();
    else this.channels[ch].gain.setTargetAtTime(volumes[ch], this.ctx.currentTime, 0.05);
  }

  /** Lower music + ambience while a project video plays (0–1). */
  setDuck(amount: number) {
    this.duck = 1 - Math.max(0, Math.min(1, amount));
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.channels.music.gain.setTargetAtTime(this.state.volumes.music * this.duck, t, 0.2);
    this.channels.ambience.gain.setTargetAtTime(this.state.volumes.ambience * this.duck, t, 0.2);
  }

  private persist() {
    try {
      localStorage.setItem(PREF_KEY, this.state.enabled ? "on" : "off");
      localStorage.setItem(VOL_KEY, JSON.stringify(this.state.volumes));
    } catch {
      /* ignore */
    }
  }

  private applyMaster() {
    if (!this.ctx) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(this.state.enabled ? this.state.volumes.master : 0, this.ctx.currentTime, 0.25);
  }

  private async start() {
    if (typeof window === "undefined") return;
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    try {
      await ctx.resume();
    } catch {
      return;
    }
    if (ctx.state !== "running") return;
    this.set({ running: true });
    this.applyMaster();
    this.startAmbience();
    this.applyScene(this.state.scene, 0.4);
    this.startScheduler();
  }

  private build() {
    const Ctor: typeof AudioContext =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor({ latencyHint: "interactive" });
    this.ctx = ctx;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.2;
    comp.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(comp);

    const ch = (v: number) => {
      const g = ctx.createGain();
      g.gain.value = v;
      g.connect(this.master);
      return g;
    };
    this.channels = {
      music: ch(this.state.volumes.music),
      ambience: ch(this.state.volumes.ambience),
      sfx: ch(this.state.volumes.sfx),
    };

    // Generated impulse response — a soft, warm room.
    this.reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.6);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.reverb.buffer = ir;
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.32;
    this.reverbSend.connect(this.reverb);
    this.reverb.connect(this.master);

    const layer = () => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(this.channels.music);
      g.connect(this.reverbSend);
      return g;
    };
    this.layers = { pad: layer(), bass: layer(), arp: layer(), melody: layer(), drums: layer() };

    const amb = () => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(this.channels.ambience);
      return g;
    };
    this.amb = { hum: amb(), rain: amb(), room: amb() };

    // 2s of white noise, reused by every noisy voice.
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noise = nb;
  }

  /* --------------------------------------------------------------- scenes */
  setScene(scene: Scene) {
    if (scene === this.state.scene) return;
    this.set({ scene });
    if (this.ctx && this.state.running) this.applyScene(scene, 1.6);
  }

  private applyScene(scene: Scene, fade: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const mix = MIX[scene];
    (Object.keys(this.layers) as Layer[]).forEach((k) => {
      this.layers[k].gain.cancelScheduledValues(t);
      this.layers[k].gain.setTargetAtTime(mix[k], t, fade / 3);
    });
    (Object.keys(this.amb) as Amb[]).forEach((k) => {
      this.amb[k].gain.cancelScheduledValues(t);
      this.amb[k].gain.setTargetAtTime(mix.amb[k] ?? 0, t, fade / 3);
    });
  }

  /* ------------------------------------------------------------- ambience */
  private startAmbience() {
    if (this.ambStarted || !this.ctx || !this.noise) return;
    this.ambStarted = true;
    const ctx = this.ctx;

    // CRT / mains hum — 50 Hz (Kerala's mains) plus a whisper of flyback.
    [50, 100, 150].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = [0.05, 0.025, 0.012][i];
      o.connect(g).connect(this.amb.hum);
      o.start();
    });
    const whine = ctx.createOscillator();
    whine.frequency.value = 7850;
    const wg = ctx.createGain();
    wg.gain.value = 0.0025;
    whine.connect(wg).connect(this.amb.hum);
    whine.start();

    // Monsoon rain — band-limited noise with a slow, uneven swell.
    const rain = ctx.createBufferSource();
    rain.buffer = this.noise;
    rain.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 500;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 5200;
    const rg = ctx.createGain();
    rg.gain.value = 0.16;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 0.05;
    lfo.connect(lfoG).connect(rg.gain);
    rain.connect(hp).connect(lp).connect(rg).connect(this.amb.rain);
    rain.start();
    lfo.start();

    // Room tone for the coffee ending — soft brown-ish noise.
    const room = ctx.createBufferSource();
    room.buffer = this.noise;
    room.loop = true;
    room.playbackRate.value = 0.5;
    const rlp = ctx.createBiquadFilter();
    rlp.type = "lowpass";
    rlp.frequency.value = 420;
    const roomG = ctx.createGain();
    roomG.gain.value = 0.2;
    room.connect(rlp).connect(roomG).connect(this.amb.room);
    room.start();
  }

  /* ---------------------------------------------------------------- music */
  private startScheduler() {
    if (this.timer !== null || !this.ctx) return;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.timer = window.setInterval(this.tick, 25);
  }

  private stopScheduler() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  private tick = () => {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const spb = 60 / this.bpm / 4; // seconds per 16th
    while (this.nextTime < ctx.currentTime + 0.12) {
      this.schedule(this.step, this.nextTime, spb);
      this.nextTime += spb;
      this.step = (this.step + 1) % 64;
    }
  };

  private on(layer: Layer) {
    return MIX[this.state.scene][layer] > 0.01 || this.layers[layer].gain.value > 0.01;
  }

  private schedule(step: number, t: number, spb: number) {
    const bar = Math.floor(step / 16);
    const s = step % 16;
    const chord = CHORDS[bar];

    if (s === 0 && this.on("pad")) chord.slice(0, 4).forEach((n) => this.pad(n, t, spb * 16));
    if (this.on("bass") && (s === 0 || s === 6 || s === 10)) this.bass(BASS[bar] + (s === 10 ? 12 : 0), t, spb * (s === 0 ? 5 : 3));
    if (this.on("arp") && s % 2 === 0) this.arp(chord[(s / 2) % chord.length] + 12, t);
    if (this.on("melody")) {
      for (const [st, n, len] of MOTIF) if (st === step) this.lead(n, t, spb * len);
    }
    if (this.on("drums")) {
      if (s === 0 || s === 8 || (s === 11 && bar % 2 === 1)) this.kick(t);
      if (s === 4 || s === 12) this.snare(t);
      if (s % 2 === 0) this.hat(t, s % 4 === 2 ? 0.5 : 0.28);
    }
  }

  private env(g: GainNode, t: number, a: number, peak: number, dur: number, r: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + Math.max(a, dur - r));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
  }

  private pad(n: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1100;
    const g = ctx.createGain();
    this.env(g, t, 0.9, 0.05, dur, 1.4);
    [-7, 7].forEach((det) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = midi(n);
      o.detune.value = det;
      o.connect(f);
      o.start(t);
      o.stop(t + dur + 1.6);
    });
    f.connect(g).connect(this.layers.pad);
  }

  private bass(n: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = midi(n);
    const g = ctx.createGain();
    this.env(g, t, 0.01, 0.32, dur * 0.8, 0.12);
    o.connect(g).connect(this.layers.bass);
    o.start(t);
    o.stop(t + dur + 0.3);
  }

  private arp(n: number, t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "square";
    o.frequency.value = midi(n);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 2200;
    const g = ctx.createGain();
    this.env(g, t, 0.004, 0.06, 0.06, 0.08);
    o.connect(f).connect(g).connect(this.layers.arp);
    o.start(t);
    o.stop(t + 0.2);
  }

  private lead(n: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = midi(n);
    const vib = ctx.createOscillator();
    vib.frequency.value = 5.2;
    const vg = ctx.createGain();
    vg.gain.value = 3;
    vib.connect(vg).connect(o.detune);
    const g = ctx.createGain();
    this.env(g, t, 0.02, 0.16, dur, 0.25);
    o.connect(g).connect(this.layers.melody);
    o.start(t);
    vib.start(t);
    o.stop(t + dur + 0.4);
    vib.stop(t + dur + 0.4);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    const g = ctx.createGain();
    this.env(g, t, 0.003, 0.5, 0.05, 0.14);
    o.connect(g).connect(this.layers.drums);
    o.start(t);
    o.stop(t + 0.3);
  }

  private noiseVoice(t: number, dur: number, type: BiquadFilterType, freq: number, peak: number, out: AudioNode, q = 1) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    this.env(g, t, 0.002, peak, dur * 0.3, dur * 0.7);
    src.connect(f).connect(g).connect(out);
    src.start(t, Math.random() * Math.max(0, 1.9 - dur));
    src.stop(t + dur + 0.1);
    return { src, f, g };
  }

  private snare(t: number) {
    this.noiseVoice(t, 0.14, "bandpass", 1900, 0.22, this.layers.drums, 0.8);
  }

  private hat(t: number, v: number) {
    this.noiseVoice(t, 0.035, "highpass", 7500, 0.08 * v, this.layers.drums);
  }

  /* ------------------------------------------------------------------ SFX */
  sfx(name: SfxName) {
    const ctx = this.ctx;
    if (!ctx || !this.state.enabled || ctx.state !== "running") return;
    const now = performance.now();
    const cd = COOLDOWN[name] ?? 60;
    if (now - (this.lastPlayed.get(name) ?? 0) < cd) return;
    if (this.voices >= MAX_VOICES) return;
    this.lastPlayed.set(name, now);
    this.voices++;
    window.setTimeout(() => (this.voices = Math.max(0, this.voices - 1)), 900);
    this.SFX[name](ctx.currentTime + 0.005);
  }

  /** The opening startup choreography — power, CRT, drive, chime. */
  startup() {
    if (!this.ctx || !this.state.running) return;
    this.sfx("power");
    window.setTimeout(() => this.sfx("crt"), 160);
    window.setTimeout(() => this.sfx("hdd"), 520);
    window.setTimeout(() => this.sfx("chime"), 1350);
  }

  private tone(t: number, type: OscillatorType, f0: number, f1: number, dur: number, peak: number, wet = 0) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    this.env(g, t, 0.004, peak, dur * 0.35, dur * 0.65);
    o.connect(g).connect(this.channels.sfx);
    if (wet) {
      const s = ctx.createGain();
      s.gain.value = wet;
      g.connect(s).connect(this.reverbSend);
    }
    o.start(t);
    o.stop(t + dur + 0.1);
    return o;
  }

  private SFX: Record<SfxName, (t: number) => void> = {
    click: (t) => {
      this.noiseVoice(t, 0.018, "highpass", 2500, 0.35, this.channels.sfx);
      this.tone(t, "sine", 1900, 1900, 0.025, 0.08);
    },
    power: (t) => {
      this.noiseVoice(t, 0.03, "highpass", 1800, 0.5, this.channels.sfx);
      this.tone(t + 0.01, "sine", 95, 42, 0.18, 0.6);
    },
    crt: (t) => {
      // degauss thunk + static burst + the high flyback whine settling in
      this.tone(t, "sine", 62, 38, 0.55, 0.35);
      this.noiseVoice(t + 0.02, 0.35, "bandpass", 3200, 0.18, this.channels.sfx, 0.7);
      const o = this.tone(t + 0.05, "sine", 7850, 7850, 1.3, 0.012);
      o.detune.setValueAtTime(-80, t + 0.05);
      o.detune.linearRampToValueAtTime(0, t + 0.6);
    },
    hdd: (t) => {
      for (let i = 0; i < 9; i++) {
        this.noiseVoice(t + i * 0.08 + Math.random() * 0.05, 0.02, "bandpass", 1600 + Math.random() * 1800, 0.22, this.channels.sfx, 4);
      }
      this.tone(t, "sine", 118, 122, 0.9, 0.03);
    },
    chime: (t) => {
      // An original four-note rise that resolves — the site's sonic logo.
      const notes = [62, 69, 78, 76, 74];
      notes.forEach((n, i) => {
        const at = t + i * 0.11 + (i === 4 ? 0.12 : 0);
        this.tone(at, "sine", midi(n), midi(n), 2.4, 0.11, 0.5);
        this.tone(at, "triangle", midi(n + 12), midi(n + 12), 1.1, 0.025, 0.5);
      });
      this.tone(t, "sine", midi(38), midi(38), 2.6, 0.1, 0.3);
    },
    rise: (t) => {
      const v = this.noiseVoice(t, 1.3, "bandpass", 300, 0.0001, this.channels.sfx, 1.6);
      v.f.frequency.exponentialRampToValueAtTime(2600, t + 1.2);
      v.g.gain.cancelScheduledValues(t);
      v.g.gain.setValueAtTime(0.0001, t);
      v.g.gain.exponentialRampToValueAtTime(0.2, t + 1.0);
      v.g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
      this.tone(t, "sine", 180, 520, 1.25, 0.05, 0.3);
    },
    whoosh: (t) => {
      const ctx = this.ctx!;
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 1.1;
      f.frequency.setValueAtTime(500, t);
      f.frequency.exponentialRampToValueAtTime(3200, t + 0.32);
      f.frequency.exponentialRampToValueAtTime(380, t + 0.75);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.34, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      const pan = ctx.createStereoPanner();
      pan.pan.setValueAtTime(-0.6, t);
      pan.pan.linearRampToValueAtTime(0.6, t + 0.75);
      src.connect(f).connect(g).connect(pan).connect(this.channels.sfx);
      g.connect(this.reverbSend);
      src.start(t);
      src.stop(t + 0.9);
    },
    digital: (t) => {
      for (let i = 0; i < 12; i++) {
        const n = 72 + [0, 7, 12, 4, 9, 16, 2, 11, 14, 5, 19, 24][i];
        this.tone(t + i * 0.034, "square", midi(n), midi(n), 0.03, 0.035);
      }
      this.noiseVoice(t, 0.45, "highpass", 5000, 0.05, this.channels.sfx);
    },
    pop: (t) => this.tone(t, "sine", 520, 1250, 0.09, 0.22),
    blip: (t) => {
      this.tone(t, "square", 880, 880, 0.05, 0.05);
      this.tone(t + 0.05, "square", 1320, 1320, 0.07, 0.05);
    },
    boing: (t) => {
      const o = this.tone(t, "sine", 260, 170, 0.42, 0.2);
      const lfo = this.ctx!.createOscillator();
      lfo.frequency.value = 14;
      const lg = this.ctx!.createGain();
      lg.gain.setValueAtTime(60, t);
      lg.gain.exponentialRampToValueAtTime(1, t + 0.4);
      lfo.connect(lg).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + 0.5);
    },
    shutter: (t) => {
      this.noiseVoice(t, 0.025, "highpass", 3000, 0.4, this.channels.sfx);
      this.noiseVoice(t + 0.07, 0.04, "bandpass", 1400, 0.3, this.channels.sfx, 2);
    },
    pour: (t) => {
      const v = this.noiseVoice(t, 1.7, "lowpass", 900, 0.0001, this.channels.sfx, 3);
      v.g.gain.cancelScheduledValues(t);
      v.g.gain.setValueAtTime(0.0001, t);
      v.g.gain.exponentialRampToValueAtTime(0.18, t + 0.25);
      v.g.gain.setValueAtTime(0.18, t + 1.3);
      v.g.gain.exponentialRampToValueAtTime(0.0001, t + 1.75);
      v.f.frequency.setValueAtTime(700, t);
      v.f.frequency.linearRampToValueAtTime(1500, t + 1.6); // pitch rises as the glass fills
      for (let i = 0; i < 7; i++) this.tone(t + 0.3 + Math.random() * 1.2, "sine", 700 + Math.random() * 600, 1400, 0.05, 0.02);
    },
    cup: (t) => {
      this.tone(t, "sine", 1180, 1180, 0.5, 0.06, 0.4);
      this.tone(t, "sine", 2950, 2950, 0.3, 0.025, 0.4);
      this.tone(t, "sine", 160, 90, 0.08, 0.25);
    },
  };
}

/** Singleton — import { audio } anywhere on the client. */
export const audio = new Engine();
