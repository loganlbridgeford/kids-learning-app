import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, FogExp2, Group, HemisphereLight, MathUtils, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PlaneGeometry, PointLight, Points, PointsMaterial, Scene, ShaderMaterial, SphereGeometry,
  SpotLight, TorusGeometry,
} from "./vendor/three.min.js";
import { paintCarvedRelief, paintContactShadow, paintHayTexture, paintNightWindow, paintPitStone } from "./paint.js";
import { optimizeDraws } from "./rig-utils.js";
import { createFloorTextures } from "./textures.js";

export const ROOM_DEPTH = 8.1;
const INNER = 2.62;
const BACK = -0.02;
// Sheer pit walls rising far out of frame so the den reads as a deep sunken pit, not a low-walled chamber.
const SIDE_H = 6.8;
const BACK_H = 7.4;
const WALL_T = 0.56;

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function beamTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const g = canvas.getContext("2d");
  const fade = g.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, "rgba(175, 214, 255, 0.20)");
  fade.addColorStop(0.5, "rgba(185, 220, 255, 0.08)");
  fade.addColorStop(0.85, "rgba(255, 224, 165, 0.07)");
  fade.addColorStop(1, "rgba(255, 215, 145, 0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 4, 128);
  return new CanvasTexture(canvas);
}

function moteTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const g = canvas.getContext("2d");
  const rad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  rad.addColorStop(0, "rgba(255, 248, 225, 1)");
  rad.addColorStop(0.45, "rgba(210, 232, 255, 0.5)");
  rad.addColorStop(1, "rgba(210, 232, 255, 0)");
  g.fillStyle = rad;
  g.fillRect(0, 0, 32, 32);
  return new CanvasTexture(canvas);
}

function glowHaloTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const g = canvas.getContext("2d");
  const rad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  rad.addColorStop(0, "rgba(255, 210, 120, 0.65)");
  rad.addColorStop(0.4, "rgba(255, 125, 32, 0.26)");
  rad.addColorStop(1, "rgba(255, 80, 12, 0)");
  g.fillStyle = rad;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

// Lightweight procedural GLSL fire shader: upward-scrolling turbulence, organic licking tips,
// white-yellow hot core -> bright orange body -> deep red tips. Cheap on mobile, zero eval.
const FLAME_VERT = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float t = uTime * 6.5 + uPhase;
    float sway = sin(t + uv.y * 4.5) * 0.022 * uv.y + sin(t * 1.9 + uv.y * 7.0) * 0.012 * uv.y * uv.y;
    pos.x += sway;
    pos.z += cos(t * 1.3 + uv.y * 5.0) * 0.014 * uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FLAME_FRAG = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    v += 0.58 * noise(p);
    v += 0.28 * noise(p * 2.13 + vec2(1.7, 9.2));
    v += 0.14 * noise(p * 4.21 + vec2(8.3, 2.8));
    return v;
  }

  void main() {
    float t = uTime + uPhase * 0.7;
    vec2 uv = vUv;
    // Slight horizontal flicker sway increasing toward the tip
    float xOff = (sin(uv.y * 6.0 - t * 9.5) * 0.08 + sin(uv.y * 11.0 - t * 14.0) * 0.04) * uv.y;
    float cx = (uv.x - 0.5) * 2.0 + xOff;

    // Teardrop flame width profile: rounded full base, tapering smoothly into flickering tongues
    float baseRound = smoothstep(0.0, 0.16, uv.y);
    float width = mix(0.86, 0.06, pow(uv.y, 0.78));
    float dist = abs(cx) / max(width, 0.001);

    // Upward-scrolling fire turbulence
    float n1 = fbm(vec2(uv.x * 3.4 + uPhase, uv.y * 3.2 - t * 3.4));
    float n2 = fbm(vec2(uv.x * 6.5 - uPhase, uv.y * 5.0 - t * 5.6));
    float turb = (n1 * 0.65 + n2 * 0.35);

    // Combined flame density & height erosion so tongues lick and detach organically at top
    float verticalFade = 1.0 - smoothstep(0.32, 0.98, uv.y + (0.5 - turb) * 0.42);
    float shape = (1.0 - smoothstep(0.28, 1.08, dist + (0.5 - turb) * 0.55)) * baseRound * verticalFade;
    float intensity = clamp(shape * 1.75, 0.0, 1.0);
    if (intensity < 0.02) discard;

    // Color ramp: deep red tips -> vibrant orange -> warm golden -> hot white-yellow core
    vec3 redTip = vec3(0.88, 0.16, 0.02);
    vec3 orange = vec3(1.0, 0.48, 0.06);
    vec3 gold = vec3(1.0, 0.84, 0.28);
    vec3 whiteCore = vec3(1.0, 0.99, 0.88);

    float coreMask = clamp((1.0 - dist * 1.35) * (1.0 - uv.y * 1.35) * 1.6 + turb * 0.25, 0.0, 1.0);
    vec3 col = mix(redTip, orange, smoothstep(0.05, 0.45, intensity));
    col = mix(col, gold, smoothstep(0.42, 0.80, intensity));
    col = mix(col, whiteCore, smoothstep(0.55, 0.95, coreMask * intensity));

    gl_FragColor = vec4(col * 1.18, intensity * 0.92);
  }
