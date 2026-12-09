"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { audio } from "@/lib/audio/AudioManager";
import { track } from "@/lib/analytics";
import type { ComputerScene } from "@/lib/three/computerScene";
import { HERO_IN_EVENT, PORTAL_REPLAY, PORTAL_SEEN, REPLAY_EVENT, navState } from "./replay";
import styles from "./ComputerPortal.module.css";

type Mode = "cinematic" | "static" | "collapsed";
type Phase = "off" | "boot" | "popup" | "loading" | "portfolio";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** the BIOS / popup surface, mapped onto the whole 4:3 glass */
const OS_W = 1200;
const OS_H = 900;
const SCREEN_HEX: Record<Phase, number> = {
  off: 0x141613,
  boot: 0x080a08,
  popup: 0x080a08,
  loading: 0x080a08,
  portfolio: 0xf2efe6,
};

/** Does the hero copy need more than one viewport? (Decorative fragments may overflow; they don't count.) */
function heroOverflows(layer: HTMLElement, vh: number) {
  const fit = layer.querySelector<HTMLElement>("[data-hero-fit]");
  if (!fit) return false;
  return fit.offsetTop + fit.scrollHeight > vh + 4;
}

/**
 * SCENE 00 + 01 — IT ALL STARTED WITH A COMPUTER / SCROLL. LET ME SHOW YOU MY WORLD.
 *
 * 1. The 3D computer rises in on a light, noisy canvas. Nothing else is on screen.
 * 2. Power: LEDs, a CRT flash, then a BIOS boot runs on the monitor.
 * 3. A popup asks to open the portfolio. Scrolling is held until it is
 *    clicked (or Enter is pressed — the button takes focus).
 * 4. "Open portfolio" plays the loader, then the page glides through the
 *    push-in by itself (scrolling back up zooms out again). The screen
 *    content is the real hero, mapped with a CSS
 *    homography; at landing the matrix is the identity and you are on it.
 */
