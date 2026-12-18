"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GameAudio } from "./game-audio";
import { SHAPES } from "./Doodles";
import { SketchGameEngine, clamp, NAME_CHIPS, NAME_BONUS, DOODLE_POINTS, GOLD_POINTS, HEAD_POINTS, CHIP_POINTS } from "./game-engine";
import { fetchBoard, Leaderboard, SaveScore, type Entry } from "./ScoreBoard";
import s from "./game.module.css";
import { track } from "@/lib/analytics";

type Phase = "ready" | "countdown" | "playing" | "paused" | "over";
const BEST_KEY = "vrp-dont-pull-me-best-v1";
const EMPTY = { score: 0, level: 1, hits: 0, chips: 0, warmup: 6 };
/** colour doodles use the site's arcade palette */
const GOLD_COLORS = ["#ff4fa3", "#00b8d4", "#f59e0b", "#7b2cff", "#16a34a"];

/** 8x8 pixel icons for the rules: "#" white, "y" yellow. */
const PX = {
  star: ["...yy...", "...yy...", "yyyyyyyy", ".yyyyyy.", "..yyyy..", ".yyyyyy.", ".yy..yy.", "y......y"],
  chip: ["###.....", "#yy#....", "#yyy##..", ".#yyyy#.", "..#yyy#.", "..#yy#..", "...##...", "........"],
  crown: ["y..y..y.", "yy.yy.yy", "yyyyyyyy", "yyyyyyyy", "y#yy#yyy", "yyyyyyyy", "........", "########"],
};
function Pixel({ rows, tint }: { rows: string[]; tint?: string }) {
  return (
    <svg className={s.pixel} viewBox="0 0 8 8" aria-hidden="true" shapeRendering="crispEdges">
      {rows.flatMap((r, y) => [...r].map((c, x) => (c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={c === "y" ? tint ?? "var(--accent)" : "#fff"} />)))}
    </svg>
  );
}

export function SketchGame() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  // the button lives in the top bar, after Résumé (the nav leaves a slot for it on the home page)
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setSlot(document.getElementById("game-slot"));
    // deep link: /#play opens the game (used by Story Mode's ending)
    if (window.location.hash === "#play") { setOpen(true); history.replaceState(null, "", window.location.pathname); }
  }, []);
  const button = (
    <button ref={trigger} type="button" className={s.start} onClick={() => setOpen(true)}>
      <svg aria-hidden="true" className={s.startIcon} viewBox="0 0 10 10" width="8" height="8"><path d="M1 0h2v2h2v2h2v2H5v2H3v2H1z" fill="currentColor" /></svg> Start game
    </button>
  );
  return <>
    {slot ? createPortal(button, slot) : null}
    {open && <GameSession onExit={() => { setOpen(false); requestAnimationFrame(() => trigger.current?.focus()); }} />}
  </>;
}

