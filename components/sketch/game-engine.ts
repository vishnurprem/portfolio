/** Local-only arcade simulation. Coordinates are CSS pixels, independent of rendering. */
export type Point = { x: number; y: number };
/** gold: a colour doodle, worth more; they start turning up from level 3.
 *  face: one of Vishnu's sketched heads (an expression frame); hp hits to break, the first one cracks it. */
export type Target = Point & { id: number; vx: number; vy: number; r: number; shape: string; warning: number; gold?: boolean; face?: number; hp?: number; immune?: number };
/** expressions in /images/vishnu-expressions.png (4 x 2): cheeky ones for a fresh head, cross once it's cracked */
export const HEAD_FACES = [0, 1, 2], HEAD_CRACKED_FACE = 5;
export type Particle = Point & { vx: number; vy: number; life: number; text?: string };
/** A chip of the name breaking off: it tumbles down like rock. ox/oy is its place inside its region. */
export type Debris = Point & { vx: number; vy: number; rot: number; vr: number; life: number; w: number; h: number; ox: number; oy: number; region: "logo" | "hi" };
export type Cell = { x: number; y: number; w: number; h: number; ox: number; oy: number; region: "logo" | "hi" };

/** The name breaks a chip at a time: "Vishnu prem" is 8 x 5 chips, "hi, I'm" is 4. */
export const LOGO_COLS = 8, LOGO_ROWS = 5, HI_COLS = 4;
export const NAME_CHIPS = LOGO_COLS * LOGO_ROWS + HI_COLS;
export const DOODLE_POINTS = 10, GOLD_POINTS = 25, HEAD_POINTS = 40, CHIP_POINTS = 15, NAME_BONUS = 150;
/** Colour doodles appear from this level, roughly one spawn in five. */
export const GOLD_FROM_LEVEL = 3, GOLD_CHANCE = .22;
/** Heads appear from this level; they're bigger and take two hits. */
export const HEAD_FROM_LEVEL = 2, HEAD_CHANCE = .12, HEAD_HP = 2, HEAD_SCALE = 1.7;
/** One chip per hit: the card has to be thrown (not held) and moving, and chips can't break faster than this. */
export const CHIP_COOLDOWN = .22;
const CHIP_MIN_SPEED = 140;
/** Fastest spawn interval in seconds; the server caps doodle hits by it. */
export const MIN_SPAWN = .6;
/** Server check: a score is exactly this, from its parts. hits = plain doodles, golds = colour doodles, heads = broken heads. */
export const scoreFrom = (hits: number, chips: number, golds = 0, heads = 0) =>
  hits * DOODLE_POINTS + golds * GOLD_POINTS + heads * HEAD_POINTS + chips * CHIP_POINTS + (chips >= NAME_CHIPS ? NAME_BONUS : 0);
/** How the card is thrown: held, it stays on a short leash around where it hangs; let go, it flies
 *  with the flick's speed (boosted) on a springy string that can swing it right across the screen. */
