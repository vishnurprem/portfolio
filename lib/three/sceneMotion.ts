/**
 * Ambient life for the baked Kerala room. Everything is a small shader
 * change on top of the bake, so it costs no assets and almost no CPU:
 *  - the shelf vine and the foreground leaves sway in a light breeze
 *  - palms outside the window sway; the backwater ripples and glints
 *  - leaf shadows drift over the sunlit wall and desk
 *  - dust motes float in the sunbeam, which shows as faint shafts between the bars
 * All motion is slow, small and out of phase. Positions are in scene units
 * (three.js space of tools/blender/kerala_room.py).
 */
import * as THREE from "three";

export type Clock = { value: number };

const NOISE = /* glsl */ `
float vrp_hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vrp_noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(vrp_hash(i), vrp_hash(i + vec2(1.0, 0.0)), u.x),
             mix(vrp_hash(i + vec2(0.0, 1.0)), vrp_hash(i + vec2(1.0, 1.0)), u.x), u.y);
}`;

function patch(mat: THREE.Material, key: string, fn: (sh: THREE.WebGLProgramParametersWithUniforms) => void) {
  mat.onBeforeCompile = fn;
  mat.customProgramCacheKey = () => key;
}

/** Plants: the shelf vine and the foreground leaves. */
export function swayPlants(mat: THREE.MeshBasicMaterial, t: Clock) {
  patch(mat, "vrp-props", (sh) => {
    sh.uniforms.uTime = t;
    sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace(
      "#include <begin_vertex>",
      /* glsl */ `#include <begin_vertex>
      {
        vec3 p = position;
        float w = 0.0;
        // vine hanging from the shelf: freer the further it hangs
        float inVine = step(-4.95, p.x) * step(p.x, -4.05) * step(-1.46, p.z) * step(p.z, -0.85) * step(p.y, 2.12);
        w += inVine * 0.05 * clamp((2.15 - p.y) / 2.4, 0.0, 1.0);
        // big leaves framing the bottom corners
        w += step(4.0, p.z) * 0.035;
        float ph = p.x * 2.1 + p.y * 3.3 + p.z * 1.7;
        transformed += w * vec3(sin(uTime * 1.25 + ph) + 0.35 * sin(uTime * 2.9 + ph * 2.0),
                                0.25 * sin(uTime * 1.7 + ph),
                                cos(uTime * 1.05 + ph * 1.3));
      }`,
    );
  });
}

/** Sunlit surfaces: soft leaf shadows drift where the bake is brightest. */
export function leafDapple(mat: THREE.MeshBasicMaterial, t: Clock, key: string) {
  patch(mat, "vrp-dapple-" + key, (sh) => {
    sh.uniforms.uTime = t;
    sh.vertexShader = "varying vec3 vScenePos;\n" + sh.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvScenePos = position;",
    );
    sh.fragmentShader = "uniform float uTime;\nvarying vec3 vScenePos;\n" + NOISE + sh.fragmentShader.replace(
      "#include <map_fragment>",
      /* glsl */ `#include <map_fragment>
      {
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        float lit = smoothstep(0.3, 0.62, lum);
        // leaves outside the side window: they sway, so their shadows sway back and forth
        vec2 sway = vec2(sin(uTime * 0.55) * 0.09 + sin(uTime * 1.3) * 0.03, cos(uTime * 0.42) * 0.05);
        vec2 q = (vec2(vScenePos.x + vScenePos.z * 0.8, vScenePos.y) + sway) * 2.6;
        float n = vrp_noise(q) * 0.55 + vrp_noise(q * 2.7 + 7.1) * 0.3 + vrp_noise(q * 6.1 + 3.3) * 0.15;
        float leaf = smoothstep(0.47, 0.6, n);
        diffuseColor.rgb *= 1.0 - 0.32 * leaf * lit;
      }`,
    );
  });
}

