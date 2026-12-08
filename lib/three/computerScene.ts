/**
 * The vintage computer, built procedurally in Three.js (no model files).
 * Aptiva-era beige set-up: CRT monitor with a deep back housing, upright
 * tower with CD-ROM and floppy drives, keyboard with real keys, mouse with a
 * cable and a desk speaker, lit by a generated studio environment.
 *
 * The scene renders on demand only (scroll, pointer, startup, resize) and
 * exposes the projected corners of the CRT screen so the real HTML hero can
 * be mapped onto the glass with a CSS homography.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const SCREEN_W = 1.2;
export const SCREEN_H = 0.9;
const SCREEN_CENTER = new THREE.Vector3(0, 0.93, 0.13);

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

export function createComputerScene(
  canvas: HTMLCanvasElement,
  opts: { still?: boolean; onFrame?: (quad: Corners, screenQuad: Corners) => void } = {},
): ComputerScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 100);

  // ---------------------------------------------------------------- lights
  const key = new THREE.DirectionalLight(0xfff0d6, 2.2);
  key.position.set(-4, 5, 3);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xdbe8ff, 0.55);
  rim.position.set(4, 3, -3);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xf6f3ea, 0x8f8670, 0.35));

  // ------------------------------------------------------------- materials
  const plastic = new THREE.MeshStandardMaterial({ color: 0xddd1b6, roughness: 0.5, metalness: 0 });
  const plasticShade = new THREE.MeshStandardMaterial({ color: 0xc9bc9f, roughness: 0.58 });
  const plasticDeep = new THREE.MeshStandardMaterial({ color: 0xb3a688, roughness: 0.62 });
  const keycap = new THREE.MeshStandardMaterial({ color: 0xe8dfca, roughness: 0.45 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1c1d19, roughness: 0.35 });
  const vent = new THREE.MeshStandardMaterial({ color: 0x8f8670, roughness: 0.8 });
  const ledOff = new THREE.MeshStandardMaterial({ color: 0x4b4d45, roughness: 0.4 });
  const ledOn = new THREE.MeshStandardMaterial({ color: 0x6cff72, emissive: 0x4cff5a, emissiveIntensity: 2.2 });
  const ledAmber = new THREE.MeshStandardMaterial({ color: 0xffb54a, emissive: 0xff9a2a, emissiveIntensity: 1.8 });
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x141613, toneMapped: false });

  const rbox = (w: number, h: number, d: number, r: number, mat: THREE.Material, seg = 4) =>
    new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), mat);
  const box = (w: number, h: number, d: number, mat: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => {
    o.position.set(x, y, z);
    return o;
  };

  const root = new THREE.Group(); // whole set-up (rotates for the 3/4 view)
  scene.add(root);
  const lift = new THREE.Group(); // startup entrance
  root.add(lift);

  // --------------------------------------------------------------- monitor
  const monitor = new THREE.Group();
  lift.add(monitor);
  monitor.add(at(rbox(0.86, 0.06, 0.62, 0.025, plastic), 0, 0.03, -0.08)); // base
  monitor.add(at(rbox(0.42, 0.12, 0.34, 0.03, plasticShade), 0, 0.11, -0.1)); // neck
  monitor.add(at(rbox(1.62, 1.42, 0.24, 0.075, plastic, 6), 0, 0.87, 0)); // bezel
  monitor.add(at(rbox(1.36, 1.2, 0.56, 0.12, plasticShade, 5), 0, 0.9, -0.38)); // CRT housing
  monitor.add(at(rbox(0.92, 0.82, 0.42, 0.12, plasticShade, 5), 0, 0.86, -0.8)); // tube neck
  for (let i = 0; i < 7; i++) monitor.add(at(box(0.7, 0.008, 0.025, vent), 0, 1.502, -0.2 - i * 0.055)); // top vents
  // recess, lip and glass
  monitor.add(at(rbox(1.38, 1.08, 0.04, 0.035, plasticDeep, 3), 0, 0.93, 0.11));
  monitor.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), black), 0, 0.93, 0.1305));
  const screen = at(new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), screenMat), 0, 0.93, SCREEN_CENTER.z);
  screen.position.z = 0.1315;
  monitor.add(screen);
  // chin: badge, buttons, power + LED
  monitor.add(at(rbox(0.22, 0.05, 0.02, 0.008, plasticShade, 2), -0.52, 0.3, 0.12));
  for (let i = 0; i < 4; i++) monitor.add(at(rbox(0.05, 0.03, 0.02, 0.006, plasticShade, 2), 0.18 + i * 0.07, 0.3, 0.12));
  const pwr = at(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 28), plastic), 0.56, 0.3, 0.12);
  pwr.rotation.x = Math.PI / 2;
  monitor.add(pwr);
  const monLed = at(new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), ledOff), 0.66, 0.3, 0.121);
  monitor.add(monLed);

  // ----------------------------------------------------------------- tower
  const tower = new THREE.Group();
  tower.position.set(1.42, 0, -0.32);
  lift.add(tower);
  tower.add(at(rbox(0.64, 1.6, 1.3, 0.04, plastic, 4), 0, 0.8, 0));
  const tz = 0.652;
  tower.add(at(box(0.5, 0.13, 0.02, plasticShade), 0, 1.42, tz)); // CD-ROM bay
  tower.add(at(box(0.44, 0.012, 0.022, plasticDeep), 0, 1.44, tz));
  tower.add(at(box(0.08, 0.025, 0.026, plasticDeep), 0.17, 1.39, tz));
  tower.add(at(box(0.5, 0.12, 0.02, plasticShade), 0, 1.26, tz)); // blank bay
  tower.add(at(box(0.32, 0.075, 0.02, plasticShade), 0, 1.08, tz)); // floppy
  tower.add(at(box(0.2, 0.016, 0.024, black), -0.02, 1.09, tz));
  tower.add(at(box(0.04, 0.022, 0.026, plasticDeep), 0.12, 1.07, tz));
  for (let i = 0; i < 11; i++) tower.add(at(box(0.42, 0.012, 0.012, vent), 0, 0.5 + i * 0.04, tz - 0.004));
  tower.add(at(box(0.3, 0.035, 0.02, plasticShade), 0, 0.36, tz)); // badge
  const tPwr = at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 32), plastic), 0, 0.2, tz);
  tPwr.rotation.x = Math.PI / 2;
  tower.add(tPwr);
  const towerLed = at(new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), ledOff), 0.12, 0.22, tz + 0.002);
  const hddLed = at(new THREE.Mesh(new THREE.SphereGeometry(0.01, 16, 12), ledOff), 0.12, 0.18, tz + 0.002);
  tower.add(towerLed, hddLed);

  // --------------------------------------------------------------- speaker
  const speaker = new THREE.Group();
  speaker.position.set(-1.18, 0, 0.02);
  lift.add(speaker);
  speaker.add(at(rbox(0.3, 0.66, 0.3, 0.035, plastic, 4), 0, 0.33, 0));
  for (let i = 0; i < 9; i++) speaker.add(at(box(0.2, 0.014, 0.01, vent), 0, 0.46 + i * 0.026, 0.151));
  const knob = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 24), plasticShade), 0, 0.22, 0.155);
  knob.rotation.x = Math.PI / 2;
  speaker.add(knob);
  speaker.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), ledAmber), 0, 0.13, 0.152));

  // -------------------------------------------------------------- keyboard
  const keyboard = new THREE.Group();
  keyboard.position.set(0.02, 0, 0.92);
  keyboard.rotation.x = 0.07;
  lift.add(keyboard);
  keyboard.add(at(rbox(1.72, 0.05, 0.56, 0.02, plastic, 3), 0, 0.03, 0));
  const keyGeo = new RoundedBoxGeometry(0.078, 0.032, 0.078, 2, 0.01);
  const keys: THREE.Vector3[] = [];
  const pitch = 0.092;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) keys.push(new THREE.Vector3(-0.78 + c * pitch, 0.07, -0.2 + r * pitch));
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) keys.push(new THREE.Vector3(0.55 + c * pitch, 0.07, -0.2 + r * pitch));
  const keyMesh = new THREE.InstancedMesh(keyGeo, keycap, keys.length + 1);
  const m4 = new THREE.Matrix4();
  keys.forEach((p, i) => {
    // the space bar row: stretch one key, skip its neighbours
    m4.makeTranslation(p.x, p.y, p.z);
    keyMesh.setMatrixAt(i, m4);
  });
  // space bar
  m4.compose(new THREE.Vector3(-0.2, 0.07, 0.262), new THREE.Quaternion(), new THREE.Vector3(5.6, 1, 1));
  keyMesh.setMatrixAt(keys.length, m4);
  keyMesh.instanceMatrix.needsUpdate = true;
  keyboard.add(keyMesh);

  // ----------------------------------------------------------------- mouse
  const mouse = at(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), plastic), 1.12, 0.035, 1.0);
  mouse.scale.set(0.075, 0.04, 0.115);
  lift.add(mouse);
  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.12, 0.03, 0.88),
    new THREE.Vector3(1.15, 0.01, 0.6),
    new THREE.Vector3(1.3, 0.01, 0.42),
    new THREE.Vector3(1.4, 0.06, 0.34),
  ]);
  lift.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 32, 0.008, 6), plasticDeep));

  // ------------------------------------------------------- soft floor shadow
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 256;
  const g = shadowCanvas.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, "rgba(40,36,24,0.55)");
  grad.addColorStop(0.5, "rgba(40,36,24,0.22)");
  grad.addColorStop(1, "rgba(40,36,24,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 2.8),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0.1, 0.001, 0.15);
  root.add(floor);

  // ---------------------------------------------------------------- camera
  const ROT0 = 0; // front-facing at rest
  let W = 1;
  let H = 1;
  let progress = 0;
  let px = 0;
  let py = 0;
  let tpx = 0;
  let tpy = 0;
  let enterT = opts.still ? 1 : 0;
  let enterStart = 0;
  let raf = 0;
  let flashUntil = 0;
  let screenHex = 0x141613;

  const overview = () => {
    const aspect = W / H;
    const narrow = aspect < 0.9;
    const target = narrow ? new THREE.Vector3(0.05, 0.78, 0.1) : new THREE.Vector3(0.18, 0.66, 0.15);
    const radius = narrow ? 1.05 : 1.7;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const dist = radius / Math.sin(Math.min(vfov, hfov) / 2);
    const dir = new THREE.Vector3(0, 0.26, 1).normalize();
    return { target, dir, dist };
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
    const settle = easeOut(clamp(p / 0.72));
    // entrance: rise + settle
    const en = easeOut(clamp(enterT));
    lift.position.y = (1 - en) * -0.12;
    root.rotation.y = ROT0 * (1 - settle) + (1 - e) * px * 0.12 + (1 - en) * 0.18;
    root.rotation.x = (1 - e) * py * 0.04;
    root.updateMatrixWorld(true);

    // screen centre + facing direction in world space
    screenWorld.copy(screen.position).applyMatrix4(monitor.matrixWorld);
    normalWorld.set(0, 0, 1).transformDirection(monitor.matrixWorld);

    const o = overview();
    const l = landing();
    const target = v.copy(o.target).lerp(screenWorld, e);
    const dir = o.dir.clone().lerp(normalWorld, e).normalize();
    const dist = Math.exp(THREE.MathUtils.lerp(Math.log(o.dist), Math.log(l.dist), e));
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);

    // screen colour: dark → flash → ivory paper
    const now = performance.now();
    if (now < flashUntil) screenMat.color.setHex(0xf7fbf2);
    else screenMat.color.setHex(screenHex);
  };

  /** full = the whole 4:3 glass; otherwise the viewport-shaped landing rect */
  const quad = (full = false): Corners => {
    const { rw, rh } = full ? { rw: SCREEN_W, rh: SCREEN_H } : landing();
    const local = [
      [-rw / 2, rh / 2],
      [rw / 2, rh / 2],
      [rw / 2, -rh / 2],
      [-rw / 2, -rh / 2],
    ];
    return local.map(([x, y]) => {
      v.set(screen.position.x + x, screen.position.y + y, screen.position.z).applyMatrix4(monitor.matrixWorld).project(camera);
      return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H] as [number, number];
    });
  };

  // render + hand the projected screen to the DOM in the same frame
  const draw = () => {
    update();
    renderer.render(scene, camera);
    opts.onFrame?.(quad(), quad(true));
  };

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
    if (performance.now() < flashUntil + 40) more = true;
    draw();
    if (more) raf = requestAnimationFrame(tick);
  };
  const request = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  return {
    resize(w, h) {
      W = Math.max(1, w);
      H = Math.max(1, h);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      draw();
    },
    setProgress(p) {
      progress = p;
      if (raf) return; // the running loop will draw this frame
      draw();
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
    renderNow: draw,
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      [plastic, plasticShade, plasticDeep, keycap, black, vent, ledOff, ledOn, ledAmber, screenMat].forEach((m) => m.dispose());
      shadowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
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
