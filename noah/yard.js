import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  seeded, paintContactShadow, paintYardGround, paintMeadow, paintTimber, paintStrakes, paintRope, paintStone,
  paintPitch, paintFoliage, paintSkyClouds, paintGlowHalo, paintMote, createFlameMaterial
} from "../storybook-paint.js";

// Noah's pre-flood shipyard (Genesis 6): the half-built gopher-wood ark, its scaffolds, and the yard around it.
// 1 world unit is about 1.22 m. Every prop builder draws into `root` around its own origin; the level places it
// and registers the collider from the same table row.

const TAU = Math.PI * 2;
const HULL = { x0: -4.05, x1: 4.15, keel: 0.55, beam: 1.5, top: 3.0, sheer: 0.55, rows: 12 };
const HULL_C = (HULL.x0 + HULL.x1) / 2;
const HULL_L = (HULL.x1 - HULL.x0) / 2;

export const SUN_DIR = { x: 0.72, y: 0.36, z: 0.6 };

function hullAt(s, v) {
  const a = Math.abs(s);
  const lift = Math.pow(Math.max(0, (a - 0.62) / 0.38), 2) * 1.15;
  const bottom = HULL.keel + lift;
  const top = HULL.top + HULL.sheer * s * s;
  const beam = Math.max(0.07, HULL.beam * Math.pow(Math.max(0, 1 - Math.pow(a, 2.6)), 0.55));
  const f = (1 - Math.pow(Math.max(0, 1 - v), 2.3)) * (0.84 + 0.16 * v);
  return { x: HULL_C + s * HULL_L, y: bottom + (top - bottom) * v, w: Math.max(0.04, beam * f), bottom, top };
}

function hullV(s, y) {
  const h = hullAt(s, 0);
  return Math.max(0, Math.min(1, (y - h.bottom) / (h.top - h.bottom)));
}

function stripGeo(THREE, s0, s1, v0, v1, side, rows, lap) {
  const segS = Math.max(4, Math.round((s1 - s0) * 26));
  const segV = 3;
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= segS; i++) {
    const s = s0 + (s1 - s0) * (i / segS);
    for (let j = 0; j <= segV; j++) {
      const t = j / segV;
      const v = v0 + (v1 - v0) * t;
      const h = hullAt(s, v);
      const w = h.w + 0.03 + lap * (1 - t);
      pos.push(h.x, h.y, side * w);
      uv.push((s + 1) / 2, v * 1);
    }
  }
  for (let i = 0; i < segS; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * (segV + 1) + j;
      const b = a + segV + 1;
      if (side < 0) idx.push(a, b, a + 1, b, b + 1, a + 1);
      else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// A squared timber swept along a polyline. `axis` is the fixed side direction of the section (the rib's
// fore-and-aft thickness, or the keel's athwartships width).
function sweepGeo(THREE, pts, axis, halfA, halfB, span) {
  const V = THREE.Vector3;
  const side = new V(axis[0], axis[1], axis[2]).normalize();
  const rings = [];
  let run = 0;
  pts = pts.filter((q, i) => i === 0 || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], q[2] - pts[i - 1][2]) > 1e-5);
  for (let i = 0; i < pts.length; i++) {
    const p = new V(...pts[i]);
    const prev = new V(...pts[Math.max(0, i - 1)]);
    const next = new V(...pts[Math.min(pts.length - 1, i + 1)]);
    const tan = next.clone().sub(prev).normalize();
    const nrm = new V().crossVectors(tan, side).normalize();
    if (i) run += p.distanceTo(new V(...pts[i - 1]));
    const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => p.clone().addScaledVector(side, a * halfA).addScaledVector(nrm, b * halfB));
    rings.push({ c, u: run / span });
  }
  const pos = [];
  const uv = [];
  const quad = (a, b, c, d, ua, ub, va, vb) => {
    pos.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...a.toArray(), ...c.toArray(), ...d.toArray());
    uv.push(ua, va, ub, va, ub, vb, ua, va, ub, vb, ua, vb);
  };
  const faceW = [halfA * 2, halfB * 2, halfA * 2, halfB * 2];
  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    for (let f = 0; f < 4; f++) {
      const n = (f + 1) % 4;
      quad(r0.c[f], r1.c[f], r1.c[n], r0.c[n], r0.u, r1.u, f * 0.13, f * 0.13 + faceW[f] / (span / 2));
    }
  }
  const end = (r, flip) => {
    const [a, b, c, d] = r.c;
    if (flip) quad(a, d, c, b, 0, 0.2, 0, 0.2);
    else quad(a, b, c, d, 0, 0.2, 0, 0.2);
  };
  end(rings[0], false);
  end(rings[rings.length - 1], true);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

function boxGeo(THREE, w, h, d, span, rand) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const ou = rand ? rand() * 3 : 0;
  const ov = rand ? rand() * 3 : 0;
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * dims[f][0] / span + ou, uv.getY(k) * dims[f][1] / (span / 2) + ov);
    }
  }
  return g;
}

function poleGeo(THREE, r0, r1, len, seg, span, rand) {
  const g = new THREE.CylinderGeometry(r0, r1, len, seg || 8, 1);
  const uv = g.attributes.uv;
  const circ = TAU * Math.max(r0, r1);
  const ou = rand ? rand() * 3 : 0;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    uv.setXY(i, v * len / span + ou, u * circ / (span / 2));
  }
  return g;
}

