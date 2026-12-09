/**
 * The opening scene: a student's computer room in Kerala, 2006.
 *
 * Modelled, lit and baked in Blender (tools/blender/kerala_room.py). The
 * browser only draws what Blender already calculated: every surface carries
 * its final light (sun through the side window, bar and leaf shadows, bounce,
 * CRT glow) in a baked texture, so it renders unlit and costs almost nothing.
 * The view through the window is two layered cards (near foliage, far
 * backwater) that move with real parallax as the camera pushes in.
 *
 * Live parts stay here: the CRT glass (its colour follows the boot sequence)
 * and the power LEDs. The scene renders on demand only and reports the
 * projected corners of the glass so the real HTML can be mapped onto it.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { animateCard, createDust, createShafts, leafDapple, swayPlants } from "./sceneMotion";

export const SCREEN_W = 1.2;
export const SCREEN_H = 0.9;
const SCREEN_POS = new THREE.Vector3(0, 0.93, 0.1315);
const ASSETS = "/scene/";

// the Blender hero camera (35 mm on a 36 mm sensor)
const CAM_POS = new THREE.Vector3(0, 1.8, 10);
const CAM_TGT = new THREE.Vector3(0, 0.59, -1.5);
const HFOV = 2 * Math.atan(18 / 35);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export type Corners = [x: number, y: number][]; // TL, TR, BR, BL in CSS pixels

export type ComputerScene = {
  resize: (w: number, h: number) => void;
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  power: (on: boolean) => void;
  /** CRT glass colour (dark while booting, paper once the portfolio loads). */
  setScreen: (hex: number) => void;
  flash: () => void;
  enter: () => void;
  /** Corners of the visible-at-landing screen region, projected to pixels. */
  heroQuad: () => Corners;
  renderNow: () => void;
  dispose: () => void;
};

type SceneMeta = {
  cards: { name: string; file: string; center: [number, number, number]; size: [number, number]; alpha: boolean; mirror?: number }[];
  textures: Record<string, string>;
};