const LEASH = .85, FLING = 1.4, MAX_FLING = 3400;
export const GAME_SHAPES = ['star', 'spiral', 'plane', 'squiggle', 'gamepad', 'joystick', 'pixelHeart', 'plus', 'hills', 'wind', 'clapper', 'motorcycle', 'beach'];
export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
export function segmentDistance(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
export function cardHits(p: Point, radius: number, card: Point, width: number, height: number, angle: number) {
  const dx = p.x - card.x, dy = p.y - card.y;
  const x = dx * Math.cos(angle) + dy * Math.sin(angle);
  const y = -dx * Math.sin(angle) + dy * Math.cos(angle);
  return Math.hypot(Math.max(0, Math.abs(x) - width / 2), Math.max(0, Math.abs(y) - height / 2)) <= radius;
}

export class SketchGameEngine {
  width: number; height: number;
  card = { x: 0, y: 0, vx: 0, vy: 0 };
  target: Point | null = null;
  pivot = { x: 0, y: 22 };
  rest = { x: 0, y: 0 };
  cardWidth = 100; cardHeight = 166;
  doodles: Target[] = [];
  particles: Particle[] = [];
  chipGone = Array<boolean>(NAME_CHIPS).fill(false);
  chips = 0;
  debris: Debris[] = [];
  private chipCooldown = 0;
  score = 0; hits = 0; golds = 0; heads = 0; elapsed = 0; over = false;
  /** the flick: pointer velocity while held, smoothed; becomes the card's velocity on release */
  private fling = { vx: 0, vy: 0 };
  private lastAim: (Point & { t: number }) | null = null;
  hitPoint: Point | null = null;
  faceUntil = 0;
  private spawnIn = 2.6;
  private serial = 0;
  constructor(width: number, height: number, private random: () => number = Math.random) {
    this.width = width; this.height = height;
    this.resize(width, height);
    this.card.x = this.rest.x; this.card.y = this.rest.y;
    // The first targets are already on the page; warm-up prevents surprise losses.
    for (let i = 0; i < 8; i++) {
      const x = width * (.08 + (i % 4) * .26);
      const y = height * (i < 4 ? .27 : .77);
      if (Math.abs(x - this.pivot.x) < 45 && y < this.card.y) continue;
      this.doodles.push({ id: this.serial++, x, y, vx: (i % 2 ? -1 : 1) * 24, vy: i < 4 ? 14 : -18, r: width < 600 ? 15 : 21, shape: GAME_SHAPES[i], warning: 0 });
    }
  }
  get level() { return 1 + Math.floor(this.score / 100); }
  /** doodle speed climbs every level (it used to level off early, so long runs got easy) */
  get speed() { return Math.min(320, 34 + this.level * 17); }
  get warmup() { return Math.max(0, 6 - this.elapsed); }
  get angle() { return -Math.atan2(this.card.x - this.pivot.x, this.card.y - this.pivot.y) * .32; }
  get anchor() { return { x: this.card.x + Math.sin(this.angle) * this.cardHeight / 2, y: this.card.y - Math.cos(this.angle) * this.cardHeight / 2 }; }
  get logo() {
    const w = Math.min(this.width * (this.width < 600 ? .38 : .28), 340);
    return { x: this.width * .075, y: this.height * .37, w, h: w * 787 / 1070 };
  }
  /** The handwritten "hi, I'm" above the name; the renderer fits its text to this box. */
  get hi() {
    const l = this.logo, h = this.width < 600 ? 24 : 32;
    return { x: l.x, y: l.y - h - 4, w: h * 3.3, h };
  }
  /** Where chip i sits now (chips follow the layout on resize). */
  cell(i: number): Cell {
    if (i < LOGO_COLS * LOGO_ROWS) {
      const l = this.logo, w = l.w / LOGO_COLS, h = l.h / LOGO_ROWS;
      const ox = (i % LOGO_COLS) * w, oy = Math.floor(i / LOGO_COLS) * h;
      return { x: l.x + ox, y: l.y + oy, w, h, ox, oy, region: "logo" };
    }
    const r = this.hi, w = r.w / HI_COLS, ox = (i - LOGO_COLS * LOGO_ROWS) * w;
    return { x: r.x + ox, y: r.y, w, h: r.h, ox, oy: 0, region: "hi" };
  }
  resize(width: number, height: number) {
    const sx = width / (this.width || width), sy = height / (this.height || height);
    this.width = width; this.height = height;
    this.cardWidth = width < 600 ? 80 : 116;
    this.cardHeight = this.cardWidth * 1.65;
    this.pivot = { x: width * .68, y: 22 };
    this.rest = { x: this.pivot.x, y: Math.max(this.cardHeight, height * .43) };
    this.card.x = clamp(this.card.x * sx, this.cardWidth / 2 + 6, width - this.cardWidth / 2 - 6);
    this.card.y = clamp(this.card.y * sy, this.cardHeight / 2 + 55, height - this.cardHeight / 2 - 8);
    this.doodles.forEach(d => { d.x *= sx; d.y *= sy; });
    this.particles = []; this.debris = []; this.release();
  }
  grab(p: Point) {
    if (this.over || !cardHits(p, 20, this.card, this.cardWidth, this.cardHeight, this.angle)) return false;
    this.fling = { vx: 0, vy: 0 }; this.lastAim = null;
    this.aim(p); return true;
  }
  aim(p: Point, now = performance.now() / 1000) {
    // measure the flick from the raw pointer, before the leash
    if (this.lastAim) {
      const dt = now - this.lastAim.t;
      if (dt > .004) {
        const k = Math.min(1, dt / .05); // ~50ms smoothing
        this.fling.vx += ((p.x - this.lastAim.x) / dt - this.fling.vx) * k;
        this.fling.vy += ((p.y - this.lastAim.y) / dt - this.fling.vy) * k;
        this.lastAim = { ...p, t: now };
      }
    } else this.lastAim = { ...p, t: now };
    // held, the card can't be dragged further than its leash from where it hangs
    const leash = this.cardHeight * LEASH;
    let dx = p.x - this.rest.x, dy = p.y - this.rest.y;
    const d = Math.hypot(dx, dy);
    if (d > leash) { dx *= leash / d; dy *= leash / d; }
    const x = this.rest.x + dx, y = this.rest.y + dy;
    this.target = { x: clamp(x, this.cardWidth / 2 + 6, this.width - this.cardWidth / 2 - 6), y: clamp(y, this.cardHeight / 2 + 55, this.height - this.cardHeight / 2 - 8) };
  }
  /** let go: the card flies off with the flick */
  release() {
    if (this.target && !this.over) {
      const v = Math.hypot(this.fling.vx, this.fling.vy);
      // a lazy let-go keeps the card's own motion; a flick throws it
      if (v > 60) {
        const s = Math.min(MAX_FLING, v * FLING) / v;
        this.card.vx = this.fling.vx * s; this.card.vy = this.fling.vy * s;
      }
    }
    this.target = null; this.lastAim = null; this.fling = { vx: 0, vy: 0 };
  }
  /** true while the player is holding the card */
  get held() { return this.target !== null; }
  burst(p: Point, points: number) {
    this.particles.push({ ...p, vx: 0, vy: -35, life: .85, text: `+${points}` });
    for (let i = 0; i < 6; i++) {
      const a = this.random() * Math.PI * 2;
      this.particles.push({ ...p, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85, life: .45 });
    }
  }
  private spawn() {
    const left = this.random() < .5;
    const y = this.height * (.16 + this.random() * .64);
    const x = left ? -22 : this.width + 22;
    const to = { x: this.width * .55, y: this.height * (.2 + this.random() * .4) };
    const length = Math.hypot(to.x - x, to.y - y);
    const r = this.width < 600 ? 15 : 21;
    const base = { id: this.serial++, x, y, vx: (to.x - x) / length * this.speed, vy: (to.y - y) / length * this.speed, r, shape: GAME_SHAPES[Math.floor(this.random() * GAME_SHAPES.length)], warning: this.warmup > 0 ? 1.25 : 0 };
    if (this.level >= HEAD_FROM_LEVEL && this.random() < HEAD_CHANCE) {
      this.doodles.push({ ...base, r: r * HEAD_SCALE, face: HEAD_FACES[Math.floor(this.random() * HEAD_FACES.length)], hp: HEAD_HP, immune: 0 });
      return;
    }
    const gold = this.level >= GOLD_FROM_LEVEL && this.random() < GOLD_CHANCE;
    this.doodles.push({ ...base, gold });
  }
  step(delta: number) {
    if (this.over) return;
    // Fixed small substeps keep card/doodle collisions reliable during fast swings.
    const duration = clamp(delta, 0, .05);
    const steps = Math.ceil(duration / (1 / 120));
    if (!steps) return;
    for (let i = 0; i < steps && !this.over; i++) this.advance(duration / steps);
  }
  private advance(dt: number) {
    this.elapsed += dt;
    const c = this.card;
    if (this.target) {
      c.vx = clamp((this.target.x - c.x) * 24, -1400, 1400);
      c.vy = clamp((this.target.y - c.y) * 24, -1400, 1400);
    } else {
      // a springy string: softer and less damped than before, so a good throw swings far and bounces back
      c.vx += ((this.rest.x - c.x) * 6 - c.vx * 1.0) * dt;
      c.vy += ((this.rest.y - c.y) * 10 - c.vy * 1.3) * dt;
      c.vx = clamp(c.vx, -MAX_FLING, MAX_FLING); c.vy = clamp(c.vy, -MAX_FLING, MAX_FLING);
    }
    c.x += c.vx * dt; c.y += c.vy * dt;
    const minX = this.cardWidth / 2 + 6, maxX = this.width - minX;
    const minY = this.cardHeight / 2 + 55, maxY = this.height - this.cardHeight / 2 - 8;
    if (c.x < minX || c.x > maxX) { c.x = clamp(c.x, minX, maxX); c.vx *= -.55; }
    if (c.y < minY || c.y > maxY) { c.y = clamp(c.y, minY, maxY); c.vy *= -.55; }

    const anchor = this.anchor;
    const protectedPivot = { x: this.pivot.x + (anchor.x - this.pivot.x) * .15, y: this.pivot.y + (anchor.y - this.pivot.y) * .15 };
    const survivors: Target[] = [];
    for (const d of this.doodles) {
      if (d.warning > 0) { d.warning -= dt; survivors.push(d); continue; }
      // a cracked head stops wandering and goes straight for the string
      if (d.hp === 1) {
        const tx = protectedPivot.x + (anchor.x - protectedPivot.x) * .6, ty = protectedPivot.y + (anchor.y - protectedPivot.y) * .6;
        d.vx = tx - d.x; d.vy = ty - d.y;
      }
      const length = Math.hypot(d.vx, d.vy) || 1;
      d.x += d.vx / length * this.speed * dt;
      d.y += d.vy / length * this.speed * dt;
      // A card hit always takes priority over the vulnerable string.
      if (d.immune) d.immune = Math.max(0, d.immune - dt);
      if (!d.immune && cardHits(d, d.r * .8, c, this.cardWidth, this.cardHeight, this.angle)) {
        if (d.hp && d.hp > 1) {
          // first hit on a head: it cracks, pulls a face, gets knocked back a little,
          // then (above) heads straight for the string; the next hit breaks it
          d.hp--; d.face = HEAD_CRACKED_FACE; d.immune = .45; this.faceUntil = this.elapsed + .65;
          const ax = d.x - c.x, ay = d.y - c.y, al = Math.hypot(ax, ay) || 1;
          d.x += ax / al * d.r * .9; d.y += ay / al * d.r * .9;
          this.particles.push({ x: d.x, y: d.y - d.r, vx: 0, vy: -30, life: 1, text: "Hit me again!" });
          survivors.push(d); continue;
        }
        if (d.face !== undefined) {
          this.heads++; this.score += HEAD_POINTS; this.faceUntil = this.elapsed + .65; this.burst(d, HEAD_POINTS);
          for (let i = 0; i < 6; i++) { const a = this.random() * Math.PI * 2; this.particles.push({ x: d.x, y: d.y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, life: .6 }); }
          continue;
        }
        const pts = d.gold ? GOLD_POINTS : DOODLE_POINTS;
        if (d.gold) this.golds++; else this.hits++;
        this.score += pts; this.faceUntil = this.elapsed + .65; this.burst(d, pts); continue;
      }
      if (!this.warmup && segmentDistance(d, protectedPivot, anchor) < d.r * .5 + 2) {
        this.over = true; this.hitPoint = { x: d.x, y: d.y }; this.release();
      }
      if (d.x > -65 && d.x < this.width + 65 && d.y > -65 && d.y < this.height + 65) survivors.push(d);
    }
    this.doodles = survivors;
    if (this.over) return;
    // the name chips away one piece per hit, like rock
    this.chipCooldown -= dt;
    // only a thrown card chips the name: holding it and rubbing it over the logo does nothing
    if (!this.target && this.chipCooldown <= 0 && this.chips < NAME_CHIPS && Math.hypot(c.vx, c.vy) >= CHIP_MIN_SPEED) {
      let best = -1, bestD = Infinity;
      for (let i = 0; i < NAME_CHIPS; i++) {
        if (this.chipGone[i]) continue;
        const k = this.cell(i), p = { x: k.x + k.w / 2, y: k.y + k.h / 2 };
        if (!cardHits(p, Math.min(k.w, k.h) / 2, c, this.cardWidth, this.cardHeight, this.angle)) continue;
        const d = Math.hypot(p.x - c.x, p.y - c.y);
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best >= 0) {
        const k = this.cell(best), p = { x: k.x + k.w / 2, y: k.y + k.h / 2 };
        this.chipGone[best] = true; this.chips++; this.score += CHIP_POINTS; this.chipCooldown = CHIP_COOLDOWN;
        this.debris.push({ ...p, vx: (this.random() - .5) * 120 + c.vx * .08, vy: -40 - this.random() * 90, rot: 0, vr: (this.random() - .5) * 7, life: 3, w: k.w, h: k.h, ox: k.ox, oy: k.oy, region: k.region });
        // a little grit falls with it
        for (let j = 0; j < 4; j++) this.particles.push({ ...p, vx: (this.random() - .5) * 90, vy: -this.random() * 60, life: .5 });
        this.particles.push({ ...p, vx: 0, vy: -35, life: .85, text: `+${CHIP_POINTS}` });
        if (this.chips === NAME_CHIPS) { this.score += NAME_BONUS; this.burst({ x: this.logo.x + this.logo.w / 2, y: this.logo.y }, NAME_BONUS); }
      }
    }
    for (const d of this.debris) {
      d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt; d.life -= dt;
    }
    this.debris = this.debris.filter(d => d.life > 0 && d.y < this.height + 80);
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      if (this.doodles.length < 14) this.spawn();
      this.spawnIn = Math.max(MIN_SPAWN, 2.8 - this.level * .22);
    }
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    this.particles = this.particles.filter(p => p.life > 0).slice(-100);
  }
}