function lumpy(THREE, geo, amount, seed) {
  const rand = seeded(seed);
  const pos = geo.attributes.position;
  const bumps = [];
  for (let i = 0; i < 6; i++) bumps.push([rand() * TAU, rand() * TAU, 0.5 + rand() * 2.5]);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let k = 1;
    for (const [a, b, f] of bumps) k += Math.sin(x * f * 3 + a) * Math.cos(z * f * 3 + b) * Math.sin(y * f * 2 + a) * amount / 3;
    pos.setXYZ(i, x * k, y * k, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

function mesh(THREE, geo, mat, parent, x, y, z, rx, ry, rz, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x || 0, y || 0, z || 0);
  m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Bake every static mesh under `root` into one geometry per material, so the whole yard costs a handful of
// draw calls. Meshes flagged `userData.live` (flames, glows) stay separate, and hidden ones stay hidden.
export function mergeStatic(THREE, root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  const dead = [];
  root.traverseVisible((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || obj.userData.live) return;
    let p = obj.parent;
    while (p && p !== root) {
      if (p.userData.live) return;
      p = p.parent;
    }
    const key = obj.material.uuid + (obj.castShadow ? "c" : "") + (obj.receiveShadow ? "r" : "");
    if (!buckets.has(key)) buckets.set(key, { mat: obj.material, cast: obj.castShadow, recv: obj.receiveShadow, geos: [] });
    let g = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal" && name !== "uv") g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    g.clearGroups();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, obj.matrixWorld));
    buckets.get(key).geos.push(g);
    dead.push(obj);
  });
  for (const obj of dead) obj.parent.remove(obj);
  const out = [];
  for (const { mat, cast, recv, geos } of buckets.values()) {
    const merged = mergeGeometries(geos, false);
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = cast;
    m.receiveShadow = recv;
    root.add(m);
    out.push(m);
  }
  return out;
}

const SKY_R = 140;
const SKY_COLOUR = `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uGround;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uSun;
  uniform vec3 uCloudLit;
  uniform vec3 uCloudDark;
  uniform float uStorm;
  uniform float uStormU;
  uniform float uPaint;
  uniform sampler2D uClouds;
  float skyHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float skyNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(skyHash(i), skyHash(i + vec2(1, 0)), f.x), mix(skyHash(i + vec2(0, 1)), skyHash(i + vec2(1, 1)), f.x), f.y);
  }
  float skyFbm(vec2 p) {
    float a = 0.5;
    float t = 0.0;
    for (int i = 0; i < 5; i++) {
      t += skyNoise(p) * a;
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
      a *= 0.5;
    }
    return t;
  }
  vec3 skyColour(vec3 d, out float cover) {
    float h = d.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
    col = mix(col, uTop, smoothstep(0.22, 0.85, h));
    col = mix(uGround, col, smoothstep(-0.12, 0.0, h));
    float s = max(dot(d, normalize(uSunDir)), 0.0);
    col += uSunColor * (pow(s, 5.0) * 0.55 + pow(s, 40.0) * 0.6) * uSun;
    float u = atan(d.z, d.x) / 6.2831853 + 0.5;
    float v = clamp(asin(clamp(h, 0.0, 1.0)) / 1.5707963, 0.0, 1.0);
    vec4 c = texture2D(uClouds, vec2(u, v));
    float az = abs(fract(u - uStormU + 0.5) - 0.5);
    float bank = (1.0 - smoothstep(0.08, 0.34, az)) * (1.0 - smoothstep(0.15, 0.75, v));
    cover = clamp(c.a * (2.6 + uStorm * 2.0) + bank * (0.55 + uStorm * 0.45) + uStorm * 0.55 * (1.0 - v * 0.5), 0.0, 1.0);
    float lit = c.r * (1.0 - uStorm * 0.85) * (1.0 - bank * 0.8);
    vec3 cloud = mix(uCloudDark, uCloudLit, lit);
    cloud += uSunColor * pow(s, 3.0) * lit * 0.6 * uSun;
    col = mix(col, cloud, cover * smoothstep(-0.02, 0.03, h) * (1.0 - uPaint));
    if (uPaint > 0.0) {
      // Painted cloud deck for the clearing storm: banks projected on a ceiling plane, lit on the sun side
      // with warm rims, thinning to a clear gold strip at the horizon.
      vec2 p = d.xz / (max(h, 0.0) + 0.16) * 0.55 + vec2(3.0, 1.0);
      vec2 toSun = normalize(uSunDir.xz + 1e-4) * 0.18;
      float n = skyFbm(p);
      float nSun = skyFbm(p + toSun);
      float bankP = 1.0 - smoothstep(0.1, 0.4, az);
      float deck = smoothstep(0.4, 0.6, n + bankP * 0.16 - smoothstep(0.25, 0.8, h) * 0.18);
      deck *= smoothstep(0.012, 0.07, h);
      float rim = clamp((nSun - n) * 5.0 + 0.45, 0.0, 1.0);
      vec3 painted = mix(uCloudDark, uCloudLit, rim * 0.8 + 0.08);
      painted += uSunColor * smoothstep(0.44, 0.5, n) * (1.0 - smoothstep(0.5, 0.6, n)) * 0.35;
      painted = mix(painted, uHorizon, (1.0 - smoothstep(0.0, 0.22, h)) * 0.45);
      col = mix(col, painted, deck * uPaint);
    }
    return col;
  }
`;
// Distant land: painted fields and groves that cool and lift toward the haze with distance, lighter on the
// crests, so the hills read as layered storybook country rather than one fogged silhouette.
const HILL_FRAG = SKY_COLOUR + `
  varying vec3 vHillW;
  uniform vec3 uHillNear;
  uniform vec3 uHillFar;
  uniform vec3 uHillTop;
  float hillHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float hillNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hillHash(i), hillHash(i + vec2(1, 0)), f.x), mix(hillHash(i + vec2(0, 1)), hillHash(i + vec2(1, 1)), f.x), f.y);
  }
  float hillFbm(vec2 p) { return hillNoise(p) * 0.55 + hillNoise(p * 2.3 + 4.1) * 0.3 + hillNoise(p * 5.1 + 9.3) * 0.15; }
`;
const HILL_COLOUR = `
  #include <map_fragment>
  {
    float d = length(vHillW.xz);
    float farK = smoothstep(30.0, 112.0, d);
    float crest = clamp(vHillW.y / 18.0, 0.0, 1.0);
    vec3 mid = mix(uHillNear, uHillFar, 0.4) * vec3(0.96, 1.08, 0.92);
    vec3 tone = farK < 0.5 ? mix(uHillNear, mid, farK * 2.0) : mix(mid, uHillFar, farK * 2.0 - 1.0);
    tone = mix(tone, uHillTop, crest * crest * (0.65 - farK * 0.3));
    float groves = smoothstep(0.52, 0.66, hillFbm(vHillW.xz * 0.13 + vHillW.y * 0.05));
    tone = mix(tone, tone * vec3(0.38, 0.52, 0.44), groves * (1.0 - farK * 0.5));
    float fields = hillFbm(vHillW.xz * 0.045 + 2.0);
    tone *= 0.55 + fields * 0.9;
    tone *= 0.86 + 0.28 * hillNoise(vHillW.xz * 0.9 + vHillW.y);
    diffuseColor.rgb = mix(diffuseColor.rgb, tone, smoothstep(24.0, 36.0, d));
  }
`;
// The ring ends at its tallest crest, so the far hills dissolve into the exact dome colour behind them.
const HILL_RIM = `
  #include <fog_fragment>
  {
    vec3 ray = normalize(vHillW - cameraPosition);
    float b = dot(cameraPosition, ray);
    float t = -b + sqrt(b * b - dot(cameraPosition, cameraPosition) + ${SKY_R.toFixed(1)} * ${SKY_R.toFixed(1)});
    float cover;
    vec3 sky = linearToOutputTexel(vec4(toneMapping(skyColour(normalize(cameraPosition + ray * t), cover)), 1.0)).rgb;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, sky, smoothstep(28.0, 84.0, length(vHillW.xz)));
  }
`;

const SKY_VERT = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const SKY_FRAG = SKY_COLOUR + `
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float cover;
    vec3 col = skyColour(d, cover);
    float s = max(dot(d, normalize(uSunDir)), 0.0);
    col += uSunColor * pow(s, 900.0) * 6.0 * uSun * (1.0 - cover * 0.7);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function createSky(THREE, scene) {
  const sunU = Math.atan2(SUN_DIR.z, SUN_DIR.x) / TAU + 0.5;
  const stormU = (sunU + 0.42) % 1;
  const lin = (hex) => new THREE.Color(hex);
  const uniforms = {
    uTop: { value: lin("#24305a") },
    uMid: { value: lin("#7d6a86") },
    uHorizon: { value: lin("#f0a35c") },
    uGround: { value: lin("#3a2a22") },
    uSunDir: { value: new THREE.Vector3(SUN_DIR.x, SUN_DIR.y, SUN_DIR.z) },
    uSunColor: { value: lin("#ffc27a") },
    uCloudLit: { value: lin("#ffc890") },
    uCloudDark: { value: lin("#3c3448") },
    uSun: { value: 1 },
    uStorm: { value: 0 },
    uStormU: { value: stormU },
    uPaint: { value: 0 },
    uClouds: { value: paintSkyClouds(THREE, sunU, stormU) }
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(SKY_R, 32, 20),
    new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms, side: THREE.BackSide, depthWrite: false, fog: false })
  );
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  scene.add(dome);
  return {
    dome,
    uniforms,
    set(mood) {
      if (mood.top) uniforms.uTop.value.set(mood.top);
      if (mood.mid) uniforms.uMid.value.set(mood.mid);
      if (mood.horizon) uniforms.uHorizon.value.set(mood.horizon);
      if (mood.ground) uniforms.uGround.value.set(mood.ground);
      if (mood.cloudLit) uniforms.uCloudLit.value.set(mood.cloudLit);
      if (mood.cloudDark) uniforms.uCloudDark.value.set(mood.cloudDark);
      if (mood.sunColor) uniforms.uSunColor.value.set(mood.sunColor);
      if (mood.sun != null) uniforms.uSun.value = mood.sun;
      if (mood.storm != null) uniforms.uStorm.value = mood.storm;
      uniforms.uStormU.value = mood.stormU ?? stormU;
      uniforms.uPaint.value = mood.paint ?? 0;
      if (mood.sunDir) uniforms.uSunDir.value.set(mood.sunDir.x, mood.sunDir.y, mood.sunDir.z);
    }
  };
}

export function createYard(THREE, scene) {
  const rand = seeded(2026);
  const root = new THREE.Group();
  root.name = "yard";
  scene.add(root);
  const far = new THREE.Group();
  scene.add(far);

  const timberTex = paintTimber(THREE, [128, 94, 64], [1, 1], 31);
  const freshTex = paintTimber(THREE, [178, 144, 104], [1, 1], 37);
  const greyTex = paintTimber(THREE, [112, 98, 84], [1, 1], 43);
  const strakeTex = paintStrakes(THREE, HULL.rows, 0.36, 41);
  const ropeTex = paintRope(THREE, [1, 1]);
  const stoneTex = paintStone(THREE, [1, 1], 71);
  const pitchTex = paintPitch(THREE, [1, 1]);
  const cedarTex = paintFoliage(THREE, [70, 98, 52], [1, 1], 91);
  const oliveTex = paintFoliage(THREE, [116, 128, 82], [1, 1], 95);

  const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.9 }, o));
  const lift = (tex, hex, k) => ({ map: tex.map, bumpMap: tex.bump, emissive: new THREE.Color(hex), emissiveMap: tex.map, emissiveIntensity: k });
  const mats = {
    timber: std(Object.assign(lift(timberTex, 0x3a2617, 0.22), { bumpScale: 1.4, roughness: 0.9 })),
    fresh: std(Object.assign(lift(freshTex, 0x3a2617, 0.2), { bumpScale: 1.2, roughness: 0.88 })),
    grey: std(Object.assign(lift(greyTex, 0x2a1e14, 0.2), { bumpScale: 1.6, roughness: 0.93 })),
    hull: std(Object.assign(lift(strakeTex, 0x3a2617, 0.2), { bumpScale: 1.6, roughnessMap: strakeTex.rough, roughness: 1, side: THREE.DoubleSide })),
    rope: std(Object.assign(lift(ropeTex, 0x2a1a0c, 0.2), { bumpScale: 2, roughness: 0.94 })),
    stone: std(Object.assign(lift(stoneTex, 0x2a1e14, 0.18), { bumpScale: 2.2, roughness: 0.92 })),
    pitch: std({ map: pitchTex.map, bumpMap: pitchTex.bump, bumpScale: 1.2, roughness: 0.42, color: 0xffffff }),
    iron: std({ color: 0x3e3834, metalness: 0.62, roughness: 0.5, emissive: 0x1a1410, emissiveIntensity: 0.35 }),
    cedar: std(Object.assign(lift(cedarTex, 0x16200c, 0.25), { bumpScale: 2.4, roughness: 0.94 })),
    olive: std(Object.assign(lift(oliveTex, 0x1c2210, 0.25), { bumpScale: 2.4, roughness: 0.94 })),
    dark: new THREE.MeshBasicMaterial({ color: 0x0b0704 }),
    coal: std({ color: 0x2e1206, emissive: 0xff520e, emissiveIntensity: 1.5, roughness: 0.85 }),
    glass: std({ color: 0xffd9a0, emissive: 0xffb050, emissiveIntensity: 1.6, roughness: 0.4 }),
    contact: new THREE.MeshBasicMaterial({ map: paintContactShadow(THREE), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    halo: new THREE.MeshBasicMaterial({ map: paintGlowHalo(THREE), transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })
  };
  const shadowGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  function contact(parent, x, z, sx, sz, ry) {
    const m = new THREE.Mesh(shadowGeo, mats.contact);
    m.position.set(x, 0.012, z);
    m.scale.set(sx, 1, sz);
    m.rotation.y = ry || 0;
    m.renderOrder = 1;
    parent.add(m);
    return m;
  }

  const flames = [];
  const lights = [];
  function fire(parent, x, y, z, size, light) {
    const phase = flames.length * 2.17 + 0.4;
    const flameMat = createFlameMaterial(THREE, phase);
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(x, y, z);
    const fin = new THREE.PlaneGeometry(0.28 * size, 0.44 * size, 2, 6).translate(0, 0.21 * size, 0);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(fin, flameMat);
      m.rotation.y = (i * Math.PI) / 3;
      g.add(m);
    }
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.6 * size, 0.6 * size), mats.halo);
    halo.position.y = 0.18 * size;
    g.add(halo);
    parent.add(g);
    const entry = { group: g, flameMat, halo, phase, light: null, base: 0 };
    if (light) {
      const pl = new THREE.PointLight(0xff9636, light, 7, 1.28);
      pl.position.set(x, y + 0.45 * size, z);
      parent.add(pl);
      entry.light = pl;
      entry.base = light;
      lights.push(pl);
    }
    flames.push(entry);
    return entry;
  }

  // ---- ground ---------------------------------------------------------------------------------------------
  const AREA = { x0: -18, z0: -17.5, size: 36, px: 2048 };
  const groundMarks = {
    dirt: [
      { x: 0.2, z: 0.6, rx: 9.6, rz: 6.8, tone: [176, 150, 110], alpha: 0.66, frays: 2200 },
      { x: 0.1, z: 2.3, rx: 6.2, rz: 2.8, tone: [120, 94, 66], alpha: 0.55, frays: 700 },
      { x: -5.6, z: -1.2, rx: 3.2, rz: 2.2, tone: [176, 146, 104], alpha: 0.5, frays: 360 },
      { x: 5.6, z: -2.0, rx: 2.8, rz: 2.2, tone: [150, 120, 86], alpha: 0.5, frays: 300 },
      { x: 0, z: -4.5, rx: 3.6, rz: 2.4, tone: [160, 130, 92], alpha: 0.4, frays: 320 }
    ],
    ruts: [
      { pts: [[-17, -7.5], [-12, -5.2], [-8.6, -2.6], [-6.4, -0.8]], nx: 0.45, nz: 0.9 },
      { pts: [[17, -9], [12.5, -6.4], [8.8, -3.8], [6.2, -2.4]], nx: -0.5, nz: 0.86 }
    ],
    sawdust: [{ x: -4.0, z: -2.8, r: 1.3 }, { x: 7.2, z: -4.0, r: 1.1 }, { x: -7.0, z: -0.7, r: 1.4 }, { x: 2.6, z: 2.6, r: 2.2 }, { x: -1.4, z: 1.2, r: 1.1 }],
    pitch: [{ x: 5.2, z: -1.6, r: 1.2 }, { x: 6.1, z: -0.9, r: 1.0 }, { x: -3.0, z: 2.2, r: 1.6 }],
    shade: [{ x: 0, z: 2.35, r: 5.4, a: 0.34 }]
  };
  const groundTex = paintYardGround(THREE, AREA, groundMarks, 11);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(AREA.size, AREA.size).rotateX(-Math.PI / 2),
    std({ map: groundTex.map, bumpMap: groundTex.bump, bumpScale: 2.2, roughness: 0.92, emissive: 0x2a1c10, emissiveMap: groundTex.map, emissiveIntensity: 0.16 })
  );
  ground.position.set(AREA.x0 + AREA.size / 2, 0, AREA.z0 + AREA.size / 2);
  ground.receiveShadow = true;
  scene.add(ground);

  const meadowTex = paintMeadow(THREE, [34, 34], 5);
  const landGeo = new THREE.RingGeometry(0.5, 100, 96, 28).rotateX(-Math.PI / 2);
  const lp = landGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i);
    const z = lp.getZ(i);
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    const rise = Math.max(0, (r - 26) / 40);
    const hills = rise * rise * (3.4 + Math.sin(a * 3 + 0.7) * 1.8 + Math.sin(a * 7 + 2.1) * 0.9 + Math.sin(r * 0.21) * 0.8);
    lp.setY(i, r < 25 ? -0.03 : hills - 0.03);
  }
  landGeo.computeVertexNormals();
  const hillUniforms = {
    uHillNear: { value: new THREE.Color("#5e6a34") },
    uHillFar: { value: new THREE.Color("#7c7f8e") },
    uHillTop: { value: new THREE.Color("#b0a070") }
  };
  const paintHills = (mat) => {
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, hillUniforms, sky.uniforms);
      shader.vertexShader = "varying vec3 vHillW;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvHillW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = HILL_FRAG + shader.fragmentShader.replace("#include <map_fragment>", HILL_COLOUR).replace("#include <fog_fragment>", HILL_RIM);
    };
    mat.customProgramCacheKey = () => "hills";
    return mat;
  };
  const land = new THREE.Mesh(landGeo, paintHills(std({ map: meadowTex.map, bumpMap: meadowTex.bump, bumpScale: 1.6, color: 0xd8d0b8, roughness: 0.95, emissive: 0x1c2010, emissiveMap: meadowTex.map, emissiveIntensity: 0.14 })));
  land.receiveShadow = true;
  scene.add(land);

  const hillMat = paintHills(std({ map: meadowTex.map, color: 0xd8d0b8, roughness: 1, emissive: 0x202418, emissiveIntensity: 0.2 }));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + rand() * 0.4;
    const r = 78 + rand() * 14;
    const hill = new THREE.Mesh(lumpy(THREE, new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2), 0.25, 300 + i), hillMat);
    hill.scale.set(22 + rand() * 16, 7 + rand() * 9, 14 + rand() * 8);
    hill.position.set(Math.cos(a) * r, -1.5, Math.sin(a) * r);
    hill.rotation.y = -a;
    far.add(hill);
  }

  const sky = createSky(THREE, scene);
  const hills = {
    set(m) {
      if (m.near) hillUniforms.uHillNear.value.set(m.near);
      if (m.far) hillUniforms.uHillFar.value.set(m.far);
      if (m.top) hillUniforms.uHillTop.value.set(m.top);
    }
  };

  // ---- the ark ----------------------------------------------------------------------------------------------
  function buildArk(ark) {
    const hull = new THREE.Group();
    ark.add(hull);
    const stand = new THREE.Group();
    stand.position.copy(ark.position);
    root.add(stand);
    const r2 = seeded(7);
    const rows = HULL.rows;
    for (let i = 0; i < rows; i++) {
      const v0 = i / rows;
      const v1 = (i + 1) / rows;
      const reach = Math.min(0.97, 0.92 - 0.76 * Math.pow(i / (rows - 1), 1.15) + (r2() - 0.5) * 0.08);
      for (const side of [-1, 1]) {
        const end = side > 0 ? Math.min(0.97, reach + 0.06) : reach;
        mesh(THREE, stripGeo(THREE, -0.985, end, v0, v1 + 0.012, side, rows, 0.018), mats.hull, hull);
      }
    }
    const span = 2;
    const ribPath = (s, over) => {
      const pts = [];
      const n = 12;
      for (let k = n; k >= 0; k--) {
        const h = hullAt(s, k / n);
        pts.push([h.x, h.y, -(h.w - 0.07)]);
      }
      for (let k = 1; k <= n; k++) {
        const h = hullAt(s, k / n);
        pts.push([h.x, h.y, h.w - 0.07]);
      }
      if (over) {
        const a = hullAt(s, 1);
        pts.unshift([a.x, a.y + over, -(a.w + 0.04)]);
        pts.push([a.x, a.y + over, a.w + 0.04]);
      }
      return pts;
    };
    const ribs = [];
    for (let k = 0; k < 15; k++) {
      const s = -0.9 + k * (1.8 / 14);
      ribs.push(s);
      const over = s > 0.05 ? 0.22 + r2() * 0.25 : 0;
      mesh(THREE, sweepGeo(THREE, ribPath(s, over), [1, 0, 0], 0.075, 0.085, span), mats.timber, hull);
    }
    const keel = [];
    const sternTop = hullAt(-1, 1);
    const stemTop = hullAt(1, 1);
    keel.push([HULL.x0 - 0.55, sternTop.top + 0.75, 0], [HULL.x0 - 0.34, sternTop.top - 0.1, 0], [HULL.x0 - 0.16, hullAt(-1, 0).bottom + 0.4, 0]);
    for (let k = 0; k <= 24; k++) {
      const s = -1 + (k / 24) * 2;
      const h = hullAt(s, 0);
      keel.push([h.x, h.bottom - 0.1, 0]);
    }
    keel.push([HULL.x1 + 0.16, hullAt(1, 0).bottom + 0.4, 0], [HULL.x1 + 0.36, stemTop.top - 0.1, 0], [HULL.x1 + 0.6, stemTop.top + 0.85, 0]);
    mesh(THREE, sweepGeo(THREE, keel, [0, 0, 1], 0.13, 0.15, span), mats.timber, hull);

    for (const side of [-1, 1]) {
      const rail = [];
      for (let k = 0; k <= 20; k++) {
        const s = -0.98 + (k / 20) * 1.12;
        const h = hullAt(s, 1);
        rail.push([h.x, h.y + 0.05, side * (h.w + 0.06)]);
      }
      mesh(THREE, sweepGeo(THREE, rail, [0, 1, 0], 0.09, 0.08, span), mats.grey, hull);
      for (const sv of [0.42, 0.72]) {
        const wale = [];
        for (let k = 0; k <= 26; k++) {
          const s = -0.98 + (k / 26) * (sv > 0.5 ? 1.35 : 1.7);
          const h = hullAt(s, sv);
          wale.push([h.x, h.y, side * (h.w + 0.075)]);
        }
        mesh(THREE, sweepGeo(THREE, wale, [0, 1, 0], 0.07, 0.05, span), mats.grey, hull);
      }
    }
    const deckN = 14;
    for (let k = 0; k < deckN; k++) {
      const sa = -0.97 + (k / deckN) * 0.8;
      const sb = -0.97 + ((k + 1) / deckN) * 0.8;
      const ha = hullAt(sa, 1);
      const hb = hullAt(sb, 1);
      const len = Math.hypot(hb.x - ha.x, hb.y - ha.y) + 0.02;
      mesh(THREE, boxGeo(THREE, len, 0.07, Math.min(ha.w, hb.w) * 2 + 0.06, span, r2), mats.timber, hull, (ha.x + hb.x) / 2, (ha.y + hb.y) / 2 - 0.04, 0, 0, 0, Math.atan2(hb.y - ha.y, hb.x - ha.x));
    }
    for (const s of ribs) {
      if (s < -0.15) continue;
      const h = hullAt(s, 1);
      mesh(THREE, boxGeo(THREE, 0.13, 0.13, h.w * 2 + 0.1, span, r2), mats.timber, hull, h.x, h.y - 0.08, 0);
    }
    for (const [s, z] of [[0.28, -0.42], [0.36, 0.38]]) {
      const h = hullAt(s, 1);
      mesh(THREE, boxGeo(THREE, 1.3, 0.06, 0.32, span, r2), mats.fresh, hull, h.x, h.y + 0.02, z, 0, 0.04 * z, 0);
    }
    for (let k = 0; k < ribs.length - 1; k++) {
      const s = (ribs[k] + ribs[k + 1]) / 2;
      if (s > 0.6) continue;
      const v = hullV(s, 1.3);
      const w = Math.min(hullAt(ribs[k], v).w, hullAt(ribs[k + 1], v).w) * 0.9;
      mesh(THREE, boxGeo(THREE, (ribs[k + 1] - ribs[k]) * HULL_L * 1.02, 0.07, w * 2, span, r2), mats.grey, hull, HULL_C + s * HULL_L, 1.3, 0);
    }
    for (let k = 0; k < 6; k++) {
      const s = -0.72 + k * 0.29;
      const h = hullAt(s, 0);
      for (let layer = 0; layer < 2; layer++) {
        const y = 0.075 + layer * 0.15;
        if (layer === 0) {
          for (const dz of [-0.24, 0.24]) mesh(THREE, boxGeo(THREE, 0.62, 0.15, 0.2, span, r2), mats.grey, stand, h.x, y, dz);
        } else {
          for (const dx of [-0.2, 0.2]) mesh(THREE, boxGeo(THREE, 0.2, 0.15, 0.72, span, r2), mats.grey, stand, h.x + dx, y, 0);
        }
      }
      contact(stand, h.x, 0, 1.1, 1.3);
    }
    for (const s of [-0.62, -0.22, 0.2, 0.58]) {
      for (const side of [-1, 1]) {
        const h = hullAt(s, hullV(s, 1.35));
        const footZ = side * 1.02;
        const topZ = side * (h.w + 0.05);
        const len = Math.hypot(1.35, topZ - footZ);
        mesh(THREE, poleGeo(THREE, 0.055, 0.065, len, 7, span, r2), mats.grey, stand, h.x, 0.675, (footZ + topZ) / 2, Math.atan2(topZ - footZ, 1.35), 0, 0);
        contact(stand, h.x, footZ, 0.4, 0.4);
      }
    }

    const doorS = (-3.0 - HULL_C) / HULL_L;
    const doorY = [1.55, 2.6];
    const frame = (y) => {
      const v = hullV(doorS, y);
      const h = hullAt(doorS, v);
      return h.w + 0.05;
    };
    const midW = frame((doorY[0] + doorY[1]) / 2);
    const tilt = Math.atan2(frame(doorY[1]) - frame(doorY[0]), doorY[1] - doorY[0]);
    const doorGrp = new THREE.Group();
    doorGrp.position.set(-3.0, (doorY[0] + doorY[1]) / 2, -midW);
    doorGrp.rotation.x = -tilt;
    hull.add(doorGrp);
    mesh(THREE, new THREE.PlaneGeometry(0.7, 1.05).rotateY(Math.PI), mats.dark, doorGrp, 0, 0, -0.012, 0, 0, 0, false);
    for (const dx of [-0.4, 0.4]) mesh(THREE, boxGeo(THREE, 0.12, 1.2, 0.12, span, r2), mats.grey, doorGrp, dx, 0, -0.03);
    mesh(THREE, boxGeo(THREE, 0.95, 0.13, 0.13, span, r2), mats.grey, doorGrp, 0, 0.6, -0.03);
    mesh(THREE, boxGeo(THREE, 0.95, 0.1, 0.18, span, r2), mats.grey, doorGrp, 0, -0.56, -0.05);

    const rampTop = [-3.05, doorY[0] - 0.04];
    const rampFoot = [-0.8, 0.03];
    const rampZ = -1.115 + 0.0;
    const run = rampFoot[0] - rampTop[0];
    const rise = rampTop[1] - rampFoot[1];
    const rampLen = Math.hypot(run, rise);
    const slope = Math.atan2(rise, run);
    const ramp = new THREE.Group();
    ramp.position.set((rampTop[0] + rampFoot[0]) / 2, (rampTop[1] + rampFoot[1]) / 2, rampZ);
    ramp.rotation.z = -slope;
    stand.add(ramp);
    mesh(THREE, boxGeo(THREE, rampLen, 0.08, 0.64, span, r2), mats.fresh, ramp, 0, 0, 0);
    for (let k = 0; k < 8; k++) mesh(THREE, boxGeo(THREE, 0.05, 0.05, 0.6, span, r2), mats.grey, ramp, -rampLen / 2 + 0.25 + k * (rampLen - 0.4) / 7, 0.06, 0);
    for (const dz of [-0.28, 0.28]) mesh(THREE, boxGeo(THREE, rampLen, 0.1, 0.06, span, r2), mats.grey, ramp, 0, -0.06, dz);
    for (const fx of [0.32, 0.62]) {
      const x = rampTop[0] + run * fx;
      const y = rampTop[1] - rise * fx - 0.06;
      for (const dz of [-0.26, 0.26]) mesh(THREE, poleGeo(THREE, 0.05, 0.06, y, 7, span, r2), mats.grey, stand, x, y / 2, rampZ + dz);
      contact(stand, x, rampZ, 0.5, 0.8);
    }
    for (let k = 0; k <= 4; k++) {
      const fx = 0.06 + k * 0.22;
      const x = rampTop[0] + run * fx;
      const y = rampTop[1] - rise * fx;
      mesh(THREE, poleGeo(THREE, 0.03, 0.035, 0.7, 6, span, r2), mats.grey, stand, x, y + 0.35, rampZ - 0.3);
    }
    const railLen = rampLen * 0.9;
    const rail = mesh(THREE, poleGeo(THREE, 0.03, 0.03, railLen, 6, span, r2), mats.rope, stand, rampTop[0] + run * 0.5, rampTop[1] - rise * 0.5 + 0.68, rampZ - 0.3);
    rail.rotation.z = Math.PI / 2 - slope;
    contact(stand, rampFoot[0] - 0.2, rampZ, 1.0, 0.9);

    const lampAt = new THREE.Vector3(-2.25, 2.75, -1.45);
    lantern(hull, lampAt.x, lampAt.y, lampAt.z, 0.95, 7);
    mesh(THREE, boxGeo(THREE, 0.08, 0.08, 0.42, span, r2), mats.grey, hull, lampAt.x, lampAt.y + 0.36, lampAt.z + 0.2);
    contact(stand, 0, 0, 9.2, 3.2);
    return { hull, lampAt };
  }

  function lantern(parent, x, y, z, size, light) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    const s = size || 1;
    mesh(THREE, new THREE.CylinderGeometry(0.09 * s, 0.11 * s, 0.04 * s, 8), mats.iron, g, 0, 0.13 * s, 0);
    mesh(THREE, new THREE.ConeGeometry(0.13 * s, 0.12 * s, 8), mats.iron, g, 0, 0.2 * s, 0);
    mesh(THREE, new THREE.TorusGeometry(0.04 * s, 0.01 * s, 5, 10), mats.iron, g, 0, 0.29 * s, 0);
    mesh(THREE, new THREE.CylinderGeometry(0.1 * s, 0.1 * s, 0.04 * s, 8), mats.iron, g, 0, -0.12 * s, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      mesh(THREE, new THREE.BoxGeometry(0.015 * s, 0.24 * s, 0.015 * s), mats.iron, g, Math.cos(a) * 0.095 * s, 0, Math.sin(a) * 0.095 * s);
    }
    const glass = mesh(THREE, new THREE.CylinderGeometry(0.085 * s, 0.085 * s, 0.22 * s, 8), mats.glass, g, 0, 0, 0, 0, 0, 0, false);
    glass.userData.live = true;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.9 * s, 0.9 * s), mats.halo);
    halo.userData.live = true;
    g.add(halo);
    const pl = new THREE.PointLight(0xff9636, light || 6, 6.5, 1.28);
    g.add(pl);
    lights.push(pl);
    flames.push({ group: null, flameMat: null, halo, phase: flames.length * 2.17 + 1.1, light: pl, base: light || 16 });
    return g;
  }

  // ---- props -------------------------------------------------------------------------------------------------
  function at(x, z, yaw) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = yaw || 0;
    root.add(g);
    return g;
  }

  const builders = {
    lumber(g, w, d) {
      const layers = [5, 4, 3];
      let y = 0;
      layers.forEach((n, L) => {
        const gap = d / n;
        for (let i = 0; i < n; i++) {
          const len = w * (0.86 + rand() * 0.14);
          const zz = -d / 2 + gap * (i + 0.5);
          mesh(THREE, boxGeo(THREE, len, 0.26, 0.26, 2, rand), rand() > 0.3 ? mats.fresh : mats.timber, g, (rand() - 0.5) * 0.2, y + 0.13, zz, 0, (rand() - 0.5) * 0.04, 0);
        }
        y += 0.26;
        if (L < layers.length - 1) {
          for (const sx of [-w * 0.35, 0, w * 0.35]) mesh(THREE, boxGeo(THREE, 0.08, 0.06, d * 0.95, 2, rand), mats.grey, g, sx, y + 0.03, 0);
          y += 0.06;
        }
      });
      contact(g, 0, 0, w * 1.25, d * 1.5);
    },
    sawhorses(g, w) {
      const legGeo = poleGeo(THREE, 0.04, 0.05, 1.0, 6, 2, rand);
      for (const sx of [-w * 0.32, w * 0.32]) {
        mesh(THREE, boxGeo(THREE, 0.12, 0.1, 0.72, 2, rand), mats.grey, g, sx, 0.86, 0);
        for (const dz of [-0.28, 0.28]) {
          for (const dx of [-0.16, 0.16]) mesh(THREE, legGeo, mats.grey, g, sx + dx, 0.43, dz, 0, 0, dx > 0 ? -0.36 : 0.36);
        }
        mesh(THREE, boxGeo(THREE, 0.06, 0.06, 0.5, 2, rand), mats.grey, g, sx, 0.36, 0);
      }
      const len = w * 1.15;
      const cut = 0.42;
      mesh(THREE, boxGeo(THREE, len, 0.15, 0.3, 2, rand), mats.fresh, g, 0, 0.985, 0);
      mesh(THREE, boxGeo(THREE, len / 2 + cut - 0.012, 0.15, 0.3, 2, rand), mats.fresh, g, -len / 4 + cut / 2 - 0.006, 1.135, 0);
      mesh(THREE, boxGeo(THREE, len / 2 - cut - 0.012, 0.15, 0.3, 2, rand), mats.fresh, g, len / 4 + cut / 2 + 0.006, 1.135, 0);
      const saw = new THREE.Group();
      saw.position.set(cut, 1.25, 0);
      saw.rotation.z = -0.5;
      g.add(saw);
      mesh(THREE, new THREE.BoxGeometry(0.7, 0.13, 0.008), mats.iron, saw, 0.1, 0, 0);
      mesh(THREE, boxGeo(THREE, 0.08, 0.2, 0.05, 2, rand), mats.timber, saw, 0.5, 0.03, 0);
      contact(g, 0, 0, w * 1.4, 1.2);
    },
    bench(g, w, d) {
      mesh(THREE, boxGeo(THREE, w, 0.1, d, 2, rand), mats.fresh, g, 0, 0.82, 0);
      for (const sx of [-w * 0.4, w * 0.4]) {
        for (const sz of [-d * 0.36, d * 0.36]) mesh(THREE, boxGeo(THREE, 0.1, 0.8, 0.1, 2, rand), mats.timber, g, sx, 0.4, sz, sz * 0.18, 0, sx * -0.05);
        mesh(THREE, boxGeo(THREE, 0.07, 0.07, d * 0.8, 2, rand), mats.timber, g, sx, 0.25, 0);
      }
      mesh(THREE, boxGeo(THREE, w * 0.8, 0.07, 0.07, 2, rand), mats.timber, g, 0, 0.25, 0);
      const mallet = new THREE.Group();
      mallet.name = "mallet";
      mallet.position.set(-w * 0.28, 0.93, 0.05);
      mallet.rotation.y = 0.5;
      g.add(mallet);
      mesh(THREE, poleGeo(THREE, 0.08, 0.08, 0.26, 10, 2, rand), mats.timber, mallet, 0, 0, 0, 0, 0, Math.PI / 2);
      mesh(THREE, poleGeo(THREE, 0.022, 0.026, 0.42, 6, 2, rand), mats.grey, mallet, 0.02, -0.04, 0.22, Math.PI / 2, 0, 0);
      const adze = new THREE.Group();
      adze.position.set(w * 0.12, 0.89, -0.08);
      adze.rotation.y = -0.3;
      g.add(adze);
      mesh(THREE, poleGeo(THREE, 0.022, 0.026, 0.55, 6, 2, rand), mats.grey, adze, 0, 0, 0, 0, 0, Math.PI / 2);
      mesh(THREE, new THREE.BoxGeometry(0.05, 0.03, 0.16), mats.iron, adze, 0.28, 0, 0.06, 0, 0, 0);
      for (let i = 0; i < 2; i++) {
        mesh(THREE, poleGeo(THREE, 0.014, 0.018, 0.22, 6, 2, rand), mats.grey, g, w * 0.32 + i * 0.07, 0.88, 0.12, Math.PI / 2, 0.2, 0);
        mesh(THREE, new THREE.BoxGeometry(0.02, 0.008, 0.08), mats.iron, g, w * 0.32 + i * 0.07, 0.88, 0.27);
      }
      mesh(THREE, boxGeo(THREE, w * 0.5, 0.05, 0.22, 2, rand), mats.timber, g, -w * 0.02, 0.9, -0.12, 0, 0.08, 0);
      contact(g, 0, 0, w * 1.3, d * 2.0);
    },
    pitchfire(g) {
      const stoneGeo = lumpy(THREE, new THREE.IcosahedronGeometry(0.17, 1), 0.4, 5);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        const st = mesh(THREE, stoneGeo, mats.stone, g, Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55, rand(), rand() * 3, 0);
        st.scale.set(1.1 + rand() * 0.3, 0.65, 1 + rand() * 0.3);
      }
      const log = poleGeo(THREE, 0.07, 0.08, 0.9, 7, 2, rand);
      for (let i = 0; i < 4; i++) mesh(THREE, log, mats.grey, g, 0, 0.1, 0, 0, (i / 4) * Math.PI, Math.PI / 2 - 0.12);
      mesh(THREE, lumpy(THREE, new THREE.SphereGeometry(0.34, 12, 6, 0, TAU, 0, Math.PI / 2), 0.2, 9), mats.coal, g, 0, 0.02, 0, 0, 0, 0, false).scale.set(1, 0.35, 1);
      fire(g, 0, 0.12, 0, 2.0, 8);
      const legGeo = poleGeo(THREE, 0.025, 0.025, 1.45, 6, 2, rand);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.3;
        mesh(THREE, legGeo, mats.iron, g, Math.cos(a) * 0.48, 0.66, Math.sin(a) * 0.48, Math.sin(a) * 0.36, 0, -Math.cos(a) * 0.36);
      }
      const prof = [[0.05, 0], [0.3, 0.03], [0.42, 0.16], [0.44, 0.34], [0.4, 0.46], [0.43, 0.5]].map(([r, y]) => new THREE.Vector2(r, y));
      mesh(THREE, new THREE.LatheGeometry(prof, 18), mats.iron, g, 0, 0.62, 0);
      mesh(THREE, new THREE.CircleGeometry(0.39, 18).rotateX(-Math.PI / 2), mats.pitch, g, 0, 1.06, 0);
      mesh(THREE, new THREE.TorusGeometry(0.43, 0.025, 5, 18).rotateX(Math.PI / 2), mats.iron, g, 0, 1.12, 0);
      const ladle = mesh(THREE, poleGeo(THREE, 0.02, 0.025, 1.0, 6, 2, rand), mats.timber, g, 0.18, 1.3, 0.05, 0, 0, -0.75);
      ladle.rotation.x = 0.2;
      contact(g, 0, 0, 2.1, 2.1);
      steam.push({ x: g.position.x, y: 1.12, z: g.position.z });
    },
    barrels(g) {
      const prof = [[0.0, 0], [0.24, 0], [0.29, 0.18], [0.31, 0.34], [0.29, 0.52], [0.24, 0.68], [0.0, 0.68]].map(([r, y]) => new THREE.Vector2(r, y));
      const bodyGeo = new THREE.LatheGeometry(prof, 16);
      const uv = bodyGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 0.4, uv.getX(i) * 3.6);
      const hoop = new THREE.TorusGeometry(1, 0.018, 4, 18).rotateX(Math.PI / 2);
      const put = (x, z, lying, yaw) => {
        const b = new THREE.Group();
        b.position.set(x, lying ? 0.3 : 0, z);
        b.rotation.set(0, yaw, lying ? Math.PI / 2 : 0);
        if (lying) b.position.y = 0.31;
        g.add(b);
        mesh(THREE, bodyGeo, mats.timber, b, 0, lying ? -0.34 : 0, 0);
        for (const [hy, hr] of [[0.06, 0.255], [0.2, 0.296], [0.48, 0.296], [0.62, 0.255]]) {
          const h = mesh(THREE, hoop, mats.iron, b, 0, hy - (lying ? 0.34 : 0), 0);
          h.scale.set(hr + 0.01, 1, hr + 0.01);
        }
        if (!lying) mesh(THREE, new THREE.CircleGeometry(0.235, 16).rotateX(-Math.PI / 2), mats.pitch, b, 0, 0.66, 0);
        contact(g, x, z, 0.95, 0.95);
      };
      put(-0.22, -0.18, false, 0.3);
      put(0.4, 0.05, false, 1.2);
      put(0.02, 0.5, true, 0.6);
    },
    rope(g) {
      for (let i = 0; i < 5; i++) {
        const t = new THREE.TorusGeometry(0.24 - i * 0.012, 0.045, 7, 22).rotateX(Math.PI / 2);
        const uv = t.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 10, uv.getY(k));
        mesh(THREE, t, mats.rope, g, (rand() - 0.5) * 0.03, 0.045 + i * 0.075, (rand() - 0.5) * 0.03);
      }
      const tail = [];
      for (let k = 0; k <= 10; k++) tail.push([0.24 + k * 0.08, 0.04, Math.sin(k * 0.7) * 0.12]);
      mesh(THREE, sweepGeo(THREE, tail, [0, 1, 0], 0.04, 0.04, 0.5), mats.rope, g);
      contact(g, 0, 0, 0.9, 0.9);
    },
    post(g) {
      const h = 2.35;
      mesh(THREE, poleGeo(THREE, 0.08, 0.1, h, 8, 2, rand), mats.grey, g, 0, h / 2, 0);
      mesh(THREE, boxGeo(THREE, 0.62, 0.08, 0.08, 2, rand), mats.grey, g, 0.27, h - 0.12, 0);
      const brace = mesh(THREE, boxGeo(THREE, 0.38, 0.05, 0.05, 2, rand), mats.grey, g, 0.14, h - 0.3, 0);
      brace.rotation.z = 0.78;
      mesh(THREE, poleGeo(THREE, 0.006, 0.006, 0.2, 4, 2, rand), mats.rope, g, 0.5, h - 0.24, 0);
      lantern(g, 0.5, h - 0.48, 0, 1, 5);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        mesh(THREE, lumpy(THREE, new THREE.IcosahedronGeometry(0.12, 0), 0.3, 20 + i), mats.stone, g, Math.cos(a) * 0.17, 0.04, Math.sin(a) * 0.17);
      }
      contact(g, 0, 0, 0.7, 0.7);
    },
    boulder(g, w) {
      const geo = lumpy(THREE, new THREE.IcosahedronGeometry(0.5, 2), 0.35, Math.floor(rand() * 999));
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setY(i, Math.max(-0.05, pos.getY(i) + 0.22));
      geo.computeVertexNormals();
      const rock = mesh(THREE, geo, mats.stone, g, 0, 0, 0, 0, rand() * 3, 0);
      rock.scale.set(w * 1.05, w * 0.85, w * (0.8 + rand() * 0.3));
      for (let i = 0; i < 3; i++) {
        const a = rand() * TAU;
        const s = 0.12 + rand() * 0.12;
        mesh(THREE, lumpy(THREE, new THREE.IcosahedronGeometry(s, 0), 0.3, i + 40), mats.stone, g, Math.cos(a) * w * 0.62, s * 0.4, Math.sin(a) * w * 0.62);
      }
      contact(g, 0, 0, w * 1.8, w * 1.6);
    },
    stump(g, w) {
      mesh(THREE, poleGeo(THREE, w * 0.9, w, 0.42, 10, 2, rand), mats.grey, g, 0, 0.21, 0);
      mesh(THREE, new THREE.CircleGeometry(w * 0.88, 12).rotateX(-Math.PI / 2), mats.fresh, g, 0, 0.425, 0);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + rand();
        const root2 = mesh(THREE, poleGeo(THREE, 0.04, w * 0.35, 0.5, 6, 2, rand), mats.grey, g, Math.cos(a) * w * 0.9, 0.08, Math.sin(a) * w * 0.9);
        root2.rotation.set(0, -a, Math.PI / 2 - 0.35);
      }
      contact(g, 0, 0, w * 3.2, w * 3.2);
    },
    logs(g, w, d) {
      const n = [3, 2, 1];
      const r = 0.2;
      n.forEach((count, L) => {
        for (let i = 0; i < count; i++) {
          const z = (i - (count - 1) / 2) * r * 2.05;
          mesh(THREE, poleGeo(THREE, r * (0.9 + rand() * 0.15), r, w * (0.88 + rand() * 0.12), 9, 2, rand), mats.grey, g, (rand() - 0.5) * 0.2, r + L * r * 1.75, z, 0, 0, Math.PI / 2);
        }
      });
      for (const sx of [-w / 2, w / 2]) {
        mesh(THREE, poleGeo(THREE, 0.05, 0.05, 0.9, 6, 2, rand), mats.grey, g, sx * 0.9, 0.45, d / 2, 0.1, 0, 0);
        mesh(THREE, poleGeo(THREE, 0.05, 0.05, 0.9, 6, 2, rand), mats.grey, g, sx * 0.9, 0.45, -d / 2, -0.1, 0, 0);
      }
      contact(g, 0, 0, w * 1.2, d * 1.6);
    },
    tree(g, w, kind) {
      const olive = kind === "olive";
      const h = olive ? 1.5 : 4.2;
      const up = new THREE.Vector3(0, 1, 0);
      const limb = (from, dir, len, r0, r1) => {
        const m = mesh(THREE, poleGeo(THREE, r1, r0, len, 8, 2, rand), mats.grey, g, from.x + dir.x * len / 2, from.y + dir.y * len / 2, from.z + dir.z * len / 2);
        m.quaternion.setFromUnitVectors(up, dir);
        return from.clone().addScaledVector(dir, len);
      };
      const clump = (c, r, flat) => {
        for (let i = 0; i < 4; i++) {
          const geo = lumpy(THREE, new THREE.SphereGeometry(1, 16, 11), 0.36, Math.floor(rand() * 999));
          const uv = geo.attributes.uv;
          for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 3, uv.getY(k) * 2);
          const s = r * (0.55 + rand() * 0.35);
          const a = rand() * TAU;
          const blob = mesh(THREE, geo, olive ? mats.olive : mats.cedar, g, c.x + Math.cos(a) * r * 0.55, c.y + (rand() - 0.3) * r * flat, c.z + Math.sin(a) * r * 0.55, 0, rand() * 3, 0);
          blob.scale.set(s, s * flat, s * (0.85 + rand() * 0.3));
        }
      };
      const lean = new THREE.Vector3((rand() - 0.5) * 0.16, 1, (rand() - 0.5) * 0.16).normalize();
      const top = limb(new THREE.Vector3(), lean, h, w, w * 0.45);
      const n = olive ? 4 : 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand() * 0.7;
        const at = olive ? h * (0.7 + rand() * 0.25) : h * (0.35 + (i / n) * 0.55);
        const from = lean.clone().multiplyScalar(at);
        const rise = olive ? 0.9 + rand() * 0.4 : 0.15 + rand() * 0.2;
        const dir = new THREE.Vector3(Math.cos(a), rise, Math.sin(a)).normalize();
        const len = (olive ? 0.9 : 1.9 - (i / n) * 1.1) * (0.8 + rand() * 0.35);
        const tip = limb(from, dir, len, w * 0.42, w * 0.16);
        clump(tip, olive ? 0.7 : 0.95 - (i / n) * 0.35, olive ? 0.72 : 0.48);
      }
      clump(top, olive ? 0.85 : 0.6, olive ? 0.7 : 0.6);
      contact(g, 0, 0, w * 9, w * 9);
    },
    tower(g, w, d) {
      const h = 3.55;
      const levels = [1.15, 2.25, 3.05];
      const post = poleGeo(THREE, 0.065, 0.075, h, 7, 2, rand);
      for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) mesh(THREE, post, mats.grey, g, sx, h / 2, sz);
      for (const y of levels) {
        for (const sz of [-d / 2, d / 2]) mesh(THREE, boxGeo(THREE, w + 0.14, 0.09, 0.09, 2, rand), mats.grey, g, 0, y, sz);
        for (const sx of [-w / 2, w / 2]) mesh(THREE, boxGeo(THREE, 0.09, 0.09, d + 0.14, 2, rand), mats.grey, g, sx, y, 0);
        const boards = Math.round(w / 0.26);
        for (let i = 0; i < boards; i++) mesh(THREE, boxGeo(THREE, w / boards - 0.03, 0.045, d + 0.1, 2, rand), mats.timber, g, -w / 2 + (i + 0.5) * (w / boards), y + 0.065, 0, 0, (rand() - 0.5) * 0.03, 0);
      }
      for (const sz of [-d / 2, d / 2]) {
        let y0 = 0.05;
        levels.forEach((y, i) => {
          const len = Math.hypot(w, y - y0);
          const br = mesh(THREE, boxGeo(THREE, len, 0.06, 0.05, 2, rand), mats.grey, g, 0, (y + y0) / 2, sz + (sz > 0 ? 0.06 : -0.06));
          br.rotation.z = Math.atan2(y - y0, w) * (i % 2 ? -1 : 1);
          y0 = y;
        });
      }
      const lx = -w / 2 - 0.12;
      for (const dz of [-0.22, 0.22]) mesh(THREE, poleGeo(THREE, 0.035, 0.035, levels[2] + 0.5, 6, 2, rand), mats.timber, g, lx, (levels[2] + 0.5) / 2, dz, 0, 0, 0.06);
      for (let y = 0.3; y < levels[2] + 0.2; y += 0.32) mesh(THREE, poleGeo(THREE, 0.025, 0.025, 0.48, 5, 2, rand), mats.timber, g, lx + y * 0.03 - 0.05, y, 0, Math.PI / 2, 0, 0);
      mesh(THREE, new THREE.TorusGeometry(0.18, 0.04, 6, 16).rotateX(Math.PI / 2), mats.rope, g, w * 0.2, levels[2] + 0.13, d * 0.1);
      contact(g, 0, 0, w * 1.6, d * 1.8);
    },
    walkway(g, w, d) {
      const y = 3.05;
      const boards = Math.round(w / 0.3);
      for (let i = 0; i < boards; i++) mesh(THREE, boxGeo(THREE, w / boards - 0.03, 0.05, d, 2, rand), mats.timber, g, -w / 2 + (i + 0.5) * (w / boards), y, 0, 0, (rand() - 0.5) * 0.02, 0);
      for (const sz of [-d / 2, d / 2]) mesh(THREE, boxGeo(THREE, w, 0.1, 0.1, 2, rand), mats.grey, g, 0, y - 0.08, sz);
      for (let k = 0; k <= 4; k++) mesh(THREE, poleGeo(THREE, 0.03, 0.03, 0.85, 6, 2, rand), mats.grey, g, -w / 2 + (k / 4) * w, y + 0.45, d / 2);
      const rail = mesh(THREE, poleGeo(THREE, 0.03, 0.03, w, 6, 2, rand), mats.rope, g, 0, y + 0.86, d / 2);
      rail.rotation.z = Math.PI / 2;
    },
    crane(g) {
      const h = 5.6;
      mesh(THREE, poleGeo(THREE, 0.11, 0.14, h, 8, 2, rand), mats.timber, g, 0, h / 2, 0);
      mesh(THREE, new THREE.BoxGeometry(0.24, 0.16, 0.24), mats.grey, g, 0, 0.08, 0);
      const boomLen = 3.6;
      const boom = new THREE.Group();
      boom.position.set(0, 3.2, 0);
      boom.rotation.set(0, Math.PI * 0.82, 0.42);
      g.add(boom);
      mesh(THREE, poleGeo(THREE, 0.07, 0.085, boomLen, 7, 2, rand), mats.timber, boom, boomLen / 2, 0, 0, 0, 0, Math.PI / 2);
      const tip = new THREE.Vector3(boomLen, 0, 0).applyEuler(boom.rotation).add(boom.position);
      const top = new THREE.Vector3(0, h - 0.1, 0);
      const stay = tip.clone().sub(top);
      const st = mesh(THREE, poleGeo(THREE, 0.012, 0.012, stay.length(), 4, 0.5, rand), mats.rope, g, (tip.x + top.x) / 2, (tip.y + top.y) / 2, (tip.z + top.z) / 2);
      st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), stay.clone().normalize());
      const drop = 1.3;
      mesh(THREE, poleGeo(THREE, 0.012, 0.012, drop, 4, 0.5, rand), mats.rope, g, tip.x, tip.y - drop / 2, tip.z);
      const arc = [];
      for (let k = 0; k <= 10; k++) {
        const a = -1.1 + (k / 10) * 2.2;
        arc.push([Math.sin(a) * 1.25, -Math.cos(a) * 0.9 + 0.9, 0]);
      }
      const hang = new THREE.Group();
      hang.position.set(tip.x, tip.y - drop - 0.85, tip.z);
      hang.rotation.y = 0.5;
      g.add(hang);
      mesh(THREE, sweepGeo(THREE, arc, [0, 0, 1], 0.08, 0.09, 2), mats.fresh, hang);
      for (const [sx, sz] of [[1.4, 0], [-0.9, 1.1], [-0.9, -1.1]]) {
        const foot = new THREE.Vector3(sx, 0, sz);
        const line = foot.clone().sub(top);
        const guy = mesh(THREE, poleGeo(THREE, 0.01, 0.01, line.length(), 4, 0.5, rand), mats.rope, g, (foot.x + top.x) / 2, (foot.y + top.y) / 2, (foot.z + top.z) / 2);
        guy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), line.clone().normalize());
        mesh(THREE, poleGeo(THREE, 0.03, 0.02, 0.3, 5, 2, rand), mats.grey, g, sx, 0.1, sz);
      }
      contact(g, 0, 0, 0.8, 0.8);
    }
  };

  const steam = [];
  const scatterAt = [];
  function prop(kind, x, z, yaw, w, d, extra) {
    const g = at(x, z, yaw);
    builders[kind](g, w, d == null ? extra : d, extra);
    return g;
  }

  // ---- scatter: shavings, chips, pebbles, grass ------------------------------------------------------------
  function instanced(geo, mat, list, colorOf) {
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const c = new THREE.Color();
    list.forEach((it, i) => {
      e.set(it.rx || 0, it.ry || 0, it.rz || 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(it.x, it.y || 0, it.z), q, new THREE.Vector3(it.sx, it.sy, it.sz));
      im.setMatrixAt(i, m);
      if (colorOf) im.setColorAt(i, c.set(colorOf(it, i)));
    });
    im.receiveShadow = true;
    scene.add(im);
    return im;
  }

  function scatter(spots, blocked) {
    const chips = [];
    const curls = [];
    for (const s of spots) {
      for (let i = 0; i < s.n; i++) {
        const a = rand() * TAU;
        const r = Math.pow(rand(), 0.7) * s.r;
        const x = s.x + Math.cos(a) * r;
        const z = s.z + Math.sin(a) * r;
        if (rand() < 0.62) chips.push({ x, z, y: 0.008, ry: rand() * TAU, rx: (rand() - 0.5) * 0.3, sx: 0.04 + rand() * 0.09, sy: 0.012, sz: 0.025 + rand() * 0.04 });
        else curls.push({ x, z, y: 0.02, ry: rand() * TAU, rx: Math.PI / 2 + (rand() - 0.5) * 0.6, sx: 0.7 + rand() * 0.7, sy: 0.7 + rand() * 0.7, sz: 0.7 + rand() * 0.6 });
      }
    }
    const woodTones = ["#d6a96a", "#c4925a", "#e2bc80", "#b07c46", "#d8b47a"];
    const chipMat = std({ color: 0xffffff, roughness: 0.9, emissive: 0x2a1a0c, emissiveIntensity: 0.2 });
    instanced(new THREE.BoxGeometry(1, 1, 1), chipMat, chips, (_, i) => woodTones[i % woodTones.length]);
    instanced(new THREE.TorusGeometry(0.035, 0.008, 3, 8, Math.PI * 1.4), chipMat, curls, (_, i) => woodTones[(i + 2) % woodTones.length]);

    const pebbles = [];
    for (let i = 0; i < 160; i++) {
      const a = rand() * TAU;
      const r = 3 + Math.pow(rand(), 0.6) * 12;
      const x = Math.cos(a) * r;
      const z = 0.5 + Math.sin(a) * r * 0.85;
      if (blocked(x, z, 0.1)) continue;
      const s = 0.03 + rand() * 0.07;
      pebbles.push({ x, z, y: s * 0.25, ry: rand() * TAU, rx: rand(), sx: s * (1 + rand() * 0.5), sy: s * 0.6, sz: s });
    }
    instanced(lumpy(THREE, new THREE.IcosahedronGeometry(1, 1), 0.3, 77), mats.stone, pebbles, (_, i) => ["#d8cfc2", "#bfb3a2", "#e6dccb"][i % 3]);

    const blades = [];
    const bladeGeo = (() => {
      const pos = [];
      const col = [];
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU + k;
        const lean = 0.25 + (k % 3) * 0.12;
        const hgt = 0.7 + (k % 4) * 0.12;
        const bx = Math.cos(a) * 0.05;
        const bz = Math.sin(a) * 0.05;
        const tx = Math.cos(a) * lean;
        const tz = Math.sin(a) * lean;
        const px = -Math.sin(a) * 0.035;
        const pz = Math.cos(a) * 0.035;
        pos.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, tx, hgt, tz);
        col.push(0.22, 0.26, 0.1, 0.22, 0.26, 0.1, 0.78, 0.76, 0.42);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      return g;
    })();
    for (let i = 0; i < 520; i++) {
      const a = rand() * TAU;
      const r = 6.5 + Math.pow(rand(), 0.8) * 16;
      const x = Math.cos(a) * r * 1.05;
      const z = 0.6 + Math.sin(a) * r * 0.78;
      if (blocked(x, z, 0.15)) continue;
      const s = 0.22 + rand() * 0.28;
      blades.push({ x, z, ry: rand() * TAU, sx: s, sy: s * (0.8 + rand() * 0.6), sz: s });
    }
    for (const s of scatterAt) {
      for (let i = 0; i < 5; i++) {
        const a = rand() * TAU;
        const x = s.x + Math.cos(a) * s.r;
        const z = s.z + Math.sin(a) * s.r;
        if (blocked(x, z, 0.05)) continue;
        blades.push({ x, z, ry: rand() * TAU, sx: 0.2, sy: 0.22, sz: 0.2 });
      }
    }
    const grassMat = std({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, emissive: 0x141a08, emissiveIntensity: 0.3 });
    const tufts = instanced(bladeGeo, grassMat, blades, (_, i) => ["#c9c89a", "#a8b07a", "#d6c890", "#9aa070"][i % 4]);
    tufts.castShadow = false;
  }

  // ---- live pieces ---------------------------------------------------------------------------------------------
  const motes = { geo: null, seeds: [] };
  function addEmbers() {
    const sources = flames.filter((f) => f.group).map((f) => f.group);
    const per = 9;
    const count = sources.length * per + steam.length * 10;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.09, map: paintMote(THREE), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false;
    scene.add(pts);
    const r = seeded(313);
    for (const src of sources) {
      src.updateWorldMatrix(true, false);
      const p = new THREE.Vector3().setFromMatrixPosition(src.matrixWorld);
      for (let k = 0; k < per; k++) motes.seeds.push({ kind: 0, x: p.x, y: p.y + 0.2, z: p.z, off: r(), speed: 0.4 + r() * 0.5, dx: (r() - 0.5) * 0.3, dz: (r() - 0.5) * 0.3, wob: 2.5 + r() * 3.5 });
    }
    const steamGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(steam.length * 10 * 3);
    steamGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    const steamPts = new THREE.Points(steamGeo, new THREE.PointsMaterial({ size: 0.55, map: paintMote(THREE), color: 0x9a8a7a, transparent: true, opacity: 0.32, depthWrite: false }));
    steamPts.frustumCulled = false;
    scene.add(steamPts);
    const steamSeeds = [];
    for (const s of steam) for (let k = 0; k < 10; k++) steamSeeds.push({ x: s.x, y: s.y, z: s.z, off: k / 10, speed: 0.18 + r() * 0.1, dx: 0.25 + r() * 0.3, dz: (r() - 0.5) * 0.3 });
    motes.geo = geo;
    motes.steamGeo = steamGeo;
    motes.steamSeeds = steamSeeds;
  }

  function tick(t) {
    for (const f of flames) {
      const flick = 0.92 + Math.sin(t * 9.5 + f.phase) * 0.06 + Math.sin(t * 21.3 + f.phase * 1.7) * 0.035 + Math.sin(t * 3.7 + f.phase * 0.5) * 0.025;
      if (f.flameMat) {
        f.flameMat.uniforms.uTime.value = t;
        f.group.scale.set(0.95 + flick * 0.08, 0.88 + flick * 0.18, 0.95 + flick * 0.08);
      }
      if (f.halo) f.halo.scale.setScalar(0.9 + flick * 0.16);
      if (f.light) f.light.intensity = f.base * flick;
    }
    if (motes.geo) {
      const pos = motes.geo.attributes.position.array;
      const col = motes.geo.attributes.color.array;
      motes.seeds.forEach((s, i) => {
        const u = (s.off + t * s.speed) % 1;
        pos[i * 3] = s.x + s.dx * u + Math.sin(t * s.wob + i) * 0.05 * u;
        pos[i * 3 + 1] = s.y + u * 1.1;
        pos[i * 3 + 2] = s.z + s.dz * u;
        const fade = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u) * (1 - u);
        col[i * 3] = fade;
        col[i * 3 + 1] = (0.82 - 0.6 * u) * fade;
        col[i * 3 + 2] = (0.28 - 0.26 * u) * fade;
      });
      motes.geo.attributes.position.needsUpdate = true;
      motes.geo.attributes.color.needsUpdate = true;
      const sp = motes.steamGeo.attributes.position.array;
      motes.steamSeeds.forEach((s, i) => {
        const u = (s.off + t * s.speed) % 1;
        sp[i * 3] = s.x + s.dx * u * u * 2;
        sp[i * 3 + 1] = s.y + u * 2.2;
        sp[i * 3 + 2] = s.z + s.dz * u;
      });
      motes.steamGeo.attributes.position.needsUpdate = true;
    }
  }

  // ---- contact shadows that follow characters ----------------------------------------------------------------
  const blobs = new THREE.InstancedMesh(shadowGeo, mats.contact, 40);
  blobs.renderOrder = 1;
  blobs.frustumCulled = false;
  blobs.count = 0;
  scene.add(blobs);
  const bm = new THREE.Matrix4();
  const bq = new THREE.Quaternion();
  const bp = new THREE.Vector3();
  const bs = new THREE.Vector3();
  function feet(list) {
    let n = 0;
    for (const f of list) {
      if (n >= 40) break;
      bp.set(f.x, 0.016, f.z);
      bs.set(f.r * 2, 1, f.r * 2 * (f.k || 1));
      bm.compose(bp, bq, bs);
      blobs.setMatrixAt(n++, bm);
    }
    blobs.count = n;
    blobs.instanceMatrix.needsUpdate = true;
  }

  function finish(ark, blocked) {
    scatter([
      { x: -4.0, z: -2.8, r: 1.1, n: 140 }, { x: 7.2, z: -4.0, r: 0.9, n: 90 }, { x: -7.0, z: -0.7, r: 1.6, n: 120 },
      { x: 2.4, z: 1.1, r: 1.8, n: 120 }, { x: -1.6, z: 0.9, r: 1.2, n: 70 }, { x: 4.6, z: 3.9, r: 1.4, n: 70 }, { x: -7.2, z: -4.4, r: 0.9, n: 60 }
    ], blocked);
    addEmbers();
    mergeStatic(THREE, root);
    mergeStatic(THREE, ark);
    mergeStatic(THREE, far);
  }

  function buildFinishedArk(group) {
    const hull = new THREE.Group();
    group.add(hull);
    for (let i = 0; i < HULL.rows; i++) {
      const v0 = i / HULL.rows;
      const v1 = (i + 1) / HULL.rows;
      for (const side of [-1, 1]) mesh(THREE, stripGeo(THREE, -0.99, 0.99, v0, v1 + 0.01, side, HULL.rows, 0.02), mats.hull, hull);
    }
    for (let k = 0; k < 16; k++) {
      const s = -0.94 + (k / 15) * 1.88;
      const h = hullAt(s, 1);
      mesh(THREE, boxGeo(THREE, 0.28, 0.08, h.w * 2 + 0.08, 2, seeded(3)), mats.timber, hull, h.x, h.y - 0.02, 0);
    }
    const mid = hullAt(0, 1);
    mesh(THREE, boxGeo(THREE, 5.4, 0.1, mid.w * 1.7, 2, seeded(4)), mats.fresh, hull, HULL_C, mid.y + 0.06, 0);
    const roofY = mid.y + 1.15;
    mesh(THREE, boxGeo(THREE, 5.6, 0.12, mid.w * 1.85, 2, seeded(5)), mats.timber, hull, HULL_C, roofY, 0);
    mesh(THREE, boxGeo(THREE, 5.2, 0.7, 0.12, 2, seeded(6)), mats.grey, hull, HULL_C, roofY - 0.4, mid.w * 0.82);
    mesh(THREE, boxGeo(THREE, 5.2, 0.7, 0.12, 2, seeded(7)), mats.grey, hull, HULL_C, roofY - 0.4, -mid.w * 0.82);
    group.visible = false;
  }

  return { root, far, ground, land, sky, hills, mats, lights, buildArk, buildFinishedArk, prop, finish, tick, feet, hullAt, scatterAt };
}