`;

function createFlameMaterial(phase) {
  return new ShaderMaterial({
    vertexShader: FLAME_VERT,
    fragmentShader: FLAME_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: phase },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
}

// Wrought-iron wall sconce brazier with glowing coal bed, 3-fin volumetric animated shader flame, and warm glow halo.
function buildSconce(ironMat, coalMat, haloMat, phase) {
  const g = new Group();
  const plate = new Mesh(new BoxGeometry(0.11, 0.28, 0.045), ironMat);
  g.add(plate);
  const arm = new Mesh(new CylinderGeometry(0.024, 0.030, 0.28, 7), ironMat);
  arm.rotation.x = Math.PI * 0.34;
  arm.position.set(0, -0.02, 0.13);
  g.add(arm);

  // Heavy wrought-iron brazier cup & bolted rim
  const bowl = new Mesh(new CylinderGeometry(0.155, 0.068, 0.135, 10), ironMat);
  bowl.position.set(0, 0.08, 0.23);
  g.add(bowl);
  const rim = new Mesh(new TorusGeometry(0.155, 0.020, 6, 12), ironMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.148, 0.23);
  g.add(rim);

  // Glowing bed of hot coals nestled inside the iron bowl
  const coals = new Mesh(new SphereGeometry(0.125, 10, 6), coalMat);
  coals.scale.set(1, 0.38, 1);
  coals.position.set(0, 0.142, 0.23);
  g.add(coals);

  // Volumetric 3-fin crossed animated flame (reads richly from overhead, side, and close-up angles)
  const flameMat = createFlameMaterial(phase);
  const flameGeo = new PlaneGeometry(0.28, 0.44, 2, 6);
  flameGeo.translate(0, 0.21, 0);
  const flameGroup = new Group();
  flameGroup.position.set(0, 0.145, 0.23);
  for (let i = 0; i < 3; i++) {
    const fin = new Mesh(flameGeo, flameMat);
    fin.rotation.y = (i * Math.PI) / 3;
    fin.userData.noMerge = true;
    flameGroup.add(fin);
  }
  g.add(flameGroup);

  // Soft additive warm glow halo around the flame core + base heart glow so crossed fins blend cleanly into coals
  const halo = new Mesh(new PlaneGeometry(0.56, 0.56), haloMat);
  halo.position.set(0, 0.28, 0.23);
  halo.userData.noMerge = true;
  g.add(halo);
  const baseGlow = new Mesh(new PlaneGeometry(0.28, 0.28), haloMat);
  baseGlow.rotation.x = -Math.PI / 2;
  baseGlow.position.set(0, 0.162, 0.23);
  baseGlow.userData.noMerge = true;
  g.add(baseGlow);

  return { group: g, flameMat, flameGroup, halo, coals };
}

// Deep-set locked lion-holding cell gate with rough-cut stone voussoirs and heavy wrought-iron portcullis bars.
// Unmistakably barred & non-escapable (shadow spirits still drift through the bars as spirits).
function buildBarredGate(x, z, stoneMat, trimMat, ironMat, darkMat) {
  const g = new Group();
  g.position.set(x, 0, z);

  // Deep recessed pitch-dark holding cell behind the iron grate
  const recess = new Mesh(new BoxGeometry(0.96, 1.22, 0.44), darkMat);
  recess.position.set(0, 0.61, -0.18);
  g.add(recess);
  const archVoid = new Mesh(new CylinderGeometry(0.48, 0.48, 0.44, 16, 1, false, 0, Math.PI), darkMat);
  archVoid.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  archVoid.position.set(0, 1.20, -0.18);
  g.add(archVoid);

  // Thick rough-cut stone door jambs set proud of the wall face
  for (const s of [-1, 1]) {
    const post = new Mesh(new BoxGeometry(0.22, 1.26, 0.26), stoneMat);
    post.position.set(s * 0.57, 0.63, 0.06);
    post.castShadow = true;
    post.receiveShadow = true;
    g.add(post);
    // Stone plinth block at floor base
    const base = new Mesh(new BoxGeometry(0.26, 0.20, 0.30), trimMat);
    base.position.set(s * 0.57, 0.10, 0.08);
    g.add(base);
  }

  // Carved stone arch rim & prominent keystone block at crown
  const archRim = new Mesh(new TorusGeometry(0.56, 0.115, 8, 18, Math.PI), trimMat);
  archRim.position.set(0, 1.20, 0.08);
  archRim.castShadow = true;
  archRim.receiveShadow = true;
  g.add(archRim);

  const keystone = new Mesh(new BoxGeometry(0.20, 0.26, 0.28), trimMat);
  keystone.position.set(0, 1.77, 0.10);
  keystone.castShadow = true;
  g.add(keystone);

  // Heavy iron portcullis grate recessed cleanly inside the stone arch (clearly locked!)
  const barZ = 0.035;
  const barXs = [-0.34, -0.17, 0, 0.17, 0.34];
  const archR = 0.48;
  for (const bx of barXs) {
    const topY = 1.20 + Math.sqrt(Math.max(0.01, archR * archR - bx * bx));
    const vbar = new Mesh(new CylinderGeometry(0.025, 0.025, topY, 8), ironMat);
    vbar.position.set(bx, topY * 0.5, barZ);
    vbar.castShadow = true;
    g.add(vbar);
  }

  // Heavy horizontal wrought-iron crossbars bolted across vertical bars
  const crossYs = [0.28, 0.78, 1.24];
  for (const cy of crossYs) {
    const span = cy > 1.20 ? 0.90 : 0.98;
    const hbar = new Mesh(new BoxGeometry(span, 0.058, 0.048), ironMat);
    hbar.position.set(0, cy, barZ + 0.012);
    hbar.castShadow = true;
    g.add(hbar);

    // Rivet collars at bar intersections
    for (const bx of barXs) {
      if (Math.abs(bx) > span * 0.48) continue;
      const collar = new Mesh(new BoxGeometry(0.068, 0.072, 0.064), ironMat);
      collar.position.set(bx, cy, barZ + 0.012);
      g.add(collar);
    }
  }

  // Heavy iron lock plate & hanging iron padlock ring on right jamb
  const lockPlate = new Mesh(new BoxGeometry(0.11, 0.18, 0.065), ironMat);
  lockPlate.position.set(0.41, 0.78, barZ + 0.03);
  g.add(lockPlate);
  const lockRing = new Mesh(new TorusGeometry(0.045, 0.012, 6, 12), ironMat);
  lockRing.position.set(0.41, 0.71, barZ + 0.065);
  g.add(lockRing);

  return g;
}

// Sculpted bumpy organic hay mound lobe (deformed hemisphere hugging the flagstones).
function makeHayMoundGeo(rx, ry, rz, seed) {
  const rand = seeded(seed);
  const geo = new SphereGeometry(1, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);
    const ang = Math.atan2(uz, ux);
    const lump = 1 + Math.sin(ang * 3 + seed) * 0.14 + Math.cos(ang * 5 - uy * 4) * 0.09 + (rand() - 0.5) * 0.07;
    const skirt = uy < 0.15 ? 1.08 : 1;
    pos.setXYZ(i, ux * rx * lump * skirt, Math.max(0, uy * ry * (0.9 + lump * 0.15)), uz * rz * lump * skirt);
  }
  geo.computeVertexNormals();
  return geo;
}

// Volumetric 3D hay pile with soft floor contact shadow, clumped bumpy hay lobes, protruding tufts & loose 3D straw strands.
function buildHayPile(x, z, scale, rotY, seed, hayMat, stalkMats, shadowMat) {
  const g = new Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const rand = seeded(seed);

  // Soft contact-shadow disc grounding the pile into the stone floor
  const shadow = new Mesh(new PlaneGeometry(1.18 * scale, 0.96 * scale), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.008;
  shadow.userData.noMerge = true;
  g.add(shadow);

  // Primary lumpy hay mound + 2 smaller overlapping secondary clumps for natural organic volume
  const mainMound = new Mesh(makeHayMoundGeo(0.42 * scale, 0.21 * scale, 0.34 * scale, seed), hayMat);
  mainMound.castShadow = true;
  mainMound.receiveShadow = true;
  g.add(mainMound);

  for (let k = 0; k < 2; k++) {
    const ang = (k === 0 ? 0.6 : -2.2) + (rand() - 0.5) * 0.7;
    const dist = (0.18 + rand() * 0.14) * scale;
    const subS = (0.58 + rand() * 0.24) * scale;
    const sub = new Mesh(makeHayMoundGeo(0.32 * subS, 0.15 * subS, 0.26 * subS, seed + k * 19 + 5), hayMat);
    sub.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
    sub.rotation.y = rand() * Math.PI * 2;
    sub.castShadow = true;
    sub.receiveShadow = true;
    g.add(sub);
  }

  // Real 3D protruding hay tufts & scattered loose straw stalks fanning out naturally onto surrounding flagstones
  const stalkGeo = new BoxGeometry(0.0085, 0.0055, 0.155);
  const tuftCount = Math.round(34 + scale * 18);
  for (let i = 0; i < tuftCount; i++) {
    const loose = i > tuftCount * 0.48;
    const ang = rand() * Math.PI * 2;
    const r = loose ? (0.31 + rand() * 0.30) * scale : (0.10 + rand() * 0.26) * scale;
    const sy = loose ? 0.008 + rand() * 0.009 : (0.04 + rand() * 0.14) * scale;
    const mat = stalkMats[i % stalkMats.length];
    const stalk = new Mesh(stalkGeo, mat);
    stalk.position.set(Math.cos(ang) * r, sy, Math.sin(ang) * r);
    stalk.rotation.set(
      loose ? (rand() - 0.5) * 0.09 : (rand() - 0.5) * 0.65,
      ang + (rand() - 0.5) * 1.4,
      (rand() - 0.5) * 0.22,
    );
    const lenScale = (0.55 + rand() * 0.72) * Math.max(0.75, scale);
    stalk.scale.set(0.75 + rand() * 0.45, 1, lenScale);
    stalk.castShadow = !loose;
    stalk.receiveShadow = true;
    g.add(stalk);
  }

  return g;
}

// Rough-cut weathered fallen stone block tucked into the pit corners (replaces cute decorative pots).
function buildPitBoulder(x, z, sx, sy, sz, rotY, stoneMat, shadowMat) {
  const g = new Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const sh = new Mesh(new PlaneGeometry(sx * 1.7, sz * 1.7), shadowMat);
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.007;
  sh.userData.noMerge = true;
  g.add(sh);

  const geo = new SphereGeometry(0.5, 9, 7);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const facet = 0.88 + Math.sin(px * 9 + pz * 7) * 0.12;
    pos.setXYZ(i, px * sx * facet, Math.max(0, (py + 0.42) * sy * facet), pz * sz * facet);
  }
  geo.computeVertexNormals();
  const rock = new Mesh(geo, stoneMat);
  rock.castShadow = true;
  rock.receiveShadow = true;
  g.add(rock);
  return g;
}

// Sunken Babylonian Lions' Den pit (Daniel 6): sheer rough-cut stone walls rising out of frame,
// heavily iron-barred lion holding gates, structural carved-in-stone Babylonian reliefs,
// animated shader torch flames with rising embers, and volumetric 3D hay piles.
export function createRoom(daniel) {
  const scene = new Scene();
  scene.background = new Color(0x0d0a0c);
  scene.fog = new FogExp2(0x110c0f, 0.024);

  // Flagstone pit floor (flat 2D straw decals removed; real 3D hay piles added below)
  const floorDepth = ROOM_DEPTH + 1.4;
  const { map, bump } = createFloorTextures(2 * INNER + 0.2, floorDepth);
  const floor = new Mesh(
    new PlaneGeometry(2 * INNER + 0.2, floorDepth),
    new MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 2.2, roughness: 0.91 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, BACK + floorDepth / 2);
  floor.receiveShadow = true;
  scene.add(floor);

  const outerGround = new Mesh(
    new PlaneGeometry(36, 36),
    new MeshStandardMaterial({ color: 0x120d0b, roughness: 1 }),
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.05;
  scene.add(outerGround);

  // Sheer rough-cut weathered pit masonry (map + bumpMap + pit-depth shading)
  const backStone = paintPitStone(2.4, 23);
  const sideStone = paintPitStone(3.8, 41);
  const backWallMat = new MeshStandardMaterial({
    map: backStone.map, bumpMap: backStone.bump, bumpScale: 2.6, roughness: 0.92,
    emissive: new Color(0x3a2617), emissiveMap: backStone.map, emissiveIntensity: 0.42,
  });
  const sideWallMat = new MeshStandardMaterial({
    map: sideStone.map, bumpMap: sideStone.bump, bumpScale: 2.6, roughness: 0.92,
    emissive: new Color(0x462e1c), emissiveMap: sideStone.map, emissiveIntensity: 0.50,
  });
  const trimStone = new MeshStandardMaterial({
    color: 0x8f6f4d, roughness: 0.88, emissive: 0x2a1b0f, emissiveIntensity: 0.36,
  });
  const boulderStone = new MeshStandardMaterial({
    color: 0x775c42, roughness: 0.92, emissive: 0x1d130b, emissiveIntensity: 0.28,
  });
  const ironMat = new MeshStandardMaterial({
    color: 0x453e3a, metalness: 0.72, roughness: 0.44, emissive: 0x1a1410, emissiveIntensity: 0.35,
  });
  const darkCell = new MeshBasicMaterial({ color: 0x060408 });

  // Sheer back pit wall rising completely out of the top of the phone frame
  const backWall = new Mesh(new BoxGeometry(2 * INNER + WALL_T * 2, BACK_H, WALL_T), backWallMat);
  backWall.position.set(0, BACK_H / 2, BACK - WALL_T / 2);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Two deeply recessed, heavily iron-barred locked lion-holding gates at SPAWN_DOORS (±1.55)
  scene.add(buildBarredGate(-1.55, BACK, trimStone, trimStone, ironMat, darkCell));
  scene.add(buildBarredGate(1.55, BACK, trimStone, trimStone, ironMat, darkCell));

  // Structural carved-in-stone Babylonian relief lintel courses cleanly ABOVE the arches (never behind arches or window)
  const backRelief = paintCarvedRelief(1.0, 51);
  const backReliefMat = new MeshStandardMaterial({
    map: backRelief.map, bumpMap: backRelief.bump, bumpScale: 3.0, roughness: 0.88,
    emissive: new Color(0x4a3420), emissiveMap: backRelief.map, emissiveIntensity: 0.55,
  });
  for (const bx of [-1.72, 1.72]) {
    const slab = new Mesh(new BoxGeometry(1.52, 0.42, 0.05), backReliefMat);
    slab.position.set(bx, 2.12, BACK + 0.015);
    slab.receiveShadow = true;
    scene.add(slab);
    const sill = new Mesh(new BoxGeometry(1.58, 0.055, 0.09), trimStone);
    sill.position.set(bx, 1.89, BACK + 0.03);
    scene.add(sill);
  }

  // Deep-set high barred moonlit shaft opening on the sheer back pit wall (open 4-piece stone surround so night sky shines cleanly through bars)
  const winGroup = new Group();
  winGroup.position.set(0, 2.38, BACK + 0.02);
  scene.add(winGroup);

  const winSky = new Mesh(new PlaneGeometry(1.52, 0.96), new MeshBasicMaterial({ map: paintNightWindow() }));
  winSky.position.z = 0.02;
  winSky.userData.noMerge = true;
  winGroup.add(winSky);
  // 4-piece rough-cut stone window surround (top lintel, bottom sill, left & right jambs)
  const wTop = new Mesh(new BoxGeometry(1.80, 0.16, 0.24), trimStone);
  wTop.position.set(0, 0.54, 0.08);
  const wBot = new Mesh(new BoxGeometry(1.84, 0.14, 0.28), trimStone);
  wBot.position.set(0, -0.53, 0.10);
  const wLeft = new Mesh(new BoxGeometry(0.16, 0.98, 0.24), trimStone);
  wLeft.position.set(-0.82, 0, 0.08);
  const wRight = new Mesh(new BoxGeometry(0.16, 0.98, 0.24), trimStone);
  wRight.position.set(0.82, 0, 0.08);
  winGroup.add(wTop, wBot, wLeft, wRight);

  // Heavy iron grate bars matching the holding cell gates
  for (let i = -3; i <= 3; i++) {
    const bar = new Mesh(new CylinderGeometry(0.022, 0.022, 0.98, 7), ironMat);
    bar.position.set(i * 0.21, 0, 0.095);
    winGroup.add(bar);
  }
  for (const by of [-0.24, 0.0, 0.24]) {
    const hbar = new Mesh(new BoxGeometry(1.52, 0.042, 0.042), ironMat);
    hbar.position.set(0, by, 0.10);
    winGroup.add(hbar);
  }

  // Sheer Left & Right rough-cut pit walls rising completely out of frame + carved-in-stone relief course + heavy stone buttresses
  const sideLen = ROOM_DEPTH + 1.4;
  const sideZ = BACK + sideLen / 2 - 0.1;
  const sideRelief = paintCarvedRelief(4.2, 67);
  const sideReliefMat = new MeshStandardMaterial({
    map: sideRelief.map, bumpMap: sideRelief.bump, bumpScale: 3.0, roughness: 0.88,
    emissive: new Color(0x563c24), emissiveMap: sideRelief.map, emissiveIntensity: 0.58,
  });

  for (const side of [-1, 1]) {
    const wx = side * (INNER + WALL_T / 2);
    const wall = new Mesh(new BoxGeometry(WALL_T, SIDE_H, sideLen), sideWallMat);
    wall.position.set(wx, SIDE_H / 2, sideZ);
    wall.receiveShadow = true;
    scene.add(wall);

    // Carved-in-stone weathered Babylonian relief band inset along the pit masonry (catches warm torchlight)
    const reliefBand = new Mesh(new BoxGeometry(0.045, 0.44, sideLen - 0.2), sideReliefMat);
    reliefBand.position.set(side * (INNER - 0.01), 1.92, sideZ);
    reliefBand.receiveShadow = true;
    scene.add(reliefBand);
    const ledge = new Mesh(new BoxGeometry(0.09, 0.06, sideLen - 0.2), trimStone);
    ledge.position.set(side * (INNER - 0.02), 1.68, sideZ);
    scene.add(ledge);

    // Heavy rough-cut structural stone buttresses climbing the sheer pit walls
    for (const pz of [0.15, 3.05, 5.95, 8.65]) {
      const pilaster = new Mesh(new BoxGeometry(0.28, SIDE_H, 0.34), trimStone);
      pilaster.position.set(side * (INNER + 0.04), SIDE_H / 2, pz);
      pilaster.castShadow = true;
      pilaster.receiveShadow = true;
      scene.add(pilaster);
    }
  }

  // Rough stone base rim along the near pit edge (below gameplay floor)
  const nearCurb = new Mesh(new BoxGeometry(2 * INNER + WALL_T * 2, 0.26, 0.34), trimStone);
  nearCurb.position.set(0, 0.11, BACK + ROOM_DEPTH + 0.98);
  nearCurb.receiveShadow = true;
  scene.add(nearCurb);

  // Volumetric 3D hay piles & scattered loose straw strands tucked naturally in corners and along pit wall bases
  const hayTex = paintHayTexture();
  const hayMat = new MeshStandardMaterial({
    map: hayTex.map, bumpMap: hayTex.bump, bumpScale: 2.4, roughness: 0.94,
    emissive: 0x261a08, emissiveIntensity: 0.22,
  });
  const stalkMats = [
    new MeshStandardMaterial({ color: 0xb98d3c, roughness: 0.90, emissive: 0x241706, emissiveIntensity: 0.16 }),
    new MeshStandardMaterial({ color: 0x9c722c, roughness: 0.92, emissive: 0x1d1205, emissiveIntensity: 0.16 }),
    new MeshStandardMaterial({ color: 0xcfa452, roughness: 0.88, emissive: 0x281b08, emissiveIntensity: 0.16 }),
  ];
  const contactShadowMat = new MeshBasicMaterial({
    map: paintContactShadow(), transparent: true, depthWrite: false,
  });

  const hayLayout = [
    // Far corners & back wall bases (clear of barred gates at ±1.55)
    { x: -2.24, z: 0.62, s: 1.05, r: 0.4, seed: 101 },
    { x: 2.24, z: 0.56, s: 0.92, r: -0.7, seed: 102 },
    { x: -0.48, z: 0.34, s: 0.68, r: 1.1, seed: 103 },
    { x: 0.64, z: 0.38, s: 0.60, r: -0.3, seed: 104 },
    // Along left & right pit wall bases (varied sizes, clear of central play lane)
    { x: -2.26, z: 2.45, s: 0.86, r: 0.85, seed: 105 },
    { x: -2.22, z: 5.55, s: 1.15, r: -0.45, seed: 106 },
    { x: 2.24, z: 4.10, s: 1.02, r: 2.1, seed: 107 },
    { x: 2.22, z: 6.75, s: 0.82, r: 0.25, seed: 108 },
  ];
  for (const h of hayLayout) {
    scene.add(buildHayPile(h.x, h.z, h.s, h.r, h.seed, hayMat, stalkMats, contactShadowMat));
  }

  // A few rough fallen pit stones tucked beside the far corner hay piles
  scene.add(buildPitBoulder(-2.38, 0.32, 0.42, 0.32, 0.38, 0.5, boulderStone, contactShadowMat));
  scene.add(buildPitBoulder(2.36, 0.36, 0.36, 0.28, 0.34, -0.8, boulderStone, contactShadowMat));

  // Wrought-iron wall sconce braziers with real animated shader flames, hot coal beds, warm lights, and rising embers
  const coalMat = new MeshStandardMaterial({
    color: 0x2e1206, emissive: new Color(0xff520e), emissiveIntensity: 1.5, roughness: 0.85,
  });
  const haloMat = new MeshBasicMaterial({
    map: glowHaloTexture(), transparent: true, opacity: 0.72, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  });

  const sconceEntries = [];
  const sconceSpots = [
    { x: -INNER, z: 1.75, yaw: Math.PI / 2, lit: true },
    { x: INNER, z: 1.75, yaw: -Math.PI / 2, lit: true },
    { x: -INNER, z: 4.55, yaw: Math.PI / 2, lit: true },
    { x: INNER, z: 4.55, yaw: -Math.PI / 2, lit: true },
    { x: -INNER, z: 7.25, yaw: Math.PI / 2, lit: false },
    { x: INNER, z: 7.25, yaw: -Math.PI / 2, lit: false },
  ];

  sconceSpots.forEach((spot, i) => {
    const phase = i * 2.17 + 0.4;
    const sc = buildSconce(ironMat, coalMat, haloMat, phase);
    sc.group.position.set(spot.x, 1.24, spot.z);
    sc.group.rotation.y = spot.yaw;
    scene.add(sc.group);

    let light = null;
    if (spot.lit) {
      light = new PointLight(0xff9636, 15.5, 7.8, 1.32);
      light.position.set(spot.x + Math.sin(spot.yaw) * 0.42, 1.56, spot.z);
      scene.add(light);
    }
    const flameWorldX = spot.x + Math.sin(spot.yaw) * 0.23;
    const flameWorldY = 1.24 + 0.30;
    const flameWorldZ = spot.z;
    sconceEntries.push({ ...sc, light, phase, fx: flameWorldX, fy: flameWorldY, fz: flameWorldZ });
  });

  // Shared lightweight rising ember particle pool across all 6 sconces (1 single draw call!)
  const EMBERS_PER_TORCH = 7;
  const EMBER_COUNT = sconceEntries.length * EMBERS_PER_TORCH;
  const emberPos = new Float32Array(EMBER_COUNT * 3);
  const emberCol = new Float32Array(EMBER_COUNT * 3);
  const emberSeeds = [];
  const eRand = seeded(313);
  for (let s = 0; s < sconceEntries.length; s++) {
    for (let k = 0; k < EMBERS_PER_TORCH; k++) {
      emberSeeds.push({
        sconce: s,
        offset: eRand(),
        speed: 0.42 + eRand() * 0.48,
        driftX: (eRand() - 0.5) * 0.14,
        driftZ: (eRand() - 0.5) * 0.14,
        wobble: 2.5 + eRand() * 3.5,
      });
    }
  }
  const emberGeo = new BufferGeometry();
  emberGeo.setAttribute("position", new BufferAttribute(emberPos, 3));
  emberGeo.setAttribute("color", new BufferAttribute(emberCol, 3));
  const embers = new Points(
    emberGeo,
    new PointsMaterial({
      size: 0.065, map: moteTexture(), vertexColors: true, transparent: true, opacity: 0.95,
      depthWrite: false, blending: AdditiveBlending,
    }),
  );
  embers.frustumCulled = false;
  scene.add(embers);

  // Room lighting preserved so the locked GLB characters keep their approved warm readability
  scene.add(new HemisphereLight(0x9cb4e8, 0x6f4a2a, 0.88));

  const keyFill = new DirectionalLight(0xffddb0, 0.68);
  keyFill.position.set(2.2, 6.5, 5.2);
  scene.add(keyFill);

  const beamAt = { x: daniel.x, z: daniel.y };
  const moonSpot = new SpotLight(0xffe6ba, 68, 16, 0.72, 0.75, 1.25);
  moonSpot.position.set(beamAt.x + 0.15, 5.8, beamAt.z - 1.1);
  moonSpot.target.position.set(beamAt.x, 0, beamAt.z + 0.8);
  moonSpot.castShadow = true;
  moonSpot.shadow.mapSize.set(1024, 1024);
  moonSpot.shadow.bias = -0.0005;
  moonSpot.shadow.normalBias = 0.025;
  moonSpot.shadow.radius = 4;
  scene.add(moonSpot, moonSpot.target);

  // Cool moonlight shaft streaming down from the high barred opening onto praying Daniel
  const beam = new Mesh(
    new CylinderGeometry(0.40, 1.12, 3.05, 24, 1, true),
    new MeshBasicMaterial({
      map: beamTexture(), transparent: true, opacity: 0.58, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    }),
  );
  beam.position.set(beamAt.x, 1.38, (BACK + beamAt.z) * 0.58);
  beam.rotation.x = 0.56;
  scene.add(beam);

  // Floating dust motes inside the moonlight shaft
  const MOTE_COUNT = 26;
  const motePos = new Float32Array(MOTE_COUNT * 3);
  const moteSeeds = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    const a = (i / MOTE_COUNT) * Math.PI * 2 + i * 1.3;
    const r = 0.15 + ((i * 37) % 100) / 100 * 0.75;
    const y = 0.25 + ((i * 53) % 100) / 100 * 2.4;
    moteSeeds.push({ a, r, y, speed: 0.12 + (i % 5) * 0.03 });
    motePos[i * 3] = beamAt.x + Math.cos(a) * r;
    motePos[i * 3 + 1] = y;
    motePos[i * 3 + 2] = beamAt.z + Math.sin(a) * r * 0.85 - (y * 0.35);
  }
  const moteGeo = new BufferGeometry();
  moteGeo.setAttribute("position", new BufferAttribute(motePos, 3));
  const motes = new Points(
    moteGeo,
    new PointsMaterial({ size: 0.09, map: moteTexture(), transparent: true, opacity: 0.65, depthWrite: false, blending: AdditiveBlending }),
  );
  scene.add(motes);

  // Merge all static room & hay geometry by material for minimal draw calls
  optimizeDraws(scene);

  return {
    scene,
    update(now) {
      const t = now * 0.001;
      for (let i = 0; i < sconceEntries.length; i++) {
        const entry = sconceEntries[i];
        entry.flameMat.uniforms.uTime.value = t;
        const flicker = 0.92
          + Math.sin(t * 9.5 + entry.phase) * 0.06
          + Math.sin(t * 21.3 + entry.phase * 1.7) * 0.035
          + Math.sin(t * 3.7 + entry.phase * 0.5) * 0.025;
        entry.flameGroup.scale.set(0.95 + flicker * 0.08, 0.88 + flicker * 0.18, 0.95 + flicker * 0.08);
        entry.halo.scale.setScalar(0.90 + flicker * 0.16);
        if (entry.light) entry.light.intensity = 15.2 * flicker;
      }

      // Animate rising warm ember sparks above every brazier
      for (let i = 0; i < EMBER_COUNT; i++) {
        const s = emberSeeds[i];
        const sc = sconceEntries[s.sconce];
        const u = (s.offset + t * s.speed) % 1;
        const rise = u * 0.72;
        const wob = Math.sin(t * s.wobble + i * 1.9) * 0.045 * u;
        emberPos[i * 3] = sc.fx + s.driftX * u + wob;
        emberPos[i * 3 + 1] = sc.fy + rise;
        emberPos[i * 3 + 2] = sc.fz + s.driftZ * u + Math.cos(t * s.wobble + i) * 0.035 * u;

        const fade = Math.sin(Math.min(1, u * 4) * (Math.PI / 2)) * (1 - u) * (1 - u);
        emberCol[i * 3] = 1.0 * fade;
        emberCol[i * 3 + 1] = MathUtils.lerp(0.82, 0.22, u) * fade;
        emberCol[i * 3 + 2] = MathUtils.lerp(0.28, 0.02, u) * fade;
      }
      emberGeo.attributes.position.needsUpdate = true;
      emberGeo.attributes.color.needsUpdate = true;

      for (let i = 0; i < MOTE_COUNT; i++) {
        const s = moteSeeds[i];
        const y = ((s.y + t * s.speed) % 2.45) + 0.2;
        const drift = Math.sin(t * 0.9 + s.a) * 0.08;
        motePos[i * 3] = beamAt.x + Math.cos(s.a) * s.r + drift;
        motePos[i * 3 + 1] = y;
        motePos[i * 3 + 2] = beamAt.z + Math.sin(s.a) * s.r * 0.8 - (y * 0.32);
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
  };
}