function GameSession({ onExit }: { onExit: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const engine = useRef<SketchGameEngine | null>(null);
  const phaseRef = useRef<Phase>("ready");
  const [phase, setPhase] = useState<Phase>("ready");
  const [hud, setHud] = useState(EMPTY);
  const [best, setBest] = useState(0);
  const bestRef = useRef(0);
  const [count, setCount] = useState(3);
  const countdown = useRef(3);
  const [reduced, setReduced] = useState(false);
  const reducedRef = useRef(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const pointer = useRef<number | null>(null);
  const keys = useRef(new Set<string>());
  // leaderboard: top 10, a signed run token per round, and the round's exact final numbers
  const [top, setTop] = useState<Entry[]>([]);
  const [boardOn, setBoardOn] = useState(false);
  const [runToken, setRunToken] = useState("");
  const [myRank, setMyRank] = useState<number | undefined>();
  const [final, setFinal] = useState({ score: 0, hits: 0, chips: 0, golds: 0, heads: 0 });
  const loadBoard = () => fetchBoard().then((b) => { setTop(b.top); setBoardOn(b.enabled); setRunToken(b.token); });
  // sound: synthesised effects + chiptune loop; starts on "Let's play", remembers mute
  const audio = useRef<GameAudio | null>(null);
  const [muted, setMuted] = useState(false);
  const sfx = () => audio.current;
  const toggleMute = () => { const a = sfx(); if (!a) return; a.unlock(); a.setMuted(!a.muted); setMuted(a.muted); };
  const changePhase = (next: Phase) => {
    phaseRef.current = next; setPhase(next);
    const a = sfx();
    if (next === "playing") { a?.beep(true); a?.startMusic(); } else a?.stopMusic();
  };
  const clearInput = () => { keys.current.clear(); pointer.current = null; engine.current?.release(); };
  const pause = () => {
    if (phaseRef.current === "playing" || phaseRef.current === "countdown") { clearInput(); changePhase("paused"); }
  };
  // offline? the game still plays; a banner says so
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);
  // quitting mid-round asks first; on the start and game-over screens there's nothing to lose
  const [confirmQuit, setConfirmQuit] = useState(false);
  const askQuit = () => {
    const p = phaseRef.current;
    if (p === "playing" || p === "countdown" || p === "paused") { pause(); setConfirmQuit(true); }
    else onExit();
  };
  const resume = () => { sfx()?.unlock(); countdown.current = 3; setCount(3); sfx()?.beep(); changePhase("countdown"); canvas.current?.focus(); };
  /** analytics: game_start once per run (not again after a pause) */
  const runCounted = useRef(false);
  const begin = () => {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return;
    engine.current = new SketchGameEngine(rect.width, rect.height);
    // development only: lets a test place doodles and heads directly
    if (process.env.NODE_ENV !== "production") (window as unknown as { __dpm?: SketchGameEngine }).__dpm = engine.current;
    setRunToken(""); setMyRank(undefined); loadBoard();
    runCounted.current = false;
    clearInput(); setHud(EMPTY); resume();
  };

  useEffect(() => {
    const a = new GameAudio(); audio.current = a; setMuted(a.muted);
    return () => { a.close(); audio.current = null; };
  }, []);

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    try {
      const stored = Number(localStorage.getItem(BEST_KEY));
      bestRef.current = Number.isFinite(stored) && stored >= 0 ? stored : 0;
      setBest(bestRef.current);
    } catch { setStorageAvailable(false); }
    loadBoard();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => { reducedRef.current = mq.matches; setReduced(mq.matches); };
    motion(); mq.addEventListener("change", motion);
    const visibility = () => { if (document.hidden) pause(); };
    const blur = () => pause();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", blur);
    return () => {
      document.body.style.overflow = previousOverflow;
      mq.removeEventListener("change", motion);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", blur);
      el.close();
    };
  }, []);

  useEffect(() => {
    const el = canvas.current!, area = stage.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const logo = new window.Image(); logo.src = "/images/brand/logo-script.svg";
    const atlas = new window.Image(); atlas.src = "/images/vishnu-expressions.png";
    const paths = Object.fromEntries(Object.entries(SHAPES).map(([name, path]) => [name, new Path2D(path)]));
    let width = 0, height = 0, raf = 0, last = performance.now(), reportAt = 0;
    const measure = () => {
      const rect = area.getBoundingClientRect();
      const changed = width && (Math.abs(width - rect.width) > 2 || Math.abs(height - rect.height) > 2);
      width = rect.width; height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(width * dpr); el.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!engine.current) engine.current = new SketchGameEngine(width, height);
      else if (changed) { engine.current.resize(width, height); pause(); }
    };
    const observer = new ResizeObserver(measure); observer.observe(area); measure();
    const wrap = (text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
      const words = text.split(" "); let line = "", lines: string[] = [];
      for (const word of words) { const next = line ? `${line} ${word}` : word; if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; } else line = next; }
      if (line) lines.push(line);
      lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
    };
    const rounded = (x: number, y: number, w: number, h: number, r: number) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
    const draw = (g: SketchGameEngine) => {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = "#242420"; ctx.fillStyle = "#111"; ctx.lineWidth = 1.5;
      const hand = getComputedStyle(el).getPropertyValue("--hand").trim() || "cursive";
      const serif = getComputedStyle(el).getPropertyValue("--serif").trim() || "Georgia";
      const l = g.logo, hiBox = g.hi;
      /** Draws a whole region (the logo or "hi, I'm") with its top-left at (x, y); callers clip to a chip. */
      const paintRegion = (region: "logo" | "hi", x: number, y: number) => {
        ctx.fillStyle = "#111"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
        if (region === "hi") { ctx.font = `${hiBox.h * .82}px ${hand}`; ctx.fillText("hi, I’m", x, y + hiBox.h * .8); return; }
        if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, x, y, l.w, l.h);
        else { ctx.font = `${l.h * .3}px ${serif}`; ctx.fillText("Vishnu R Prem", x, y + l.h * .55); }
      };
      for (let i = 0; i < NAME_CHIPS; i++) {
        if (g.chipGone[i]) continue;
        const k = g.cell(i);
        ctx.save(); ctx.beginPath(); ctx.rect(k.x, k.y, k.w + .5, k.h + .5); ctx.clip();
        paintRegion(k.region, k.x - k.ox, k.y - k.oy);
        ctx.restore();
      }
      // broken chips tumble down like bits of rock
      for (const d of g.debris) {
        ctx.save(); ctx.globalAlpha = Math.min(1, d.life);
        ctx.translate(d.x, d.y); if (!reducedRef.current) ctx.rotate(d.rot);
        ctx.beginPath(); ctx.rect(-d.w / 2, -d.h / 2, d.w, d.h); ctx.clip();
        paintRegion(d.region, -d.w / 2 - d.ox, -d.h / 2 - d.oy);
        ctx.restore();
      }
      if (g.chips === NAME_CHIPS) {
        ctx.fillStyle = "#111"; ctx.textAlign = "left"; ctx.font = `20px ${hand}`; ctx.fillText(`there goes my name. +${NAME_BONUS}`, l.x, l.y + l.h / 2);
      }
      for (const d of g.doodles) {
        ctx.save();
        const x = clamp(d.x, d.r + 5, width - d.r - 5);
        if (d.warning > 0) {
          ctx.globalAlpha = .55; ctx.fillStyle = "#ffd43b";
          ctx.beginPath(); ctx.arc(x, d.y, d.r + 7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.translate(d.warning > 0 ? x : d.x, d.y);
        if (!reducedRef.current) ctx.rotate(Math.sin(g.elapsed + d.id) * .22);
        if (d.face !== undefined) {
          // one of my sketched heads: a white sticker disc with an ink ring; cracked after the first hit
          const r = d.r;
          ctx.fillStyle = "#fdfdfb"; ctx.strokeStyle = "#171713"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
          if (atlas.complete && atlas.naturalWidth) {
            const fw = atlas.naturalWidth / 4, fh = atlas.naturalHeight / 2;
            ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, Math.PI * 2); ctx.clip();
            ctx.drawImage(atlas, (d.face % 4) * fw, Math.floor(d.face / 4) * fh, fw, fh, -r * 1.05, -r * 1.02, r * 2.1, r * 2.1);
            ctx.restore();
          }
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
          if (d.hp === 1) {
            ctx.strokeStyle = "#a14a31"; ctx.lineWidth = 2.2; ctx.lineJoin = "round";
            ctx.beginPath(); ctx.moveTo(-r * .15, -r); ctx.lineTo(r * .05, -r * .45); ctx.lineTo(-r * .2, -r * .1); ctx.lineTo(r * .2, r * .3); ctx.lineTo(r * .05, r * .65); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-r * .2, -r * .1); ctx.lineTo(-r * .6, r * .05); ctx.stroke();
          } else {
            // a small "x2" tag: takes two hits
            ctx.fillStyle = "#ffd43b"; ctx.strokeStyle = "#171713"; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.roundRect(r * .45, -r * 1.05, r * .75, r * .5, 3); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#111"; ctx.font = `bold ${r * .34}px ${serif}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("x2", r * .825, -r * .8);
          }
        } else {
          ctx.scale(d.r * 2 / 40, d.r * 2 / 40); ctx.translate(-20, -20);
          if (d.gold) {
            // colour doodle: same drawing, in the site's arcade colours, with a soft glow; worth more
            const c = GOLD_COLORS[d.id % GOLD_COLORS.length];
            ctx.fillStyle = c + "33"; ctx.beginPath(); ctx.arc(20, 20, 21, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 2.6; ctx.strokeStyle = c;
            if (paths[d.shape]) ctx.stroke(paths[d.shape]);
            ctx.lineWidth = .9; ctx.strokeStyle = "#171713";
            if (paths[d.shape]) ctx.stroke(paths[d.shape]);
          } else {
            ctx.lineWidth = 1.5; ctx.strokeStyle = "#262621";
            if (paths[d.shape]) ctx.stroke(paths[d.shape]);
          }
        }
        ctx.restore();
      }
      const a = g.anchor;
      ctx.strokeStyle = g.over ? "#6e3021" : "#242420";
      for (const offset of [-5, -2, 2, 5]) {
        ctx.beginPath(); ctx.moveTo(g.pivot.x + offset, g.pivot.y);
        ctx.quadraticCurveTo((g.pivot.x + a.x) / 2 + offset, (g.pivot.y + a.y) / 2, a.x + offset * .25, a.y); ctx.stroke();
      }
      // Yellow pencil mark identifies the pivot and the protected practice string.
      ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.arc(g.pivot.x, g.pivot.y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(g.card.x, g.card.y); ctx.rotate(g.angle);
      const cw = g.cardWidth, ch = g.cardHeight;
      ctx.fillStyle = "rgba(17,17,17,.08)"; rounded(-cw / 2 + 4, -ch / 2 + 5, cw, ch, 9); ctx.fill();
      ctx.fillStyle = "#fdfdfb"; ctx.strokeStyle = "#171713"; rounded(-cw / 2, -ch / 2, cw, ch, 9); ctx.fill(); ctx.stroke();
      ctx.lineWidth = .6; rounded(-cw / 2 + 4, -ch / 2 + 4, cw - 8, ch - 8, 6); ctx.stroke();
      ctx.lineWidth = 1; rounded(-12, -ch / 2 + 10, 24, 3, 2); ctx.stroke();
      ctx.fillStyle = "#ffd43b"; ctx.fillRect(-cw * .34, -ch / 2 + 26, cw * .68, 5);
      ctx.fillStyle = "#111"; ctx.textAlign = "center"; ctx.font = `${cw * .105}px ${hand}`; ctx.fillText("the unofficial me", 0, -ch / 2 + 29);
      if (atlas.complete && atlas.naturalWidth) {
        const frame = g.over ? 4 : g.elapsed < g.faceUntil ? 3 : 0;
        const fw = atlas.naturalWidth / 4, fh = atlas.naturalHeight / 2;
        ctx.drawImage(atlas, frame % 4 * fw, Math.floor(frame / 4) * fh, fw, fh, -cw * .44, -ch / 2 + 35, cw * .88, cw * .88);
      } else { ctx.font = `32px ${serif}`; ctx.fillText(":)", 0, 0); }
      ctx.font = `${cw * .105}px ${serif}`;
      wrap(g.over ? "That was my string." : g.elapsed < g.faceUntil ? "Nice swing!" : "Now you can pull me.", 0, ch / 2 - 28, cw * .8, cw * .13);
      ctx.restore();
      if (!reducedRef.current) for (const p of g.particles) {
        ctx.save(); ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = "#111"; ctx.strokeStyle = "#111";
        if (p.text) { ctx.font = `21px ${hand}`; ctx.fillText(p.text, p.x, p.y); }
        else { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * .05, p.y + p.vy * .05); ctx.stroke(); }
        ctx.restore();
      }
      if (g.hitPoint) { ctx.strokeStyle = "#a14a31"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.hitPoint.x, g.hitPoint.y, 24, 0, Math.PI * 2); ctx.stroke(); }
    };
    const tick = (now: number) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const g = engine.current!;
      if (phaseRef.current === "countdown") {
        const before = Math.ceil(countdown.current);
        countdown.current -= dt; setCount(Math.max(1, Math.ceil(countdown.current)));
        if (countdown.current <= 0) {
          changePhase("playing");
          if (!runCounted.current) { runCounted.current = true; track("game_start"); }
        }
        else if (Math.ceil(countdown.current) < before) audio.current?.beep();
      } else if (phaseRef.current === "playing") {
        if (keys.current.size) {
          const x = (keys.current.has("ArrowRight") ? 1 : 0) - (keys.current.has("ArrowLeft") ? 1 : 0);
          const y = (keys.current.has("ArrowDown") ? 1 : 0) - (keys.current.has("ArrowUp") ? 1 : 0);
          g.aim({ x: g.card.x + x * 30, y: g.card.y + y * 30 });
        }
        const hits = g.hits + g.golds + g.heads, chips = g.chips, level = g.level;
        g.step(dt);
        const a = audio.current;
        if (a) {
          if (g.hits + g.golds + g.heads > hits) a.pop();
          if (g.chips > chips) { a.crack(); if (g.chips === NAME_CHIPS) a.fanfare(); }
          if (g.level !== level) a.setTempo(g.level);
        }
        if (g.over) {
          clearInput(); changePhase("over"); a?.gameOver();
          track("game_over", { score: g.score, level: g.level });
          setFinal({ score: g.score, hits: g.hits, chips: g.chips, golds: g.golds, heads: g.heads });
          setHud({ score: g.score, level: g.level, hits: g.hits + g.golds + g.heads, chips: g.chips, warmup: 0 });
          if (g.score > bestRef.current) {
            bestRef.current = g.score; setBest(g.score);
            try { localStorage.setItem(BEST_KEY, String(g.score)); } catch { setStorageAvailable(false); }
          }
        }
      }
      if (now - reportAt > 100) {
        setHud({ score: g.score, level: g.level, hits: g.hits + g.golds + g.heads, chips: g.chips, warmup: Math.ceil(g.warmup) }); reportAt = now;
      }
      draw(g); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); observer.disconnect(); };
  }, []);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  return <dialog ref={dialog} className={s.dialog} aria-labelledby="game-title" onCancel={e => {
    e.preventDefault();
    if (confirmQuit) { setConfirmQuit(false); return; }
    if (phaseRef.current === "playing" || phaseRef.current === "countdown") pause();
    else if (phaseRef.current === "paused") askQuit();
    else onExit();
  }}>
    {offline && (
      <p className={s.offline} role="status">
        <span aria-hidden="true">★</span> Be happy, you’re playing offline <span aria-hidden="true">★</span>
      </p>
    )}
    <header className={s.header}>
      <div><span className={s.eyebrow}>a little mischief by Vishnu</span><h2 id="game-title">Don’t Pull Me<span aria-hidden="true">.</span></h2></div>
      <div className={s.hud} aria-label="Game score">
        <span>Score <strong>{hud.score.toLocaleString()}</strong></span>
        <span>Best <strong>{best.toLocaleString()}</strong></span>
        <span>Level <strong>{hud.level}</strong></span>
        <span>Name <strong>{Math.round(hud.chips / NAME_CHIPS * 100)}%</strong></span>
      </div>
      <div className={s.controls}>
        <button type="button" onClick={toggleMute} aria-pressed={muted} aria-label={muted ? "Turn sound on" : "Turn sound off"} title="Sound (M)">
          <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
        </button>
        {(phase === "playing" || phase === "countdown") && <button type="button" onClick={pause}>Pause <span aria-hidden="true">Ⅱ</span></button>}
        <button type="button" onClick={askQuit} aria-label="Exit game">Exit <span aria-hidden="true">↗</span></button>
      </div>
    </header>
    <div ref={stage} className={s.stage}>
      <canvas ref={canvas} className={s.canvas} tabIndex={0} role="application" aria-label="Swing the ID card game" aria-describedby="game-controls"
        onPointerDown={e => {
          if (phaseRef.current !== "playing" || pointer.current !== null || !e.isPrimary || e.button !== 0) return;
          if (engine.current?.grab(point(e))) { pointer.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.focus(); }
        }}
        onPointerMove={e => { if (phaseRef.current === "playing" && pointer.current === e.pointerId) engine.current?.aim(point(e)); }}
        onPointerUp={e => { if (pointer.current !== e.pointerId) return; clearInput(); if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}
        onPointerCancel={clearInput} onLostPointerCapture={clearInput} onBlur={pause}
        onKeyDown={e => {
          if (e.key.startsWith("Arrow") || e.code === "Space") e.preventDefault();
          if (e.key.toLowerCase() === "m" && !e.repeat) toggleMute();
          if (e.key.toLowerCase() === "p" && !e.repeat) { if (phaseRef.current === "paused") resume(); else pause(); }
          if (phaseRef.current !== "playing") return;
          if (e.key.startsWith("Arrow")) keys.current.add(e.key);
          if (e.code === "Space") clearInput();
        }}
        onKeyUp={e => { keys.current.delete(e.key); if (!keys.current.size && pointer.current === null) engine.current?.release(); }}
      >Drag the card to smash doodles and the logo. Protect its string. Use arrow keys to move and Space to release.</canvas>
      {phase === "playing" && <p className={s.tip}>{hud.warmup > 0 ? `Warm-up · string protected for ${hud.warmup}s` : "Smash the doodles. Protect the string."}</p>}
      {phase === "countdown" && <div className={s.countdown} role="status"><span>{count}</span><p>Get ready to make a mess.</p></div>}
      {confirmQuit && <div className={s.scrim}>
        <div className={s.panel} role="alertdialog" aria-labelledby="quit-title" aria-describedby="quit-text">
          <span className={s.hand}>Quit game?</span>
          <h3 id="quit-title" className={s.panelTitle}>Leaving so soon?</h3>
          <p id="quit-text">Your round is paused. If you quit now, this score of <b>{hud.score.toLocaleString()}</b> won’t be saved.</p>
          <button type="button" className={s.primary} autoFocus onClick={() => { setConfirmQuit(false); resume(); }}>Keep playing <span aria-hidden="true">▸</span></button>
          <button type="button" className={s.back} onClick={() => { setConfirmQuit(false); onExit(); }}>Quit to portfolio</button>
        </div>
      </div>}
      {!confirmQuit && (phase === "ready" || phase === "paused" || phase === "over") && <div className={s.scrim}>
        <div className={s.panel}>
          <span className={s.hand}>{phase === "ready" ? "Player 1 · ready" : phase === "paused" ? "Paused" : "Game over"}</span>
          <h3 className={s.panelTitle}>{phase === "ready" ? "Go on. Pull it." : phase === "paused" ? "Holding that thought." : "The string got caught."}          </h3>
          {phase === "ready" ? <>
            <p>Grab my ID card and fling it at the flying doodles. Colour ones turn up from level 3, and my head takes two hits. Throw the card at my name to chip it away. It gets faster every level, and if a doodle touches the string, it’s game over.</p>
            <ul className={s.rules}>
              <li style={{ ["--i" as string]: 0 }}>
                <Pixel rows={PX.star} />
                <span>Doodle</span><b>+{DOODLE_POINTS}</b>
              </li>
              <li style={{ ["--i" as string]: 1 }}>
                <Pixel rows={PX.star} tint="#ff4fa3" />
                <span>Colour doodle</span><b>+{GOLD_POINTS}</b>
              </li>
              <li style={{ ["--i" as string]: 2 }}>
                <span className={s.ruleHead} aria-hidden="true" />
                <span>My head ×2</span><b>+{HEAD_POINTS}</b>
              </li>
              <li style={{ ["--i" as string]: 3 }}>
                <Pixel rows={PX.chip} />
                <span>Name chip</span><b>+{CHIP_POINTS}</b>
              </li>
              <li style={{ ["--i" as string]: 4 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={s.ruleLogo} src="/images/brand/logo-script.svg" alt="" width={1070} height={787} />
                <span>Whole name</span><b>+{NAME_BONUS}</b>
              </li>
            </ul>
            <p className={s.small}>Your first 6 seconds are protected, and yellow circles show where new doodles will come in.</p>
            {reduced && <p className={s.small}>Extra motion effects are off. Moving targets are essential to this game.</p>}
            <button type="button" className={s.primary} onClick={begin}>Let’s play <span aria-hidden="true">↗</span></button>
            {boardOn && top.length > 0 && <div className={s.boardWrap}><p className={s.boardTitle}>Top pullers</p><Leaderboard top={top} /></div>}
          </> : phase === "paused" ? <>
            <p>The clock and doodles are paused. Your score is safe.</p>
            <button type="button" className={s.primary} onClick={resume}>Keep playing <span aria-hidden="true">→</span></button>
          </> : <>
            <p className={s.result} aria-live="polite"><strong>{hud.score.toLocaleString()}</strong> points</p>
            <p>{hud.hits} doodles smashed · {hud.chips} of {NAME_CHIPS} name chips</p>
            <p className={s.small}>{storageAvailable ? `Best on this browser: ${best.toLocaleString()}` : "Browser storage is unavailable. This score lasts for this visit."}</p>
            {boardOn && final.score > 0 && runToken && (
              <SaveScore key={runToken} score={final.score} hits={final.hits} chips={final.chips} golds={final.golds} heads={final.heads} token={runToken}
                onSaved={(t, rank) => { setTop(t); setMyRank(rank); audio.current?.coin(); track("score_saved", { score: final.score, rank }); }} />
            )}
            <button type="button" className={s.primary} onClick={begin}>One more round <span aria-hidden="true">↻</span></button>
            {boardOn && <div className={s.boardWrap}><p className={s.boardTitle}>Top pullers</p><Leaderboard top={top} highlight={myRank} /></div>}
          </>}
          <button type="button" className={s.back} onClick={askQuit}>Back to portfolio</button>
        </div>
      </div>}
    </div>
    <footer className={s.footer} id="game-controls">
      <span className={s.ctl}>
        <svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 13 V5.5 a2 2 0 0 1 4 0 V12 M14 11 a2 2 0 0 1 4 0 V13 M18 12.5 a2 2 0 0 1 4 0 V18 c0 5-3 8-7 8 c-3 0-5-1.5-7-4.5 L4.5 16.5 a2 2 0 0 1 3.2-2.4 L10 17" /><path className={s.ctlMove} d="M2 4 L6 4 M3 8 L6 8" /></svg>
        <span><b>Drag</b> &amp; release the card</span>
      </span>
      <span className={s.ctl}>
        <span className={s.keys} aria-hidden="true"><kbd>↑</kbd><span><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd></span></span>
        <span><b>Move</b></span>
      </span>
      <span className={s.ctl}><kbd className={s.wide}>Space</kbd><span><b>Release</b></span></span>
      <span className={s.ctl}><kbd>P</kbd><kbd>Esc</kbd><span><b>Pause</b></span></span>
      <span className={s.ctl}><kbd>M</kbd><span><b>Sound</b></span></span>
    </footer>
  </dialog>;
}