export function ComputerPortal({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const heroLayer = useRef<HTMLDivElement>(null);
  const osLayer = useRef<HTMLDivElement>(null);
  const heroInner = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const openBtn = useRef<HTMLButtonElement>(null);
  const memRef = useRef<HTMLSpanElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const loaderPct = useRef<HTMLSpanElement>(null);
  const loaderMsg = useRef<HTMLParagraphElement>(null);
  const [withSound, setWithSound] = useState(false);

  const [mode, setMode] = useState<Mode | null>(null);
  const modeRef = useRef<Mode | null>(null);
  const forcedStatic = useRef(false);
  const fitFallback = useRef(false);
  const progress = useRef(0);
  const three = useRef<ComputerScene | null>(null);
  const timers = useRef<number[]>([]);
  const heroIn = useRef(false);
  const phase = useRef<Phase>("off");

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  const revealHero = useCallback(() => {
    if (heroIn.current || !heroLayer.current) return;
    heroIn.current = true;
    heroLayer.current.dataset.in = "1";
    window.dispatchEvent(new Event(HERO_IN_EVENT));
  }, []);

  /** Hold the page still while the computer boots and asks to be opened. */
  const lockScroll = (on: boolean) => {
    document.documentElement.classList.toggle("portal-locked", on);
  };

  const setPhase = useCallback((ph: Phase) => {
    phase.current = ph;
    if (root.current) root.current.dataset.phase = ph;
    three.current?.setScreen(SCREEN_HEX[ph]);
    lockScroll(modeRef.current === "cinematic" && ph !== "portfolio");
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    three.current?.power(true);
    setPhase("portfolio");
    // in the cinematic the hero animates in while the camera pushes into the glass
    if (modeRef.current !== "cinematic" || progress.current > 0.6) revealHero();
    try {
      sessionStorage.setItem(PORTAL_SEEN, "1");
    } catch {
      /* ignore */
    }
  }, [revealHero, setPhase]);

  /** Frames 00–03: rise in → power → BIOS → popup. */
  const startSequence = useCallback(() => {
    clearTimers();
    const s = three.current;
    setPhase("off");
    s?.power(false);
    s?.enter();
    at(900, () => {
      s?.power(true);
      s?.flash();
      setPhase("boot");
      if (audio.getState().running) audio.startup();
      // memory count-up, like the real thing
      const t0 = performance.now();
      const count = () => {
        const k = Math.min(65536, Math.round(((performance.now() - t0) / 700) * 65536));
        if (memRef.current) memRef.current.textContent = String(k);
        if (k < 65536 && phase.current === "boot") requestAnimationFrame(count);
      };
      at(520, () => requestAnimationFrame(count));
    });
    at(3600, () => {
      setPhase("popup");
      audio.sfx("blip");
      window.setTimeout(() => openBtn.current?.focus({ preventScroll: true }), 300);
    });
  }, [setPhase]);

  /** After "Open portfolio": glide the page through the push-in so the camera
   *  zooms into the screen by itself. Any wheel, touch or key hands control back. */
  const autoZoom = () => {
    const r = root.current;
    if (!r || modeRef.current !== "cinematic") return;
    const end = r.getBoundingClientRect().top + window.scrollY + r.offsetHeight - window.innerHeight;
    const from = window.scrollY;
    if (end <= from) return;
    const t0 = performance.now();
    const dur = 2400;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    let stopped = false;
    const stop = () => {
      stopped = true;
      ["wheel", "touchstart", "keydown"].forEach((e) => window.removeEventListener(e, stop));
    };
    ["wheel", "touchstart", "keydown"].forEach((e) => window.addEventListener(e, stop, { passive: true }));
    const step = (now: number) => {
      if (stopped) return;
      const k = Math.min(1, (now - t0) / dur);
      window.scrollTo({ top: from + (end - from) * ease(k), behavior: "instant" });
      if (k < 1) requestAnimationFrame(step);
      else stop();
    };
    requestAnimationFrame(step);
  };

  const openPortfolio = async () => {
    if (phase.current !== "popup") return;
    if (withSound && !audio.getState().enabled) {
      await audio.enable();
      track("sound_enabled", { from: "popup" });
    }
    audio.sfx("click");
    setPhase("loading");
    at(1000, () => {
      audio.sfx("chime");
      finish();
      autoZoom();
    });
  };

  /* ------------------------------------------------------- choose mode */
  const decided = useRef(false);
  useIso(() => {
    if (decided.current) return; // StrictMode re-runs effects; decide once per mount
    decided.current = true;
    const html = document.documentElement;
    html.dataset.portalReady = "1";
    forcedStatic.current = html.classList.contains("portal-static");
    let m: Mode = forcedStatic.current ? "static" : "cinematic";
    let replay = false;
    let seen = false;
    try {
      replay = sessionStorage.getItem(PORTAL_REPLAY) === "1";
      sessionStorage.removeItem(PORTAL_REPLAY);
      seen = sessionStorage.getItem(PORTAL_SEEN) === "1";
    } catch {
      /* ignore */
    }
    const fullLoadOfHome = navState.portalMounts === 0 && navState.firstPath === "/";
    navState.portalMounts++;
    if (m === "cinematic" && !replay && !fullLoadOfHome && seen) m = "collapsed";
    if (replay) window.scrollTo(0, 0);
    setMode(m);
  }, []);

  useIso(() => {
    modeRef.current = mode;
    if (!mode) return;
    const html = document.documentElement;
    html.classList.remove("portal-cinematic", "portal-static", "portal-collapsed");
    html.classList.add(`portal-${mode}`);
    if (mode !== "cinematic") {
      html.classList.remove("portal-intro");
      html.style.removeProperty("--crt-in");
      lockScroll(false);
    }
    return () => {
      html.classList.remove("portal-intro");
      html.style.removeProperty("--crt-in");
      lockScroll(false);
    };
  }, [mode]);

  /* -------------------------------------------- replay requests (nav etc.) */
  useEffect(() => {
    const onReplay = () => {
      try {
        sessionStorage.removeItem(PORTAL_REPLAY);
      } catch {
        /* ignore */
      }
      window.scrollTo(0, 0);
      heroIn.current = false;
      if (heroLayer.current) delete heroLayer.current.dataset.in;
      setMode((m) => {
        const next = forcedStatic.current ? "static" : "cinematic";
        if (m === next && three.current) next === "cinematic" ? startSequence() : finish();
        return next;
      });
    };
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_EVENT, onReplay);
  }, [startSequence, finish]);

  useEffect(() => {
    if (mode === "collapsed") revealHero();
  }, [mode, revealHero]);

  /* -------------------------------------- static-by-fit: retry cinematic */
  useEffect(() => {
    if (mode !== "static" || forcedStatic.current || !fitFallback.current) return;
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        if (heroLayer.current && !heroOverflows(heroLayer.current, window.innerHeight)) {
          fitFallback.current = false;
          setMode("cinematic");
        }
      }, 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
    };
  }, [mode]);

  /* -------------------------------------- the 3D scene + camera push-in */
  useEffect(() => {
    if (mode !== "cinematic" && mode !== "static") return;
    const st = stage.current!;
    const r = root.current!;
    const hero = heroLayer.current!;
    const inner = heroInner.current!;
    const cv = canvas.current!;
    const cinematic = mode === "cinematic";
    const html = document.documentElement;

    let killed = false;
    let cleanup: (() => void) | null = null;
    let lastInert: boolean | null = null;
    let landed = false;
    let completed = false;
    const armed = { rise: true, whoosh: true, digital: true, back: false };
    let W = 1;
    let H = 1;
    let matrixFn: ((w: number, h: number, q: [number, number][]) => string) | null = null;

    const onFrame = (quad: [number, number][], screenQuad: [number, number][]) => {
      if (!cinematic || !matrixFn) return;
      if (osLayer.current && phase.current !== "portfolio") osLayer.current.style.transform = matrixFn(OS_W, OS_H, screenQuad);
      if (progress.current >= 0.995) {
        if (!landed) {
          hero.style.transform = "none";
          scene.current!.style.visibility = "hidden";
          landed = true;
        }
        return;
      }
      if (landed) {
        scene.current!.style.visibility = "visible";
        landed = false;
      }
      hero.style.transform = matrixFn(W, H, quad);
    };

    const render = (p: number) => {
      progress.current = p;
      three.current?.setProgress(p);
      if (glass.current) glass.current.style.opacity = String(1 - clamp((p - 0.7) / 0.24));
      const inert = p < 0.9;
      if (inert !== lastInert) {
        inner.inert = inert;
        lastInert = inert;
      }
      html.classList.toggle("portal-intro", p < 0.92);
      // the CRT frame takes over as the 3D bezel reaches the viewport edge
      html.style.setProperty("--crt-in", (clamp((p - 0.84) / 0.13)).toFixed(3));
      r.dataset.audioScene = p < 0.86 ? "opening" : "hero";
      if (p > 0.02 && phase.current !== "portfolio") finish();
      if (p > 0.6 && phase.current === "portfolio") revealHero();

      if (armed.rise && p > 0.08) {
        audio.sfx("rise");
        armed.rise = false;
      } else if (!armed.rise && p < 0.03) armed.rise = true;
      if (armed.whoosh && p > 0.4) {
        audio.sfx("whoosh");
        armed.whoosh = false;
        armed.back = true;
      } else if (!armed.whoosh && p < 0.3) armed.whoosh = true;
      if (armed.digital && p > 0.82) {
        audio.sfx("digital");
        armed.digital = false;
      } else if (!armed.digital && p < 0.7) armed.digital = true;
      if (armed.back && p < 0.3) {
        audio.sfx("whoosh");
        armed.back = false;
      }
      if (!completed && p > 0.98) {
        completed = true;
        track("intro_completed", {});
      }
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || progress.current > 0.15) return;
      three.current?.setPointer((e.clientX / W) * 2 - 1, (e.clientY / H) * 2 - 1);
    };

    /* ---- preloader: logo, a line and a real percentage, until the room has loaded */
    let shown = 0;
    let target = 0;
    let raf = 0;
    let doneLoad: () => void = () => {};
    // casual lines, like texting a friend who just walked in
    const LINES: [number, string][] = [
      [0, "Hey, welcome to my desk."],
      [0.45, "Please wait while I plug in my PC…"],
    ];
    let lineAt = -1;
    const setLine = (f: number) => {
      let i = 0;
      while (i + 1 < LINES.length && f >= LINES[i + 1][0]) i++;
      if (i === lineAt || !loaderMsg.current) return;
      lineAt = i;
      const el = loaderMsg.current;
      el.textContent = LINES[i][1];
      el.classList.remove(styles.typing);
      el.style.setProperty("--chars", String(LINES[i][1].length));
      el.style.setProperty("--w", `${el.scrollWidth + 4}px`); // measured: the pixel font is not monospaced
      void el.offsetWidth; // restart the typing animation
      el.classList.add(styles.typing);
    };
    const loaded = new Promise<void>((res) => (doneLoad = res));
    // each line gets its typing time plus 2 s to be read before the next one (or the room)
    const TYPE_MS = 34;
    const HOLD_MS = 2000;
    const dwell = LINES.map(([, t]) => t.length * TYPE_MS + HOLD_MS);
    const t0 = performance.now();
    /** how far the bar may be by now: line k owns the stretch up to the next line's threshold */
    const timeCap = (now: number) => {
      let el = now - t0;
      for (let k = 0; k < LINES.length; k++) {
        const from = LINES[k][0];
        const to = k + 1 < LINES.length ? LINES[k + 1][0] : 1;
        if (el < dwell[k]) return from + (to - from) * (el / dwell[k]);
        el -= dwell[k];
      }
      return 1;
    };
    const paint = (now: number) => {
      const goal = Math.min(target, timeCap(now));
      shown += Math.max((goal - shown) * 0.12, 0);
      if (goal - shown < 0.002) shown = goal;
      const pct = Math.round(shown * 100);
      loader.current?.style.setProperty("--load", String(shown));
      if (loaderPct.current) loaderPct.current.textContent = String(pct).padStart(2, "0");
      loader.current?.setAttribute("aria-valuenow", String(pct));
      setLine(shown);
      if (shown >= 1) {
        window.setTimeout(() => {
          hideLoader();
          doneLoad();
        }, 250);
        return;
      }
      raf = requestAnimationFrame(paint);
    };
    function setLoad(f: number) {
      target = Math.max(target, Math.min(1, f));
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function hideLoader() {
      cancelAnimationFrame(raf);
      if (loader.current) loader.current.dataset.done = "1";
    }
    setLoad(0.03);
    const loaderGuard = window.setTimeout(() => setLoad(1), 20000); // never trap anyone behind it

    (async () => {
      let mod: typeof import("@/lib/three/computerScene");
      try {
        mod = await import("@/lib/three/computerScene");
      } catch {
        hideLoader();
        if (!killed) setMode("collapsed");
        return;
      }
      if (killed) return;
      matrixFn = mod.quadMatrix;
      let s: ComputerScene;
      try {
        s = mod.createComputerScene(cv, { still: !cinematic, onFrame, onProgress: setLoad, onReady: () => setLoad(1) });
      } catch {
        hideLoader();
        setMode("collapsed"); // no WebGL: straight to the hero
        return;
      }
      three.current = s;

      const size = () => {
        W = st.clientWidth;
        H = st.clientHeight;
        s.resize(W, H);
        if (cinematic && heroOverflows(hero, H)) {
          fitFallback.current = true;
          setMode("static");
        }
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(st);

      if (!cinematic) {
        finish();
        cleanup = () => ro.disconnect();
        return;
      }

      track("intro_viewed", {});
      st.addEventListener("pointermove", onPointer);
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (killed) return;
      gsap.registerPlugin(ScrollTrigger);
      const proxy = { p: 0 };
      const tween = gsap.to(proxy, {
        p: 1,
        ease: "none",
        onUpdate: () => render(proxy.p),
        scrollTrigger: { trigger: r, start: "top top", end: "bottom bottom", scrub: 0.5 },
      });
      const start = tween.scrollTrigger?.progress ?? 0;
      render(start);
      if (start > 0.02 || phase.current === "portfolio") finish();
      else loaded.then(() => !killed && startSequence());
      cleanup = () => {
        ro.disconnect();
        st.removeEventListener("pointermove", onPointer);
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    })();

    return () => {
      killed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(loaderGuard);
      clearTimers();
      cleanup?.();
      three.current?.dispose();
      three.current = null;
      hero.removeAttribute("style");
      inner.inert = false;
      if (scene.current) scene.current.removeAttribute("style");
      html.classList.remove("portal-intro");
      html.style.removeProperty("--crt-in");
      lockScroll(false);
      delete r.dataset.audioScene;
    };
  }, [mode, startSequence, finish, revealHero]);

  /* ---------------------------------------------------------- actions */
  const skipIntro = () => {
    track("intro_skipped", { at: Math.round(progress.current * 100) });
    finish();
    const r = root.current;
    if (mode === "cinematic" && r) {
      const top = r.getBoundingClientRect().top + window.scrollY + r.offsetHeight - window.innerHeight;
      window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    } else {
      document.getElementById("hero")?.scrollIntoView();
    }
    window.setTimeout(() => document.getElementById("hero-title")?.focus({ preventScroll: true }), 80);
  };

  return (
    <section ref={root} className={styles.portal} aria-label="Introduction" data-audio-scene="opening" data-phase="off">
      <div ref={loader} className={styles.loader} role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.loaderLogo} src="/images/brand/logo-script.svg" alt="Vishnu Prem" width={1070} height={787} />
        <div className={styles.loaderLine} aria-hidden="true">
          <i />
        </div>
        <p ref={loaderMsg} className={styles.loaderMsg} aria-live="polite">
          Hey, welcome to my desk.
        </p>
        <p className={`t-mono ${styles.loaderPct}`} aria-hidden="true">
          <span ref={loaderPct}>00</span>%
        </p>
      </div>
      <div ref={stage} className={styles.stage}>
        <div ref={scene} className={styles.scene} data-nav-surface="ivory">
          <div className={styles.canvasBg} aria-hidden="true">
            <i className={styles.grunge} />
            <i className={styles.leak} />
            <i className={styles.noise} />
          </div>
          <canvas
            ref={canvas}
            className={styles.canvas}
            role="img"
            aria-label="A student's room in a Kerala home in 2006, late afternoon: a beige CRT computer on a wooden study table, schoolbooks, a calendar, and coconut palms over the backwater through the barred window."
          />
          <button type="button" className={styles.skip} onClick={skipIntro}>
            Skip intro
          </button>
          <a href="#hero" className={`t-mono ${styles.continue}`}>
            Continue ↓
          </a>
        </div>

        <div ref={heroLayer} className={styles.heroLayer} data-hero-layer>
          <div ref={heroInner} className={styles.heroInner}>
            {children}
          </div>

          <div ref={glass} className={styles.glass} aria-hidden="true" />
        </div>

          {/* what the monitor shows before the portfolio loads */}
          <div ref={osLayer} className={styles.os}>
            <div className={styles.boot} aria-hidden="true">
              <p className={styles.bootHead}>
                <span>VRP BIOS v1.98</span>
                <span>(C) Kerala Microsystems</span>
              </p>
              <p>CPU : Curiosity @ 1995 MHz</p>
              <p>
                Memory Test : <span ref={memRef}>0</span>K OK
              </p>
              <p>Detecting drives ... CD-ROM, 3.5&quot; floppy</p>
              <p>Detecting IDE ...... Imagination</p>
              <p>Loading VISHNU.SYS</p>
              <p className={styles.bootBar}>
                <i />
              </p>
              <p className={styles.bootFoot}>Press DEL to enter SETUP</p>
            </div>

            <div className={styles.popupWrap}>
              {/* a 2006 desktop behind the dialog: original hill-and-sky wallpaper, icons, taskbar */}
              <div className={styles.desktop} aria-hidden="true">
                <ul className={styles.icons}>
                  <li><i className={styles.icoPc} />My Computer</li>
                  <li><i className={styles.icoDocs} />My Documents</li>
                  <li><i className={styles.icoBin} />Recycle Bin</li>
                  <li><i className={styles.icoNote} />Notes.txt</li>
                </ul>
                <div className={styles.taskbar}>
                  <span className={styles.start}>start</span>
                  <span className={styles.taskItem}>vishnu_final_finaloffinal1.exe</span>
                  <span className={styles.tray}>5:27 PM</span>
                </div>
              </div>
              <div className={styles.win} role="dialog" aria-labelledby="os-title" aria-describedby="os-desc">
                <div className={styles.titlebar}>
                  <span className={styles.winName}>vishnu_final_finaloffinal1.exe</span>
                  <span className={styles.winBtns} aria-hidden="true">
                    <i>_</i>
                    <i>×</i>
                  </span>
                </div>
                <div className={styles.winBody}>
                  <svg className={styles.winIcon} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
                    <path d="M3 3h26v20H3z" fill="#e9e3d3" />
                    <path d="M5 5h22v15H5z" fill="#f2efe6" />
                    <path d="M7 8h12v3H7z" fill="#141512" />
                    <path d="M7 13h8v2H7z" fill="#d94a38" />
                    <path d="M12 23h8v3h-8zM8 26h16v2H8z" fill="#cfc7b3" />
                  </svg>
                  <div>
                    <p id="os-title" className={styles.winTitle}>
                      Vishnu R Prem — Portfolio
                    </p>
                    <p id="os-desc" className={styles.winText}>
                      Product designer from Kerala. Open the portfolio to begin.
                    </p>
                    <div className={styles.winLoad} aria-hidden="true">
                      <i />
                    </div>
                    <div className={styles.winActions}>
                      <button ref={openBtn} type="button" className={styles.openBtn} onClick={openPortfolio}>
                        Open portfolio ▸
                      </button>
                      <label className={styles.soundCheck}>
                        <input type="checkbox" checked={withSound} onChange={(e) => setWithSound(e.target.checked)} />
                        <span>With sound</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

      </div>
    </section>
  );
}