export function createComputerScene(
  canvas: HTMLCanvasElement,
  opts: {
    still?: boolean;
    onFrame?: (quad: Corners, screenQuad: Corners) => void;
    onReady?: () => void;
    /** 0..1 while the room's assets download (for the preloader) */
    onProgress?: (f: number) => void;
  } = {},
): ComputerScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // the bake is already graded (AgX)
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.03, 4000);
  const root = new THREE.Group();
  scene.add(root);
  const lift = new THREE.Group(); // the computer + live parts
  root.add(lift);

  // ------------------------------------------------------------ live parts
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x141613, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), screenMat);
  screen.position.copy(SCREEN_POS);
  lift.add(screen);
  const ledOff = new THREE.MeshBasicMaterial({ color: 0x3d3f38 });
  const ledOn = new THREE.MeshBasicMaterial({ color: 0x7dff7a, toneMapped: false });
  const ledAmber = new THREE.MeshBasicMaterial({ color: 0xffb54a, toneMapped: false });
  const ledGeo = new THREE.SphereGeometry(1, 16, 12);
  const led = (r: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(ledGeo, ledOff);
    m.scale.setScalar(r);
    m.position.set(x, y, z);
    lift.add(m);
    return m;
  };
  const monLed = led(0.013, 0.66, 0.3, 0.122);
  const towerLed = led(0.013, 1.54, 0.22, 0.336);
  const hddLed = led(0.011, 1.54, 0.18, 0.336);

  // ambient motion: only in the cinematic intro, never with reduced motion
  const clock = { value: 0 };
  const motion = !opts.still && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let powered = false;
  let blinkUntil = 0;
  let nextBlink = 0;

  // ------------------------------------------------------------ the bake
  const owned: { dispose: () => void }[] = [ledGeo, screen.geometry, screenMat, ledOff, ledOn, ledAmber];
  let killed = false;
  const small = Math.min(window.screen.width, window.screen.height) < 820;
  // every asset goes through one manager so the preloader can show real progress
  const manager = new THREE.LoadingManager();
  let reported = 0;
  const report = (f: number) => {
    if (f <= reported) return;
    reported = f;
    opts.onProgress?.(f);
  };
  manager.onProgress = (_url, loaded, total) => report(0.08 + 0.87 * (loaded / Math.max(total, 1)));
  const texLoader = new THREE.TextureLoader(manager);
  const loadTex = (file: string, flip: boolean) =>
    texLoader.loadAsync(ASSETS + file).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = flip;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      owned.push(t);
      return t;
    });
  const draco = new DRACOLoader(manager).setDecoderPath("/draco/");
  const gltf = new GLTFLoader(manager).setDRACOLoader(draco);

  (async () => {
    const meta: SceneMeta = await fetch(ASSETS + "scene.json").then((r) => r.json());
    report(0.08);
    const [model, ...maps] = await Promise.all([
      gltf.loadAsync(ASSETS + "room.glb"),
      ...Object.values(meta.textures).map((n) => loadTex(`${n}${small ? "-sm" : ""}.webp`, false)),
    ]);
    const cards = await Promise.all(meta.cards.map((c) => loadTex(c.file, true)));
    if (killed) return;
    const byName = Object.fromEntries(Object.keys(meta.textures).map((k, i) => [k, maps[i]]));
    const meshes: THREE.Mesh[] = [];
    model.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
    });
    for (const m of meshes) {
      const key = Object.keys(byName).find((k) => m.name.startsWith(k) || m.parent?.name.startsWith(k));
      // leaves and paper are single sheets: draw both faces
      const side = key === "Props" ? THREE.DoubleSide : THREE.FrontSide;
      const mat = new THREE.MeshBasicMaterial({ map: key ? byName[key] : null, toneMapped: false, side });
      owned.push(mat, m.geometry);
      m.material = mat;
      if (motion && key === "Props") swayPlants(mat, clock);
      if (motion && (key === "Room" || key === "Furniture")) leafDapple(mat, clock, key);
      (key === "Computer" ? lift : root).attach(m);
    }
    meta.cards.forEach((c, i) => {
      // the photo sits in the middle of a larger card, mirrored past its edges,
      // so no border shows from any camera on the push-in
      const k = c.mirror ?? 1;
      if (k > 1) {
        cards[i].wrapS = cards[i].wrapT = THREE.MirroredRepeatWrapping;
        cards[i].repeat.set(k, k);
        cards[i].offset.set((1 - k) / 2, (1 - k) / 2);
      }
      const mat = new THREE.MeshBasicMaterial({ map: cards[i], transparent: c.alpha, depthWrite: !c.alpha, toneMapped: false });
      const geo = new THREE.PlaneGeometry(c.size[0] * k, c.size[1] * k);
      owned.push(mat, geo);
      if (motion) animateCard(mat, clock, c.name);
      const card = new THREE.Mesh(geo, mat);
      card.position.set(...c.center);
      card.renderOrder = c.alpha ? 1 : 0;
      root.add(card);
    });
    if (motion) {
      const dust = createDust(small ? 110 : 240, clock, renderer.getPixelRatio());
      const shafts = createShafts(clock);
      root.add(dust.object, shafts.object);
      owned.push(dust, shafts);
    }
    draco.dispose();
    report(1);
    opts.onReady?.();
    request();
  })().catch(() => {
    /* the live screen still works; the room just stays out */
  });

  // ---------------------------------------------------------------- camera
  let W = 1;
  let H = 1;
  let progress = 0;
  let px = 0;
  let py = 0;
  let tpx = 0;
  let tpy = 0;
  let raf = 0;
  let flashUntil = 0;
  let screenHex = 0x141613;
  let enterT = opts.still ? 1 : 0;
  let enterStart = 0;

  const heroDir = CAM_POS.clone().sub(CAM_TGT).normalize();

  /** wide screens: exactly the Blender framing; narrow ones: closer on the computer */
  const overview = () => {
    const aspect = W / H;
    if (aspect >= 1.15) {
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(HFOV / 2) / aspect));
      return { target: CAM_TGT.clone(), dir: heroDir, dist: CAM_POS.distanceTo(CAM_TGT) };
    }
    camera.fov = 36;
    const hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(18)) * aspect);
    const target = new THREE.Vector3(0.2, 1.05, 0);
    return { target, dir: heroDir, dist: 1.85 / Math.tan(hf / 2) };
  };

  /** The part of the screen that exactly fills the viewport at landing. */
  const landing = () => {
    const aspect = W / H;
    const rw = aspect >= SCREEN_W / SCREEN_H ? SCREEN_W : SCREEN_H * aspect;
    const rh = rw / aspect;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    return { rw, rh, dist: rh / 2 / Math.tan(vfov / 2) };
  };

  const v = new THREE.Vector3();
  const screenWorld = new THREE.Vector3();
  const normalWorld = new THREE.Vector3();

  const update = () => {
    const p = progress;
    const e = ease(clamp((p - 0.03) / 0.94));
    const en = easeOut(clamp(enterT));
    root.rotation.y = (1 - e) * px * 0.035;
    root.rotation.x = (1 - e) * py * 0.012;
    lift.position.y = 0;
    root.updateMatrixWorld(true);

    screenWorld.setFromMatrixPosition(screen.matrixWorld);
    normalWorld.set(0, 0, 1).transformDirection(screen.matrixWorld);

    const o = overview();
    camera.updateProjectionMatrix();
    const l = landing();
    const target = v.copy(o.target).lerp(screenWorld, e);
    const dir = o.dir.clone().lerp(normalWorld, e).normalize();
    // a breath of push-in while the room "enters"
    const dist = Math.exp(THREE.MathUtils.lerp(Math.log(o.dist * (1 + (1 - en) * 0.04)), Math.log(l.dist), e));
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);

    const now = performance.now();
    screenMat.color.setHex(now < flashUntil ? 0xf7fbf2 : screenHex);
  };

  /** full = the whole 4:3 glass; otherwise the viewport-shaped landing rect */
  const quad = (full = false): Corners => {
    const { rw, rh } = full ? { rw: SCREEN_W, rh: SCREEN_H } : landing();
    return [
      [-rw / 2, rh / 2],
      [rw / 2, rh / 2],
      [rw / 2, -rh / 2],
      [-rw / 2, -rh / 2],
    ].map(([x, y]) => {
      v.set(x, y, 0).applyMatrix4(screen.matrixWorld).project(camera);
      return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H] as [number, number];
    });
  };

  let lastQuad = "";
  const draw = () => {
    update();
    renderer.render(scene, camera);
    const q = quad();
    const fq = quad(true);
    const k = q.concat(fq).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    if (k !== lastQuad) {
      lastQuad = k;
      opts.onFrame?.(q, fq);
    }
  };

  let frame = 0;
  const alive = () => motion && progress < 0.97 && !document.hidden;

  const tick = () => {
    raf = 0;
    let more = false;
    if (enterT < 1) {
      enterT = clamp((performance.now() - enterStart) / 1400);
      more = true;
    }
    px += (tpx - px) * 0.08;
    py += (tpy - py) * 0.08;
    if (Math.abs(tpx - px) > 0.001 || Math.abs(tpy - py) > 0.001) more = true;
    const now = performance.now();
    if (now < flashUntil + 40) more = true;
    if (alive()) {
      more = true;
      clock.value = now / 1000;
      // the disk LED flickers now and then, like a busy old drive
      if (powered && now > nextBlink) {
        blinkUntil = now + 50 + Math.random() * 180;
        nextBlink = now + 500 + Math.random() * (Math.random() < 0.3 ? 400 : 3600);
      }
      hddLed.material = powered ? (now < blinkUntil ? ledAmber : ledOff) : ledOff;
    }
    // phones: ambient frames at 30 fps
    frame++;
    if (!(small && alive() && frame % 2 && enterT >= 1 && now > flashUntil + 40)) draw();
    if (more) raf = requestAnimationFrame(tick);
  };
  function request() {
    if (!raf) raf = requestAnimationFrame(tick);
  }

  document.addEventListener("visibilitychange", request);

  return {
    resize(w, h) {
      W = Math.max(1, w);
      H = Math.max(1, h);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      lastQuad = "";
      draw();
    },
    setProgress(p) {
      const wasAlive = alive();
      progress = p;
      if (raf) return;
      draw();
      if (!wasAlive && alive()) request();
    },
    setPointer(x, y) {
      tpx = x;
      tpy = y;
      request();
    },
    setScreen(hex) {
      screenHex = hex;
      request();
    },
    power(on) {
      powered = on;
      monLed.material = on ? ledOn : ledOff;
      towerLed.material = on ? ledOn : ledOff;
      hddLed.material = on ? ledAmber : ledOff;
      request();
    },
    flash() {
      flashUntil = performance.now() + 120;
      request();
    },
    enter() {
      enterStart = performance.now();
      enterT = 0;
      request();
    },
    heroQuad() {
      update();
      return quad();
    },
    renderNow() {
      lastQuad = "";
      draw();
    },
    dispose() {
      killed = true;
      document.removeEventListener("visibilitychange", request);
      cancelAnimationFrame(raf);
      owned.forEach((o) => o.dispose());
      renderer.dispose();
    },
  };
}

