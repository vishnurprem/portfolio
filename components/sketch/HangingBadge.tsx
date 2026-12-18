"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import s from "./pages.module.css";
import { track } from "@/lib/analytics";

/**
 * An ID card on a lanyard that hangs from the top of the screen.
 * It is a damped pendulum: it sways in a light breeze, swings when the page
 * scrolls, and can be grabbed and flung. The strands lag behind the swing so
 * they read as cord, not a stick.
 *
 * The lanyard is elastic: its length is a second, bouncier spring. Pull the
 * card down and the strands stretch (with a rubber-band limit); let go and it
 * springs back past rest and settles. Fast swings tug it a little longer too.
 * Reduced motion: it simply hangs still.
 */

const STRAP_MOBILE = 230; // strap length in px (svg units)
const STRAP_DESKTOP = 380; // large desktop hangs the card 150px lower
const DESKTOP = "(min-width: 1200px)"; // tablets keep the shorter strap so the card stays on screen
const W = 60; // svg width

// pencil strands: [top x offset, bottom x offset, bow]
const STRANDS: [number, number, number][] = [
  [-13, -2.5, -5],
  [-5, -1, -2],
  [4, 1, 2],
  [12, 2.5, 6],
];

/** Shown only before the first interaction. */
const INITIAL_CAPTION = "Powered by coffee and curiosity.";
/** Each step pairs an atlas frame with the caption that answers the visitor's action. */
const TAP_SEQUENCE = [
  { frame: 1 },
  { frame: 2 },
  { frame: 3 },
  { frame: 0 },
];
const PULL_SEQUENCE = [
  { frame: 4 },
  { frame: 5 },
  { frame: 6 },
  { frame: 7 },
];
// Eight short, gesture-specific choices per expression.
const CAPTION_OPTIONS = [
  [
    "Good to meet you, too.",
    "That’s one way to say hello.",
    "Hello to you, too.",
    "You brought the curiosity.",
    "Glad you stopped by.",
    "You’ve made me smile.",
    "Consider that a handshake.",
    "I like your curiosity."
  ],
  [
    "Couldn’t resist, could you?",
    "I saw that coming.",
    "So much for “don’t touch.”",
    "You knew I’d react.",
    "That was deliberate.",
    "Found something interesting?",
    "The sign was a suggestion?",
    "Just checking if I’m real?"
  ],
  [
    "Okay, you have my attention.",
    "Our little secret.",
    "I’ll let that one slide.",
    "Yes, I noticed you.",
    "You can say hello, too.",
    "One tap. Message received.",
    "Consider that a wink back.",
    "Caught you looking."
  ],
  [
    "Now you’re just making me laugh.",
    "Okay, that tickles.",
    "You’re enjoying this, aren’t you?",
    "I walked right into that.",
    "Alright, you got me.",
    "You’ve found my silly side.",
    "I can’t keep a straight face.",
    "This is fun for both of us."
  ],
  [
    "Hey, I said don’t pull me!",
    "Whoa! Easy there.",
    "Oh! We’re doing this?",
    "Wasn’t ready for that.",
    "You gave me a little fright.",
    "Hang on! Literally.",
    "A hello would’ve worked!",
    "That’s quite an introduction."
  ],
  [
    "You did it again.",
    "A little gentler, please.",
    "I felt that, you know.",
    "Easy on the lanyard.",
    "That’s enough stretching.",
    "I was comfortable up there.",
    "You’re testing my patience.",
    "The sign is still there."
  ],
  [
    "Curiosity won, huh?",
    "You read the sign, right?",
    "We both know that was you.",
    "Testing the limits, are we?",
    "I’m watching that cursor.",
    "Innocent look. Bold move.",
    "Should I move the sign closer?",
    "You look pleased with yourself."
  ],
  [
    "And I thought we were friends.",
    "My trust. My poor trust.",
    "I was only hanging out.",
    "After that lovely hello, too.",
    "Was my smile not enough?",
    "I had such hopes for us.",
    "A little kindness for the card?",
    "I’ll need a moment."
  ]
];
const EXPRESSIONS = ["grin", "smirk", "wink", "laugh", "startled", "playful frown", "side-eye", "mock betrayal"];

