/** Local-only arcade simulation. Coordinates are CSS pixels, independent of rendering. */
export type Point = { x: number; y: number };
export type Target = Point & { id: number; vx: number; vy: number; r: number; shape: string; warning: number };
export type Particle = Point & { vx: number; vy: number; life: number; text?: string };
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
  logoGone = Array<boolean>(9).fill(false);
  score = 0; hits = 0; elapsed = 0; over = false;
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
      this.doodles.push({ id: this.serial++, x, y, vx: (i % 2 ? -1 : 1) * 24, vy: i < 4 ? 14 : -18, r: width < 600 ? 15 : 21, shape: GAME_SHAPES[i], warning: .6 });
    }
  }
  get level() { return 1 + Math.floor(this.score / 100); }
  get speed() { return Math.min(165, 32 + this.level * 11); }
  get warmup() { return Math.max(0, 6 - this.elapsed); }
  get angle() { return -Math.atan2(this.card.x - this.pivot.x, this.card.y - this.pivot.y) * .32; }
  get anchor() { return { x: this.card.x + Math.sin(this.angle) * this.cardHeight / 2, y: this.card.y - Math.cos(this.angle) * this.cardHeight / 2 }; }
  get logo() {
    const w = Math.min(this.width * (this.width < 600 ? .38 : .28), 340);
    return { x: this.width * .075, y: this.height * .37, w, h: w * 787 / 1070 };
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
    this.particles = []; this.release();
  }
  grab(p: Point) {
    if (this.over || !cardHits(p, 20, this.card, this.cardWidth, this.cardHeight, this.angle)) return false;
    this.aim(p); return true;
  }
  aim(p: Point) {
    this.target = { x: clamp(p.x, this.cardWidth / 2 + 6, this.width - this.cardWidth / 2 - 6), y: clamp(p.y, this.cardHeight / 2 + 55, this.height - this.cardHeight / 2 - 8) };
  }
  release() { this.target = null; }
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
    this.doodles.push({ id: this.serial++, x, y, vx: (to.x - x) / length * this.speed, vy: (to.y - y) / length * this.speed, r: this.width < 600 ? 15 : 21, shape: GAME_SHAPES[Math.floor(this.random() * GAME_SHAPES.length)], warning: 1.25 });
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
      c.vx += ((this.rest.x - c.x) * 9 - c.vx * 1.9) * dt;
      c.vy += ((this.rest.y - c.y) * 13 - c.vy * 2.1) * dt;
      c.vx = clamp(c.vx, -1000, 1000); c.vy = clamp(c.vy, -1000, 1000);
    }
    c.x += c.vx * dt; c.y += c.vy * dt;
    const minX = this.cardWidth / 2 + 6, maxX = this.width - minX;
    const minY = this.cardHeight / 2 + 55, maxY = this.height - this.cardHeight / 2 - 8;
    if (c.x < minX || c.x > maxX) { c.x = clamp(c.x, minX, maxX); c.vx *= -.35; }
    if (c.y < minY || c.y > maxY) { c.y = clamp(c.y, minY, maxY); c.vy *= -.35; }

    const anchor = this.anchor;
    const protectedPivot = { x: this.pivot.x + (anchor.x - this.pivot.x) * .15, y: this.pivot.y + (anchor.y - this.pivot.y) * .15 };
    const survivors: Target[] = [];
    for (const d of this.doodles) {
      if (d.warning > 0) { d.warning -= dt; survivors.push(d); continue; }
      const length = Math.hypot(d.vx, d.vy) || 1;
      d.x += d.vx / length * this.speed * dt;
      d.y += d.vy / length * this.speed * dt;
      // A card hit always takes priority over the vulnerable string.
      if (cardHits(d, d.r * .8, c, this.cardWidth, this.cardHeight, this.angle)) {
        this.score += 10; this.hits++; this.faceUntil = this.elapsed + .65; this.burst(d, 10); continue;
      }
      if (!this.warmup && segmentDistance(d, protectedPivot, anchor) < d.r * .5 + 2) {
        this.over = true; this.hitPoint = { x: d.x, y: d.y }; this.release();
      }
      if (d.x > -65 && d.x < this.width + 65 && d.y > -65 && d.y < this.height + 65) survivors.push(d);
    }
    this.doodles = survivors;
    if (this.over) return;
    const logo = this.logo;
    for (let i = 0; i < 9; i++) {
      if (this.logoGone[i]) continue;
      const p = { x: logo.x + (i % 3 + .5) * logo.w / 3, y: logo.y + (Math.floor(i / 3) + .5) * logo.h / 3 };
      if (cardHits(p, Math.min(logo.w, logo.h) / 10, c, this.cardWidth, this.cardHeight, this.angle)) {
        this.logoGone[i] = true; this.score += 25; this.burst(p, 25);
        if (this.logoGone.every(Boolean)) { this.score += 150; this.burst({ x: logo.x + logo.w / 2, y: logo.y }, 150); }
      }
    }
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      if (this.doodles.length < 14) this.spawn();
      this.spawnIn = Math.max(.85, 2.8 - this.level * .16);
    }
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    this.particles = this.particles.filter(p => p.life > 0).slice(-100);
  }
}