/** Window cards: palm sway on the near layer; ripples and glints on the water. */
export function animateCard(mat: THREE.MeshBasicMaterial, t: Clock, name: string) {
  patch(mat, "vrp-card-" + name, (sh) => {
    sh.uniforms.uTime = t;
    const photo = /* glsl */ `
          // vMapUv is in photo space (0..1 inside the photo, mirrored outside)
          vec2 pu = abs(mod(uv + 1.0, 2.0) - 1.0);
          // the frond hanging over the view
          float frond = smoothstep(0.45, 0.95, pu.y) * smoothstep(0.2, 0.4, pu.x) * (1.0 - smoothstep(0.75, 0.9, pu.x));
          uv.x += frond * (0.0035 * sin(uTime * 0.75 + pu.y * 4.0) + 0.001 * sin(uTime * 2.2 + pu.y * 17.0));
          // palms along the far bank
          float bank = smoothstep(0.5, 0.62, pu.y) * (1.0 - frond);
          uv.x += bank * 0.0006 * sin(uTime * 0.6 + pu.x * 50.0);
          // backwater: slow ripples and a glint on the sunlit side
          float water = smoothstep(0.08, 0.14, pu.y) * (1.0 - smoothstep(0.46, 0.5, pu.y));
          uv.x += water * 0.0011 * sin(pu.y * 620.0 + uTime * 1.3);
          uv.y += water * 0.0005 * sin(pu.x * 240.0 + uTime * 0.9);
          glint = water * (1.0 - smoothstep(0.05, 0.35, pu.x)) * pow(max(0.0, sin(pu.x * 380.0 + pu.y * 1100.0 - uTime * 1.6)), 20.0) * 0.4;
          // hibiscus along the bottom
          float shrubs = 1.0 - smoothstep(0.12, 0.3, pu.y);
          uv.x += shrubs * 0.0018 * sin(uTime * 1.05 + pu.x * 14.0);`;
    const body =
      name === "photo"
        ? photo
        : name === "near"
        ? /* glsl */ `
          float top = smoothstep(0.25, 1.0, uv.y);
          uv.x += top * (0.0045 * sin(uTime * 0.8 + uv.x * 5.0) + 0.0015 * sin(uTime * 2.1 + uv.x * 19.0 + uv.y * 7.0));
          uv.y += top * 0.0012 * sin(uTime * 1.1 + uv.x * 9.0);`
        : /* glsl */ `
          float water = smoothstep(0.25, 0.285, uv.y) * (1.0 - smoothstep(0.40, 0.425, uv.y));
          uv.x += water * 0.0009 * sin(uv.y * 900.0 + uTime * 1.6);
          uv.y += water * 0.0006 * sin(uv.x * 260.0 + uTime * 1.1);
          float trees = smoothstep(0.43, 0.6, uv.y);
          uv.x += trees * 0.0007 * sin(uTime * 0.7 + uv.x * 40.0);
          glint = water * pow(max(0.0, sin(uv.x * 420.0 + uv.y * 1300.0 - uTime * 1.8)), 24.0) * 0.35;`;
    sh.fragmentShader = "uniform float uTime;\n" + sh.fragmentShader.replace(
      "#include <map_fragment>",
      /* glsl */ `
      #ifdef USE_MAP
        vec2 uv = vMapUv;
        float glint = 0.0;
        ${body}
        vec4 sampledDiffuseColor = texture2D(map, uv);
        sampledDiffuseColor.rgb += glint * vec3(1.0, 0.9, 0.7);
        diffuseColor *= sampledDiffuseColor;
      #endif`,
    );
  });
}

// the 5:27 PM sun: in through the side window (right wall), across to the left wall
const SUN_DIR = new THREE.Vector3(-1, -0.13, -0.34).normalize();
const WIN = { x: 6.0, y0: 0.62, y1: 3.78, z0: 0.77, z1: 3.43 };

/** Dust motes adrift in the sunbeam. */
export function createDust(count: number, t: Clock, pixelRatio: number) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    const p = new THREE.Vector3(WIN.x, WIN.y0 + rnd() * (WIN.y1 - WIN.y0), WIN.z0 + rnd() * (WIN.z1 - WIN.z0));
    p.addScaledVector(SUN_DIR, 0.6 + rnd() * 8.5);
    pos.set([p.x, p.y, p.z], i * 3);
    seed[i] = rnd();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: t, uPR: { value: pixelRatio } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uPR;
      attribute float aSeed;
      varying float vA;
      void main() {
        vec3 p = position;
        float k = aSeed * 6.2831;
        p += vec3(sin(uTime * 0.11 + k) * 0.22, sin(uTime * 0.07 + k * 1.7) * 0.28 + uTime * 0.0, cos(uTime * 0.09 + k * 2.3) * 0.22);
        p.y += fract(aSeed * 13.0 + uTime * 0.006) * 0.5 - 0.25;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.6 + aSeed * 2.4) * uPR * (6.0 / -mv.z);
        vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + k));
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vA * 0.55;
        gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * a, a);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  return { object: pts, dispose: () => (geo.dispose(), mat.dispose()) };
}

/** Faint sheets of light between the side window's bars. */
export function createShafts(t: Clock) {
  const group = new THREE.Group();
  const mats: THREE.Material[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const LEN = 10;
  const bars = 9;
  for (let i = 0; i < bars; i++) {
    const z = WIN.z0 + 0.15 + (i + 0.5) * ((WIN.z1 - WIN.z0 - 0.3) / bars);
    const a = new THREE.Vector3(WIN.x, WIN.y0 + 0.1, z);
    const b = new THREE.Vector3(WIN.x, WIN.y1 - 0.25, z);
    const c = b.clone().addScaledVector(SUN_DIR, LEN);
    const d = a.clone().addScaledVector(SUN_DIR, LEN);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([...a.toArray(), ...b.toArray(), ...c.toArray(), ...d.toArray()]), 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 1, 1, 1, 0]), 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    geos.push(geo);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: t, uSeed: { value: i * 1.37 } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uSeed;
        varying vec2 vUv;
        void main() {
          float along = smoothstep(0.0, 0.06, vUv.x) * (1.0 - smoothstep(0.35, 0.95, vUv.x));
          float across = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
          float breathe = 0.75 + 0.25 * sin(uTime * 0.23 + uSeed);
          float a = along * across * breathe * 0.026;
          gl_FragColor = vec4(vec3(1.0, 0.8, 0.55) * a, a);
        }`,
    });
    mats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 2;
    m.frustumCulled = false;
    group.add(m);
  }
  return { object: group, dispose: () => (geos.forEach((g) => g.dispose()), mats.forEach((m) => m.dispose())) };
}