export function HangingBadge() {
  const swing = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [caption, setCaption] = useState(INITIAL_CAPTION);
  const [artFailed, setArtFailed] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const tapIndex = useRef(-1);
  const pullIndex = useRef(-1);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const lastCaption = useRef<number[]>(Array(8).fill(-1));
  const react = (step: { frame: number }) => {
    const options = CAPTION_OPTIONS[step.frame];
    const previous = lastCaption.current[step.frame];
    // Uniform choice among all captions except this expression's last one.
    let choice = Math.floor(Math.random() * (options.length - (previous >= 0 ? 1 : 0)));
    if (previous >= 0 && choice >= previous) choice += 1;
    lastCaption.current[step.frame] = choice;
    const nextCaption = options[choice];
    setFrame(step.frame);
    setCaption(nextCaption);
    setAnnouncement(nextCaption);
  };
  const tap = () => {
    tapIndex.current = (tapIndex.current + 1) % TAP_SEQUENCE.length;
    react(TAP_SEQUENCE[tapIndex.current]);
  };
  const pullsSeen = useRef(new Set<number>());
  const pull = () => {
    pullIndex.current = (pullIndex.current + 1) % PULL_SEQUENCE.length;
    react(PULL_SEQUENCE[pullIndex.current]);
    // analytics: the first pull, and finding all four pull reactions
    pullsSeen.current.add(PULL_SEQUENCE[pullIndex.current].frame);
    track("id_card_pull", { reactions_found: pullsSeen.current.size }, "once:page");
    if (pullsSeen.current.size === PULL_SEQUENCE.length) track("id_card_all_reactions", {}, "once:session");
  };
  const dragged = useRef(false);
  const kickRef = useRef<(v: number) => void>(() => {});
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const clip = useRef<SVGGElement>(null);
  const strap = useRef<SVGSVGElement>(null);
  const hit = useRef<SVGPathElement>(null);
  const [STRAP, setStrap] = useState(STRAP_MOBILE);
  const strapLen = useRef(STRAP_MOBILE);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const sync = () => {
      strapLen.current = mq.matches ? STRAP_DESKTOP : STRAP_MOBILE;
      setStrap(strapLen.current);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  // a pull is the same gesture whether it starts on the card or on the strings
  const gestureDown = (e: React.PointerEvent<Element>) => {
    if (!e.isPrimary || e.button !== 0 || gesture.current) return;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    dragged.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const gestureMove = (e: React.PointerEvent<Element>) => {
    const start = gesture.current;
    if (!start || start.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) dragged.current = true;
  };
  const gestureUp = (e: React.PointerEvent<Element>) => {
    const start = gesture.current;
    if (!start || start.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) dragged.current = true;
    if (e.clientY - start.y >= 24) pull();
    gesture.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const gestureCancel = () => {
    gesture.current = null;
    dragged.current = true;
  };
  const gestureLost = () => {
    gesture.current = null;
  };

  useEffect(() => {
    const el = swing.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let theta = 0; // radians, + = swung right
    let omega = 0; // radians / s
    let dragging = false;
    let activePointer: number | null = null;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let lastScroll = window.scrollY;
    const t0 = last;

    const G = 26; // g / L, sets the period (about 1.2 s)
    const DAMP = 0.85;

    // the elastic: extra strap length in svg units, and its speed
    let stretch = 0;
    let vStretch = 0;
    const K = 150; // stiffness: a quick, bouncy spring
    const C = 4.5; // low damping, so it overshoots a couple of times
    const MAX = 150; // rubber-band limit when pulled
    // svg units -> css px (the strap is drawn smaller on phones)
    const scale = () => (strap.current ? strap.current.getBoundingClientRect().height / (strapLen.current + 26) : 1) || 1;
    let px = scale();
    const card = el.querySelector<HTMLElement>("[data-grab]");

    /* The hero doodles are knocked about by the card. Each one is a small
       spring around its home spot: a hit shoves and spins it, then it wobbles back. */
    type Knock = { el: SVGElement; hx: number; hy: number; r: number; x: number; y: number; vx: number; vy: number; a: number; va: number };
    let doodles: Knock[] = [];
    const measure = () => {
      doodles = Array.from(document.querySelectorAll<SVGElement>("[data-knock] > svg"))
        .map((d) => {
          const old = doodles.find((o) => o.el === d);
          const r = d.getBoundingClientRect();
          const x = old?.x ?? 0;
          const y = old?.y ?? 0;
          return {
            el: d,
            hx: r.left + r.width / 2 - x + window.scrollX,
            hy: r.top + r.height / 2 - y + window.scrollY,
            r: Math.max(r.width, r.height) / 2,
            x,
            y,
            vx: old?.vx ?? 0,
            vy: old?.vy ?? 0,
            a: old?.a ?? 0,
            va: old?.va ?? 0,
          };
        })
        .filter((d) => d.r > 0); // doodles hidden on phones measure as zero
    };
    measure();
    let prevCx = NaN;
    let prevCy = NaN;

    const collide = (dt: number) => {
      if (!card || !doodles.length) return;
      const live = document.documentElement.dataset.entered === "true";
      const cr = card.getBoundingClientRect();
      const L = cr.left + window.scrollX;
      const R = cr.right + window.scrollX;
      const T = cr.top + window.scrollY;
      const B = cr.bottom + window.scrollY;
      const cx = (L + R) / 2;
      const cy = (T + B) / 2;
      const cvx = Number.isNaN(prevCx) ? 0 : (cx - prevCx) / dt;
      const cvy = Number.isNaN(prevCy) ? 0 : (cy - prevCy) / dt;
      prevCx = cx;
      prevCy = cy;
      for (const d of doodles) {
        const dx = d.hx + d.x;
        const dy = d.hy + d.y;
        if (live) {
          // nearest point of the card to the doodle's centre
          let nx = dx - Math.max(L, Math.min(R, dx));
          let ny = dy - Math.max(T, Math.min(B, dy));
          const dist = Math.hypot(nx, ny);
          if (dist < d.r) {
            if (dist < 0.01) {
              nx = dx - cx;
              ny = dy - cy;
            }
            const n = Math.hypot(nx, ny) || 1;
            nx /= n;
            ny /= n;
            // push it clear, then throw it with the card's speed along the hit
            d.x += nx * (d.r - dist);
            d.y += ny * (d.r - dist);
            const towards = Math.max(0, cvx * nx + cvy * ny);
            const imp = Math.min(1400, towards * 1.3 + 90);
            d.vx += nx * imp;
            d.vy += ny * imp;
            d.va += (nx * cvy - ny * cvx) * 0.15 + (Math.random() - 0.5) * 240;
          }
        }
        // spring home, a little wobbly
        d.vx += (-7 * d.x - 2.4 * d.vx) * dt;
        d.vy += (-7 * d.y - 2.4 * d.vy) * dt;
        d.va += (-9 * d.a - 2.8 * d.va) * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.a += d.va * dt;
        d.el.style.translate = `${d.x.toFixed(2)}px ${d.y.toFixed(2)}px`;
        d.el.style.rotate = `${d.a.toFixed(2)}deg`;
      }
    };

    const draw = () => {
      el.style.transform = `rotate(${theta}rad)`;
      px = scale();
      const len = strapLen.current + stretch;
      // strands bow against the direction of travel, and go slack when the strap is shorter than rest
      const lag = Math.max(-14, Math.min(14, -omega * 6));
      const slack = Math.max(0, -stretch) * 0.6;
      paths.current.forEach((p, i) => {
        if (!p) return;
        const [top, bottom, bow] = STRANDS[i];
        const x0 = W / 2 + top;
        // stretched cords pull in tighter at the clip
        const x1 = W / 2 + bottom * (1 - Math.min(0.6, Math.max(0, stretch) / 200));
        const cx = W / 2 + top * 0.55 + (bow + Math.sign(bow || 1) * slack) * (1 - Math.max(0, stretch) / 260) + lag;
        p.setAttribute("d", `M${x0} 0 Q${cx} ${len * 0.55} ${x1} ${len}`);
      });
      // the wide invisible grab line follows the middle of the strands
      hit.current?.setAttribute("d", `M${W / 2} 0 Q${W / 2 + lag} ${len * 0.55} ${W / 2} ${len}`);
      clip.current?.setAttribute("transform", `translate(0 ${stretch})`);
      if (card) card.style.translate = `0 ${stretch * px}px`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!dragging) {
        const t = (now - t0) / 1000;
        const breeze = 0.9 * Math.sin(t * 0.9) + 0.45 * Math.sin(t * 2.3 + 1.7);
        const alpha = -G * Math.sin(theta) - DAMP * omega + breeze;
        omega += alpha * dt;
        theta += omega * dt;
        // the swing's pull outward stretches the cord a little at the bottom of each arc
        const rest = Math.min(30, omega * omega * 1.6);
        const a = -K * (stretch - rest) - C * vStretch;
        // two half steps keep the stiff spring stable at low frame rates
        for (let k = 0; k < 2; k++) {
          vStretch += a * (dt / 2);
          stretch += vStretch * (dt / 2);
        }
        stretch = Math.max(-40, Math.min(MAX + 30, stretch));
      }
      draw();
      collide(dt);
      if (visible) raf = requestAnimationFrame(tick);
    };

    // grab and fling
    let pivotX = 0;
    let pivotY = 0;
    let prevTheta = 0;
    let prevT = 0;
    let grabOffset = 0;
    let downX = 0;
    let downY = 0;
    let grabDist = 0;
    let prevStretch = 0;
    // pulling past rest gets harder the further you go, like rubber
    const rubber = (raw: number) => (raw > 0 ? MAX * (1 - Math.exp(-raw / MAX)) : Math.max(-30, raw * 0.35));
    const distTo = (x: number, y: number) => Math.hypot(x - pivotX, y - pivotY) / px;
    // CSS rotate is clockwise, which swings the card's bottom to the left
    const angleTo = (x: number, y: number) =>
      Math.max(-1.1, Math.min(1.1, Math.atan2(-(x - pivotX), Math.max(1, y - pivotY))));
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || dragging) return;
      // the pivot is the top centre of the strap, which never moves
      const top = el.parentElement!.getBoundingClientRect();
      pivotX = top.left + top.width / 2;
      pivotY = top.top;
      dragging = true;
      activePointer = e.pointerId;
      dragged.current = false;
      downX = e.clientX;
      downY = e.clientY;
      grabOffset = angleTo(e.clientX, e.clientY) - theta;
      px = scale();
      // the distance at which the current stretch would be zero
      grabDist = distTo(e.clientX, e.clientY) - stretch;
      prevStretch = stretch;
      prevTheta = theta;
      prevT = performance.now();
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointer) return;
      if (!dragged.current && Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
        dragged.current = true;

      }
      if (!dragged.current) return;
      const now = performance.now();
      const next = Math.max(-1.1, Math.min(1.1, angleTo(e.clientX, e.clientY) - grabOffset));
      const dt = Math.max(0.008, (now - prevT) / 1000);
      omega = (next - prevTheta) / dt;
      theta = next;
      prevTheta = next;
      const nextStretch = rubber(distTo(e.clientX, e.clientY) - grabDist);
      vStretch = (nextStretch - prevStretch) / dt;
      stretch = nextStretch;
      prevStretch = nextStretch;
      prevT = now;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== activePointer) return;
      activePointer = null;
      dragging = false;
      if (dragged.current) {
        omega = Math.max(-8, Math.min(8, omega));
        vStretch = Math.max(-1200, Math.min(1200, vStretch));
      }
    };
    // a tap swings it and gives the cord a little bounce
    kickRef.current = (v) => {
      omega += v;
      vStretch += 260;
    };
    const onResize = () => {
      px = scale();
      measure();
    };
    // doodles settle into place after the entrance, so measure again then
    const remeasure = window.setTimeout(measure, 2500);
    window.addEventListener("resize", onResize);
    // the card and the strings can both be grabbed
    const grabbable = [card, hit.current].filter(Boolean) as Element[];
    const listeners = [
      ["pointerdown", down],
      ["pointermove", move],
      ["pointerup", up],
      ["pointercancel", up],
      ["lostpointercapture", up],
    ] as const;
    grabbable.forEach((g) => listeners.forEach(([type, fn]) => g.addEventListener(type, fn as EventListener)));

    // scrolling gives it a nudge
    const onScroll = () => {
      const y = window.scrollY;
      omega += Math.max(-1.5, Math.min(1.5, (y - lastScroll) * 0.012));
      lastScroll = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // a little kick when the visitor enters from the preloader
    const kick = () => (omega += 1.6);
    const mo = new MutationObserver(() => {
      if (document.documentElement.dataset.entered === "true") {
        setTimeout(kick, 900);
        mo.disconnect();
      }
    });
    if (document.documentElement.dataset.entered === "true") omega = 0.9;
    else mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-entered"] });

    // only animate while on screen
    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(el);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(remeasure);
      doodles.forEach((d) => {
        d.el.style.translate = "";
        d.el.style.rotate = "";
      });
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      grabbable.forEach((g) => listeners.forEach(([type, fn]) => g.removeEventListener(type, fn as EventListener)));
    };
  }, []);

  return (
    <div className={s.badgeDrop}>
      <span className={s.badgeNote} aria-hidden="true">
        <span>don&rsquo;t pull me</span>
        <svg viewBox="0 0 60 40">
          <path d="M4 6 C 22 4, 40 12, 50 30 M41 27 L51 32 L53 21" />
        </svg>
      </span>
      <div className={s.badge} ref={swing}>
        <svg ref={strap} className={s.strap} viewBox={`0 0 ${W} ${STRAP + 26}`} aria-hidden="true">
          {STRANDS.map(([top, bottom, bow], i) => (
            <path
              key={i}
              ref={(p) => {
                paths.current[i] = p;
              }}
              d={`M${W / 2 + top} 0 Q${W / 2 + top * 0.55 + bow} ${STRAP * 0.55} ${W / 2 + bottom} ${STRAP}`}
            />
          ))}
          {/* an invisible, finger-wide line over the strands, so they can be pulled too */}
          <path
            ref={hit}
            className={s.strapGrab}
            data-strap-grab
            d={`M${W / 2} 0 Q${W / 2} ${STRAP * 0.55} ${W / 2} ${STRAP}`}
            onPointerDown={gestureDown}
            onPointerMove={gestureMove}
            onPointerUp={gestureUp}
            onPointerCancel={gestureCancel}
            onLostPointerCapture={gestureLost}
          />
          {/* the clip: a loop the strands gather into, and a tab down to the card; it rides the stretch */}
          <g ref={clip}>
            <rect x={W / 2 - 6} y={STRAP - 4} width="12" height="12" rx="5" />
            <circle cx={W / 2} cy={STRAP + 2} r="2" />
            <path d={`M${W / 2 - 4} ${STRAP + 8} L${W / 2 - 4} ${STRAP + 24} M${W / 2 + 4} ${STRAP + 8} L${W / 2 + 4} ${STRAP + 24}`} />
          </g>
        </svg>
        <button
          type="button"
          className={s.badgeCard}
          data-grab
          aria-label="Change Vishnu’s expression"
          aria-describedby="badge-instructions"
          aria-keyshortcuts="ArrowDown"
          onPointerDown={gestureDown}
          onPointerMove={gestureMove}
          onPointerUp={gestureUp}
          onPointerCancel={gestureCancel}
          onLostPointerCapture={gestureLost}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              if (!e.repeat) pull();
            }
          }}
          onClick={(e) => {
            if (e.detail !== 0 && dragged.current) { dragged.current = false; return; }
            tap();
            kickRef.current(Math.random() > 0.5 ? 1.4 : -1.4);
          }}
        >
          <span className={s.badgeHello}>the unofficial me</span>
          <span className={s.badgeFaceBox}>
            {artFailed ? (
              <Image src="/images/sketch-face-ink.webp" alt="Vishnu’s ink portrait" width={469} height={520} className={s.badgeFace} data-on="true" />
            ) : (
              <span className={s.badgeAtlasWindow}>
                <Image
                  src="/images/vishnu-expressions.png"
                  alt={`Vishnu: ${EXPRESSIONS[frame]}`}
                  width={1774}
                  height={887}
                  sizes="(max-width: 700px) 540px, 770px"
                  preload
                  draggable={false}
                  onError={() => setArtFailed(true)}
                  className={s.badgeAtlas}
                  style={{ left: `${-(frame % 4) * 100}%`, top: `${-Math.floor(frame / 4) * 100}%` }}
                />
              </span>
            )}
          </span>
          <span className={s.badgeRoast}>{caption}</span>
        </button>
      </div>
      <span className={s.badgeTouchNote} aria-hidden="true">
        <svg viewBox="0 0 60 40"><path d="M55 32 C36 35, 17 26, 8 9 M7 20 L7 8 L19 10" /></svg>
        <span>don&rsquo;t touch me</span>
      </span>
      <span id="badge-instructions" className="sr-only">Tap or press Enter or Space for another expression. Pull down, or press Down Arrow while focused, for a pull reaction.</span>
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</span>
    </div>
  );
}