/** CSS matrix3d that maps the rectangle (0,0,w,h) onto a quad (TL,TR,BR,BL). */
export function quadMatrix(w: number, h: number, q: Corners) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;
  let a, b, c, d, e, f, g, hh;
  if (Math.abs(dx3) < 1e-9 && Math.abs(dy3) < 1e-9) {
    a = x1 - x0;
    b = x3 - x0;
    c = x0;
    d = y1 - y0;
    e = y3 - y0;
    f = y0;
    g = 0;
    hh = 0;
  } else {
    const det = dx1 * dy2 - dx2 * dy1;
    g = (dx3 * dy2 - dx2 * dy3) / det;
    hh = (dx1 * dy3 - dx3 * dy1) / det;
    a = x1 - x0 + g * x1;
    b = x3 - x0 + hh * x3;
    c = x0;
    d = y1 - y0 + g * y1;
    e = y3 - y0 + hh * y3;
    f = y0;
  }
  a /= w;
  d /= w;
  g /= w;
  b /= h;
  e /= h;
  hh /= h;
  const r = (n: number) => +n.toFixed(8);
  return `matrix3d(${r(a)},${r(d)},0,${r(g)},${r(b)},${r(e)},0,${r(hh)},0,0,1,0,${r(c)},${r(f)},0,1)`;
}
