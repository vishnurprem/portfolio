"use client";

/**
 * S00 + S01: a real-time 3D arcade cabinet whose screen becomes a dimensional energy portal.
 * Scroll (progress.current, 0..1 for this scene) drives the camera: approach → screen wakes →
 * energy builds → the glass opens → photographs of the real childhood pass through depth →
 * the colours warm into the Kerala evening. Fully reversible: it is a pure function of progress.
 *
 * The cabinet is procedural geometry (profile extrusion, PBR materials, studio reflections),
 * a stand-in for S00-HERO-001 until a modelled GLB replaces it (see ASSET_MANIFEST.json).
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type Props = {
  progress: { current: number };
  active: { current: boolean };
  onStart: () => void;
  onReady?: (ok: boolean) => void;
};

const PHOTOS = Array.from({ length: 9 }, (_, i) => `/images/life-exe/polaroid-${String(i + 1).padStart(2, "0")}.webp`);
const PAL = ["#ffd43b", "#ff4fa3", "#00e5ff", "#ff8a3d", "#7b2bff"];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

const NOISE = /* glsl */ `
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.03; a*=.5; } return v; }
  vec3 pal(float t){
    vec3 c0=vec3(1.,.83,.23), c1=vec3(1.,.31,.64), c2=vec3(0.,.9,1.), c3=vec3(1.,.54,.24), c4=vec3(.48,.17,1.);
    t=fract(t)*5.;
    if(t<1.) return mix(c0,c1,t); if(t<2.) return mix(c1,c2,t-1.); if(t<3.) return mix(c2,c3,t-2.);
    if(t<4.) return mix(c3,c4,t-3.); return mix(c4,c0,t-4.);
  }
`;

const SCREEN_FRAG = /* glsl */ `
  uniform float uTime, uEnergy, uOpen, uHover; uniform sampler2D uAttract; varying vec2 vUv;
  ${NOISE}
  void main(){
    vec2 uv = vUv; vec2 c = uv - .5; c.x *= 1.27;
    // barrel distortion of an old tube
    float r2 = dot(c,c); vec2 cu = c * (1. + .18*r2);
    float r = length(cu), a = atan(cu.y, cu.x);
    // attract mode: dark tube, scanlines, the pixel title
    vec3 attract = vec3(.03,.04,.12) + texture2D(uAttract, uv).rgb * (.85 + .15*sin(uTime*6.));
    attract += vec3(.05,.08,.25) * (1.-r*1.6);
    // energy: a spiralling vortex that grows from the centre
    float sw = a + 3.5/(r+.15) - uTime*1.6;
    float f = fbm(vec2(cos(sw), sin(sw))*1.6 + vec2(r*6. - uTime*2., r*3.));
    float rings = smoothstep(.45,.0,abs(fract(r*7. - uTime*1.2 + f*.6)-.5));
    vec3 energy = pal(f*1.4 + r*.8 - uTime*.15) * (.55 + f) + rings*.35;
    float core = smoothstep(.18*uEnergy+.02, .0, r);
    energy = energy * .8 + vec3(1.,.9,.7) * core * .9;
    float spread = smoothstep(uEnergy*.75+.05, uEnergy*.75-.25, r);
    vec3 col = mix(attract, energy, spread * smoothstep(0.,.15,uEnergy));
    col += vec3(1.,.35,.75) * uHover * .12 * (1.-r);
    float scan = .88 + .12*sin(uv.y*420.);
    col *= scan;
    col *= smoothstep(.72,.45,r);                 // tube vignette
    gl_FragColor = vec4(col, 1. - uOpen);
  }
`;

const TUNNEL_FRAG = /* glsl */ `
  uniform float uTime, uTravel, uWarm; varying vec2 vUv;
  ${NOISE}
  void main(){
    float a = vUv.x * 6.2831, z = vUv.y * 40.;
    float f = fbm(vec2(vUv.x*8. + sin(z*.2)*.4, z*.35 - uTime*.6 - uTravel*6.));
    float streak = pow(fbm(vec2(vUv.x*40., z*.08 - uTime*1.5)), 3.) * 2.2;
    float ring = smoothstep(.12,.0,abs(fract(z*.18 - uTime*.35)-.5)-.38);
    vec3 base = pal(f*1.6 + vUv.y*2. - uTime*.08);
    vec3 col = vec3(.07,.02,.16) + base * pow(f,1.6) * 1.25 + base * streak * .55 + pal(vUv.y*3.+.3) * ring * .4;
    vec3 warm = mix(vec3(1.,.55,.25), vec3(1.,.86,.55), f);
    col = mix(col, warm*(.55+f*.6), uWarm);
    gl_FragColor = vec4(col, 1.);
  }
`;

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export default function Portal3D({ progress, active, onStart, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      onReady?.(false);
      return;
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    // the drawing buffer is devicePixelRatio × larger; the canvas itself must stay the size of the frame,
    // or on phones and hi-DPI screens the scene renders 1.5–2× too big and slides off the bottom-right
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cream = new THREE.Color("#fbf6ea");
    scene.background = null;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 80);

    /* ── the cabinet ── */
    const cab = new THREE.Group();
    scene.add(cab);
    const profile = new THREE.Shape();
    // side profile: x = forward, y = up (metres)
    [[0, 0], [0, 0.84], [0.17, 0.93], [0.15, 0.985], [-0.06, 1.01], [-0.19, 1.47], [0.03, 1.53], [0.03, 1.79], [-0.64, 1.79], [-0.64, 0]].forEach(([x, y], i) =>
      i ? profile.lineTo(x, y) : profile.moveTo(x, y),
    );
    const W = 0.74;
    const body = new THREE.ExtrudeGeometry(profile, { depth: W, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 4 });
    body.rotateY(-Math.PI / 2);
    body.translate(W / 2, 0, 0);

    const grain = canvasTex(256, 256, (g) => {
      const d = g.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const v = 150 + Math.random() * 105; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      g.putImageData(d, 0, 0);
    });
    grain.colorSpace = THREE.NoColorSpace;
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
    grain.repeat.set(3, 3);
    const sideArt = canvasTex(1024, 1024, (g) => {
      const sg = g.createLinearGradient(0, 0, 0, 1024); sg.addColorStop(0, "#3a0f6b"); sg.addColorStop(1, "#14052e"); g.fillStyle = sg; g.fillRect(0, 0, 1024, 1024);
      const bands = PAL;
      void bands; ["#ffb300", "#ff6a3d", "#ff2fb3"].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 34; g.beginPath(); for (let x = 0; x <= 1024; x += 16) { const y = 560 + i * 60 + Math.sin(x / 90 + i) * 40; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); });
      g.fillStyle = "#00e5ff"; g.font = "bold 96px monospace"; g.save(); g.translate(120, 930); g.rotate(-0.3); g.fillText("STORY MODE", 0, 0); g.restore();
      g.fillStyle = "rgba(255,255,255,.06)"; for (let y = 0; y < 1024; y += 6) g.fillRect(0, y, 1024, 2);
    });
    sideArt.wrapS = sideArt.wrapT = THREE.RepeatWrapping;
    sideArt.repeat.set(1.45, 0.56);
    sideArt.offset.set(0.45, 0);
    const matSide = new THREE.MeshPhysicalMaterial({ map: sideArt, roughness: 0.42, roughnessMap: grain, clearcoat: 0.6, clearcoatRoughness: 0.35 });
    const matShell = new THREE.MeshPhysicalMaterial({ color: "#2b0d52", roughness: 0.3, roughnessMap: grain, clearcoat: 0.8, clearcoatRoughness: 0.25 });
    const cabinet = new THREE.Mesh(body, [matSide, matShell]);
    cab.add(cabinet);

    // T-moulding: a yellow edge trim on both sides
    const edgePts = profile.getPoints().map((p) => new THREE.Vector3(0, p.y, p.x));
    edgePts.push(edgePts[0].clone());
    for (const sx of [W / 2 + 0.013, -W / 2 - 0.013]) {
      const trim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts, false, "catmullrom", 0.0), 200, 0.009, 6), new THREE.MeshStandardMaterial({ color: "#ff4fa3", emissive: "#ff2fb3", emissiveIntensity: 1.6, roughness: 0.3, toneMapped: false }));
      trim.position.x = sx;
      cab.add(trim);
    }

    // marquee: back-lit sign
    const marqueeTex = canvasTex(1024, 300, (g) => {
      g.fillStyle = "#07031a"; g.fillRect(0, 0, 1024, 300);
      for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .9})`; g.fillRect(Math.random() * 1024, Math.random() * 300, 2, 2); }
      const pl = g.createRadialGradient(900, 80, 5, 900, 80, 60); pl.addColorStop(0, "#ffe08a"); pl.addColorStop(1, "#ff6a3d"); g.fillStyle = pl; g.beginPath(); g.arc(900, 90, 52, 0, 7); g.fill();
      g.strokeStyle = "#ffd43b"; g.lineWidth = 6; g.beginPath(); g.ellipse(900, 90, 95, 18, -.3, 0, 7); g.stroke();
      const gr = g.createLinearGradient(0, 70, 0, 210); gr.addColorStop(0, "#ffe14d"); gr.addColorStop(1, "#ff6a1f");
      g.font = "900 118px 'Arial Black', Impact, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = 14; g.strokeStyle = "#5a0f8a"; g.strokeText("TIME MACHINE", 512, 140); g.fillStyle = gr; g.fillText("TIME MACHINE", 512, 140);
      g.font = "bold 34px monospace"; g.fillStyle = "#00e5ff"; g.fillText("STORY MODE · THE CURIOUS KID · 1P", 512, 255);
    });
    const marquee = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, 0.23), new THREE.MeshBasicMaterial({ map: marqueeTex, toneMapped: false }));
    marquee.position.set(0, 1.66, 0.047);
    cab.add(marquee);

    // screen bezel slope: from (−0.06,1.01) to (−0.19,1.47)
    const slope = Math.atan2(0.13, 0.46);
    const scrCenter = new THREE.Vector3(0, 1.24, -0.125);
    const scrGroup = new THREE.Group();
    scrGroup.position.copy(scrCenter);
    scrGroup.rotation.x = -slope;
    cab.add(scrGroup);
    const bezel = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.06, 0.47), new THREE.MeshStandardMaterial({ color: "#050505", roughness: 0.8 }));
    bezel.position.z = 0.016;
    scrGroup.add(bezel);
    const attract = canvasTex(512, 400, (g) => {
      g.fillStyle = "#000"; g.fillRect(0, 0, 512, 400);
      g.textAlign = "center"; g.font = "bold 44px monospace"; g.fillStyle = "#ffd43b"; g.fillText("STORY MODE", 256, 170);
      g.font = "bold 22px monospace"; g.fillStyle = "#ff4fa3"; g.fillText("INSERT CURIOSITY", 256, 230); g.fillStyle = "#00e5ff"; g.fillText("PRESS START", 256, 275);
      g.fillStyle = "#4ade80"; for (let i = 0; i < 14; i++) g.fillRect(40 + i * 31, 330, 18, 8);
    });
    const screenMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: SCREEN_FRAG, transparent: true,
      uniforms: { uTime: { value: 0 }, uEnergy: { value: 0 }, uOpen: { value: 0 }, uHover: { value: 0 }, uAttract: { value: attract } },
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.42, 1, 1), screenMat);
    screen.position.z = 0.02;
    scrGroup.add(screen);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, roughness: 0.04, metalness: 0, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.42), glassMat);
    glass.position.z = 0.026;
    scrGroup.add(glass);
    const glow = new THREE.PointLight("#ff4fa3", 0, 2.4);
    glow.position.set(0, 0, 0.4);
    scrGroup.add(glow);

    // control panel
    const panel = new THREE.Group();
    panel.position.set(0, 1.0, 0.045);
    panel.rotation.x = 0.12;
    cab.add(panel);
    const deckTex = canvasTex(1024, 256, (g) => {
      g.fillStyle = "#1a0838"; g.fillRect(0, 0, 1024, 256); ["#ffb300", "#ff2fb3"].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 12; g.beginPath(); for (let x = 0; x <= 1024; x += 16) { const y = 150 + i * 34 + Math.sin(x / 70 + i) * 16; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); });
      g.fillStyle = "#ffd43b"; g.fillRect(0, 0, 1024, 10);
      g.font = "bold 30px monospace"; g.fillStyle = "#ffd43b"; g.fillText("1P", 60, 220); g.fillStyle = "#777"; g.fillText("PUSH TO REMEMBER", 560, 225);
    });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, 0.012, 0.2), [matShell, matShell, new THREE.MeshPhysicalMaterial({ map: deckTex, roughness: 0.5, clearcoat: 0.5 }), matShell, matShell, matShell]);
    panel.add(deck);
    const stick = new THREE.Group();
    stick.position.set(-0.19, 0.006, 0.01);
    panel.add(stick);
    stick.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.012, 24), new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.6 })));
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.075, 12), new THREE.MeshStandardMaterial({ color: "#c9c9c9", metalness: 0.9, roughness: 0.25 }));
    shaft.position.y = 0.04;
    stick.add(shaft);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.028, 32, 24), new THREE.MeshPhysicalMaterial({ color: "#e5484d", roughness: 0.18, clearcoat: 1 }));
    ball.position.y = 0.085;
    stick.add(ball);
    const buttons: THREE.Mesh[] = [];
    ["#ffd43b", "#00e5ff", "#ff4fa3", "#ff8a3d"].forEach((c, i) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 28), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.2, clearcoat: 1, emissive: c, emissiveIntensity: 0.05 }));
      b.position.set(-0.04 + (i % 3) * 0.07 + (i > 2 ? 0.035 : 0), 0.012, i > 2 ? 0.06 : -0.01 - i * 0.012);
      panel.add(b);
      buttons.push(b);
    });

    // coin door
    const coin = canvasTex(256, 256, (g) => {
      g.fillStyle = "#2a2a2e"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#555"; g.lineWidth = 6; g.strokeRect(10, 10, 236, 236);
      for (const x of [70, 186]) { g.fillStyle = "#ff8a3d"; g.fillRect(x - 22, 70, 44, 60); g.fillStyle = "#111"; g.fillRect(x - 3, 80, 6, 40); }
      g.fillStyle = "#bbb"; g.font = "bold 22px monospace"; g.textAlign = "center"; g.fillText("₹1", 70, 170); g.fillText("₹1", 186, 170);
    });
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshStandardMaterial({ map: coin, roughness: 0.4, metalness: 0.5, emissive: "#ff8a3d", emissiveMap: coin, emissiveIntensity: 0.25 }));
    door.position.set(0, 0.46, 0.016);
    cab.add(door);

    // contact shadow
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false,
      map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, "rgba(20,20,20,.55)"); r.addColorStop(1, "rgba(20,20,20,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }),
    }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.001, -0.25);
    cab.add(shadow);

    // neon grid floor, fading into the distance
    const floorMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float uTime; varying vec3 vW;
        float line(float v, float w){ float d = abs(fract(v) - .5); return smoothstep(w, 0., .5 - d); }
        void main(){
          vec2 p = vW.xz * 2.;
          float g = max(line(p.x, .05), line(p.y + uTime * .25, .05));
          float d = length(vW.xz - vec2(0., -.3));
          float fade = smoothstep(9., 1.2, d);
          vec3 c = mix(vec3(1., .31, .64), vec3(0., .9, 1.), smoothstep(0., 8., d));
          float glow = smoothstep(2.5, 0., d) * .25;
          gl_FragColor = vec4(c * (g + glow), (g * .9 + glow) * fade);
        }`,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    scene.add(floor);

    // lights
    scene.add(new THREE.HemisphereLight("#fff7e6", "#c9b8a6", 0.5));
    const key = new THREE.DirectionalLight("#fff1d6", 1.6);
    key.position.set(-2, 3, 3);
    scene.add(key);
    const rimPink = new THREE.PointLight("#ff4fa3", 6, 6);
    rimPink.position.set(1.3, 1.9, -0.9);
    scene.add(rimPink);
    const rimCyan = new THREE.PointLight("#00e5ff", 4, 6);
    rimCyan.position.set(-1.4, 1.2, -0.6);
    scene.add(rimCyan);

    /* ── the portal tunnel behind the screen (only visible once the glass opens) ── */
    const tunnel = new THREE.Group();
    scrGroup.add(tunnel);
    const LEN = 14;
    const tunnelMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: TUNNEL_FRAG, side: THREE.BackSide, uniforms: { uTime: { value: 0 }, uTravel: { value: 0 }, uWarm: { value: 0 } } });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, LEN, 64, 1, true), tunnelMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.z = -LEN / 2 + 0.01;
    tunnel.add(tube);
    // particles
    const N = 900;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const tmp = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.03 + Math.random() * 0.16;
      pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(a) * r; pos[i * 3 + 2] = -Math.random() * LEN;
      tmp.set(PAL[i % PAL.length]); col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const dots = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.006, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    tunnel.add(dots);
    // real photographs travelling through depth
    const loader = new THREE.TextureLoader();
    const photos: THREE.Mesh[] = PHOTOS.map((src, i) => {
      const t = loader.load(src);
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.125), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide }));
      const a = i * 2.39;
      m.position.set(Math.cos(a) * 0.07, Math.sin(a) * 0.06, -1.1 - i * 1.15);
      m.rotation.z = (i % 2 ? 1 : -1) * (0.15 + (i % 3) * 0.1);
      m.userData.spin = (i % 2 ? 1 : -1) * 0.3;
      tunnel.add(m);
      return m;
    });
    tunnel.visible = false;

    /* ── interaction: hover + click the cabinet ── */
    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2(9, 9);
    const look = { x: 0, y: 0 };
    let hover = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      look.x = mouse.x; look.y = mouse.y;
    };
    const hitCabinet = () => { ray.setFromCamera(mouse, camera); return ray.intersectObject(cab, true).length > 0; };
    const onClick = () => { void onStart; }; // scrolling drives the story; taps never jump chapters
    el.addEventListener("pointermove", onMove);
    el.addEventListener("click", onClick);

    /* ── camera path ── */
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const wsCenter = new THREE.Vector3();
    const wsFront = new THREE.Vector3();
    const wsDeep = new THREE.Vector3();
    /* Idle framing. The cabinet (≈0.8 wide in this 3/4 view, 1.79 tall, centre at y≈0.9) is fitted
       into the view with margins, then the look target is shifted so the cabinet lands at a chosen
       spot on screen. This replaces fixed camera offsets, which clipped the cabinet on phones and
       let it drift to the middle on ultrawide screens. */
    const CAB_C = new THREE.Vector3(0, 0.9, -0.24);
    const VIEW_DIR = new THREE.Vector3(-0.7, 0.44, 3.7).normalize(); // from the cabinet towards the camera
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(32 / 2));
    const _right = new THREE.Vector3();
    const _up = new THREE.Vector3();
    const idleFrame = (aspect: number, portrait: boolean) => {
      const H = 2.0, Wd = 1.1; // apparent size, with a little room for perspective
      // how much of the view the cabinet may take, and where its centre sits (NDC, −1…1)
      const fillV = portrait ? 0.5 : 0.78;
      const fillH = portrait ? 0.86 : 0.42;
      const d = Math.max(H / 2 / (tanHalf * fillV), Wd / 2 / (tanHalf * aspect * fillH));
      const halfH = d * tanHalf, halfW = halfH * aspect;
      // landscape: right side, its right edge ~8% in from the frame; portrait: centred, under the title
      const nx = portrait ? 0 : Math.min(0.5, 0.92 - Wd / 2 / halfW);
      const ny = portrait ? -0.36 : -0.06;
      const pos = CAB_C.clone().addScaledVector(VIEW_DIR, d);
      _right.crossVectors(new THREE.Vector3(0, 1, 0), VIEW_DIR).normalize();
      _up.crossVectors(VIEW_DIR, _right).normalize();
      // move camera and target together, so the cabinet slides across the frame without turning
      const shift = _right.multiplyScalar(-nx * halfW).addScaledVector(_up, -ny * halfH);
      return { pos: pos.add(shift), look: CAB_C.clone().add(shift) };
    };

    const aspectFit = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    aspectFit();
    const ro = new ResizeObserver(aspectFit);
    ro.observe(el);

    let raf = 0;
    let last = performance.now();
    let slow = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!active.current) return;
      const now = performance.now();
      const dt = now - last;
      last = now;
      // adaptive quality: drop resolution if frames are slow
      if (dt > 34) slow++; else slow = Math.max(0, slow - 1);
      if (slow > 40 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); aspectFit(); slow = 0; }

      const time = still ? 0 : clock.getElapsedTime();
      const t = progress.current;
      const portrait = camera.aspect < 0.9;

      const approach = ease(seg(t, 0.04, 0.42));
      const enter = ease(seg(t, 0.42, 0.56));
      const travel = seg(t, 0.55, 0.97);

      scrGroup.updateMatrixWorld(true);
      scrGroup.localToWorld(wsCenter.set(0, 0, 0));
      scrGroup.localToWorld(wsFront.set(0, 0, 0.62));
      scrGroup.localToWorld(wsDeep.set(0, 0, -LEN + 1));

      // idle 3/4 view, framed for the actual screen shape so the cabinet never leaves the frame:
      // landscape keeps it right of the title, portrait sets it below the title
      const { pos: idlePos, look: idleLook } = idleFrame(camera.aspect, portrait);
      idlePos.x += look.x * 0.12 * (1 - approach);
      idlePos.y += look.y * 0.08 * (1 - approach);
      // the zoom ends where the screen fills the view: further back on narrow views so it all fits,
      // closer on wide ones so the cabinet's sides don't show around it
      const frontDist = camera.aspect < 1.63 ? (0.62 * 1.63) / camera.aspect : Math.min(0.62, 1.05 / camera.aspect);
      scrGroup.localToWorld(wsFront.set(0, 0, frontDist));
      camPos.lerpVectors(idlePos, wsFront, approach);
      camLook.lerpVectors(idleLook, wsCenter, approach);
      if (enter > 0) {
        const inside = scrGroup.localToWorld(new THREE.Vector3(0, 0, -0.08));
        camPos.lerp(inside, enter);
        // the target goes in ahead of the camera; aimed at the screen centre, the camera passed
        // through its own target and flipped round to face empty space for a moment
        camLook.lerp(scrGroup.localToWorld(new THREE.Vector3(0, 0, -1.08)), enter);
      }
      if (travel > 0) {
        const z = -0.08 - travel * (LEN - 2.2);
        scrGroup.localToWorld(camPos.set(Math.sin(travel * 9) * 0.02, Math.cos(travel * 7) * 0.015, z));
        scrGroup.localToWorld(camLook.set(0, 0, z - 1));
      }
      camera.position.copy(camPos);
      camera.up.set(0, 1, 0);
      camera.lookAt(camLook);
      if (travel > 0) camera.rotateZ(travel * 1.4 + (still ? 0 : Math.sin(time * 0.6) * 0.05));
      camera.fov = 32 + enter * 30 + travel * 18;
      camera.updateProjectionMatrix();

      // screen + portal state
      const energy = seg(t, 0.12, 0.45);
      screenMat.uniforms.uTime.value = time;
      screenMat.uniforms.uEnergy.value = energy;
      screenMat.uniforms.uOpen.value = seg(t, 0.46, 0.54);
      tunnel.visible = t > 0.4;
      tunnelMat.uniforms.uTime.value = time;
      floorMat.uniforms.uTime.value = time;
      floor.visible = t < 0.5;
      tunnelMat.uniforms.uTravel.value = travel;
      tunnelMat.uniforms.uWarm.value = seg(t, 0.8, 1);
      glow.intensity = energy * 3;
      glassMat.opacity = 0.12 * (1 - seg(t, 0.3, 0.46));
      glass.visible = glassMat.opacity > 0.001;
      scene.background = t > 0.3 ? new THREE.Color("#120428") : null;

      // hover feedback while idle
      const wantHover = t < 0.05 && hitCabinet() ? 1 : 0;
      hover += (wantHover - hover) * 0.12;
      el.style.cursor = wantHover ? "pointer" : "";
      screenMat.uniforms.uHover.value = hover;
      stick.rotation.z = still ? 0 : hover * Math.sin(time * 12) * 0.35 + look.x * -0.15 * (1 - approach);
      stick.rotation.x = look.y * 0.12 * (1 - approach);
      buttons.forEach((b, i) => {
        (b.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.05 + hover * (0.6 + 0.4 * Math.sin(time * 8 + i)) + energy * 0.5;
      });
      cab.rotation.y = 0.18 * (1 - approach) + look.x * 0.04 * (1 - approach);

      // photographs drift and turn as we pass
      photos.forEach((m, i) => { m.rotation.z += still ? 0 : m.userData.spin * 0.01; m.rotation.y = Math.sin(time * 0.7 + i) * 0.3; });
      dots.rotation.z = still ? 0 : time * 0.2;

      renderer.render(scene, camera);
    };
    tick();
    onReady?.(true);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("click", onClick);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mat) => { Object.values(mat).forEach((v) => v instanceof THREE.Texture && v.dispose()); mat.dispose(); });
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, active, onStart, onReady]);

  return <div ref={host} style={{ position: "absolute", inset: 0 }} aria-hidden="true" />;
}
