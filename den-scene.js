import * as THREE from "three";
import { LEVEL_DEFAULTS as LEVEL } from "./level-defaults.js";
import { createSwordSwing } from "./knight-strike.js";
import { mountKnightRig } from "./knight-rig.js";
import { attachShadowMelee } from "./shadow-melee.js";

const PIT = 22;
const DANIEL_KEEP = 1.35;
const KNIGHT_R = 0.38;
const SPEED = 3.08;
const TOUCH = 1.05;
const REACH = LEVEL.swordRange;
const LION_REACH = 1.75;
const SHIELD_REACH = 2.6;
const SHIELD_ARC = 1.25;
const BELT_ANGLE = 0.78;

function metal(color, roughness, metalness, emissive, emissiveIntensity) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: emissive ?? 0x000000,
    emissiveIntensity: emissiveIntensity ?? 1,
  });
}

function part(geo, material) {
  return new THREE.Mesh(geo, material);
}

function angDiff(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0 || 1)));
  return t * t * (3 - 2 * t);
}

function readDuration() {
  const raw = new URLSearchParams(location.search).get("t");
  if (raw == null || raw === "") return 75;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 75;
  return Math.min(n, 600);
}

function endpointSlot(slot, count) {
  const order = [];
  let lo = 0;
  let hi = count - 1;
  while (lo <= hi) {
    order.push(lo);
    if (hi !== lo) order.push(hi);
    lo += 1;
    hi -= 1;
  }
  return order[Math.min(slot, order.length - 1)];
}

function makeDaniel() {
  const g = new THREE.Group();
  const robe = metal(0xd7c4a2, 0.9, 0.02, 0x3a2a18, 0.15);
  const skin = metal(0xc48a62, 0.75, 0.02);
  const hair = metal(0xf4f1ea, 0.68, 0);
  const body = part(new THREE.CapsuleGeometry(0.34, 0.72, 5, 10), robe);
  body.position.y = 0.8;
  const sash = part(new THREE.BoxGeometry(0.52, 0.08, 0.38), metal(0x6a2a22, 0.8, 0.05));
  sash.position.y = 0.72;
  const head = part(new THREE.SphereGeometry(0.2, 14, 12), skin);
  head.position.y = 1.5;
  const beard = part(new THREE.SphereGeometry(0.15, 10, 8), hair);
  beard.position.set(0, 1.32, 0.08);
  beard.scale.set(1.05, 0.9, 0.7);
  const hairCap = part(new THREE.SphereGeometry(0.18, 10, 8), hair);
  hairCap.position.y = 1.6;
  hairCap.scale.set(1.05, 0.5, 1);
  function eye(x) {
    const e = part(new THREE.SphereGeometry(0.028, 8, 6), metal(0x1a2430, 0.3, 0));
    e.position.set(x, 1.52, 0.16);
    return e;
  }
  const handL = part(new THREE.SphereGeometry(0.07, 8, 6), skin);
  const handR = handL.clone();
  handL.position.set(-0.08, 1.08, 0.24);
  handR.position.set(0.08, 1.08, 0.24);
  g.add(body, sash, head, beard, hairCap, eye(-0.07), eye(0.07), handL, handR);
  g.userData.chest = body;
  return g;
}

function makeLion() {
  const root = new THREE.Group();
  const fur = metal(0xc9843a, 0.7, 0.04, 0x4a2a10, 0.18);
  const maneMat = metal(0x6e3a14, 0.86, 0.02, 0x2a1408, 0.12);
  const dark = metal(0x24160f, 0.8, 0);
  const body = part(new THREE.CapsuleGeometry(0.34, 0.9, 6, 10), fur);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.78, 0);
  const chest = part(new THREE.SphereGeometry(0.38, 12, 10), fur);
  chest.position.set(0, 0.84, 0.48);
  const mane = part(new THREE.SphereGeometry(0.4, 12, 10), maneMat);
  mane.scale.set(1.15, 1.05, 0.72);
  mane.position.set(0, 1.0, 0.55);
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.98, 1.22);
  const head = part(new THREE.SphereGeometry(0.26, 12, 10), fur);
  head.scale.set(1, 0.92, 1.12);
  const snout = part(new THREE.SphereGeometry(0.13, 8, 6), fur);
  snout.position.set(0, -0.06, 0.22);
  const nose = part(new THREE.SphereGeometry(0.05, 6, 5), dark);
  nose.position.set(0, -0.02, 0.32);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.1, 0.12);
  const jawMesh = part(new THREE.BoxGeometry(0.12, 0.06, 0.18), fur);
  jawMesh.position.set(0, -0.02, 0.08);
  jaw.add(jawMesh);
  function ear(x) {
    const e = part(new THREE.ConeGeometry(0.07, 0.14, 6), fur);
    e.position.set(x, 0.22, -0.02);
    return e;
  }
  function eye(x) {
    const e = part(new THREE.SphereGeometry(0.055, 8, 6), metal(0xf0c14a, 0.25, 0.05, 0xf0c14a, 0.8));
    e.position.set(x, 0.04, 0.2);
    const pupil = part(new THREE.SphereGeometry(0.02, 6, 5), dark);
    pupil.position.set(x, 0.04, 0.24);
    return [e, pupil];
  }
  headPivot.add(head, snout, nose, jaw, ear(-0.16), ear(0.16), ...eye(-0.09), ...eye(0.09));
  function limb(x, z) {
    const hip = new THREE.Group();
    hip.position.set(x, 0.7, z);
    const thigh = part(new THREE.CapsuleGeometry(0.09, 0.16, 3, 6), fur);
    thigh.position.y = -0.14;
    const knee = new THREE.Group();
    knee.position.y = -0.28;
    const shin = part(new THREE.CapsuleGeometry(0.07, 0.14, 3, 6), fur);
    shin.position.y = -0.12;
    const paw = part(new THREE.BoxGeometry(0.16, 0.08, 0.22), dark);
    paw.position.set(0, -0.26, 0.04);
    knee.add(shin, paw);
    hip.add(thigh, knee);
    hip.userData.knee = knee;
    return hip;
  }
  const legFL = limb(-0.22, 0.42);
  const legFR = limb(0.22, 0.42);
  const legBL = limb(-0.2, -0.42);
  const legBR = limb(0.2, -0.42);
  const tail = new THREE.Group();
  tail.position.set(0, 0.86, -0.62);
  const tailMesh = part(new THREE.CapsuleGeometry(0.045, 0.55, 3, 6), fur);
  tailMesh.position.y = 0.28;
  const tuft = part(new THREE.SphereGeometry(0.09, 6, 5), maneMat);
  tuft.position.y = 0.58;
  tail.add(tailMesh, tuft);
  root.add(body, chest, mane, headPivot, legFL, legFR, legBL, legBR, tail);
  root.userData.rig = { head: headPivot, jaw, paw: legFR, tail, legs: [legFL, legFR, legBL, legBR], chest };
  return root;
}


function buildRoom(scene) {
  const loader = new THREE.TextureLoader();
  const flagstone = loader.load("assets/concept/parts/flagstone.jpg");
  flagstone.colorSpace = THREE.SRGBColorSpace;
  flagstone.wrapS = THREE.RepeatWrapping;
  flagstone.wrapT = THREE.RepeatWrapping;
  flagstone.repeat.set(8, 8);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(PIT, 64),
    new THREE.MeshStandardMaterial({ map: flagstone, color: 0x7a6a58, roughness: 0.94, metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.02;
  scene.add(floor);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(PIT - 0.08, 0.22, 10, 64),
    metal(0x6e6256, 0.84, 0.08)
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.16;
  scene.add(rim);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(PIT + 0.15, PIT + 1.15, 3.2, 48, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x241c18, roughness: 0.96, metalness: 0, side: THREE.DoubleSide })
  );
  wall.position.y = 1.7;
  scene.add(wall);

  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(PIT + 1.15, 0.28, 8, 48),
    metal(0x4a4036, 0.9, 0.04)
  );
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 3.45;
  scene.add(lip);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(48, 40),
    new THREE.MeshStandardMaterial({ color: 0x161310, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  scene.add(ground);
}

function keepKnightOut(x, z) {
  const box = LEVEL.bounds;
  let nx = Math.max(box.minX, Math.min(box.maxX, x));
  let nz = Math.max(box.minZ, Math.min(box.maxZ, z));
  const center = Math.hypot(nx, nz);
  const inner = DANIEL_KEEP + KNIGHT_R;
  if (center < inner) {
    const scale = inner / (center || 1);
    nx *= scale;
    nz *= scale;
  }
  return { x: nx, z: nz };
}

/**
 * @param {HTMLCanvasElement} canvas
 */
export function createDen(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07060c);
  scene.fog = new THREE.Fog(0x100e14, 18, 40);
  const camera = new THREE.PerspectiveCamera(68, 1, 0.1, LEVEL.cameraFar);
  camera.layers.enable(1);

  const hemi = new THREE.HemisphereLight(0x5a5070, 0x2a2018, 0.55);
  const key = new THREE.DirectionalLight(0xb0a0c0, 0.7);
  key.position.set(-4, 12, 3);
  scene.add(new THREE.AmbientLight(0x1a1420, 0.18));
  const fill = new THREE.PointLight(0xe39b4a, 9, 16, 2);
  fill.position.set(0, 2.6, 0.2);
  scene.add(hemi, key, fill);
  buildRoom(scene);

  const knight = new THREE.Group();
  scene.add(knight);
  const knightRig = mountKnightRig(THREE, knight);
  const sword = knightRig.swordGrp;
  const swordSwing = createSwordSwing(sword);

  const daniel = makeDaniel();
  scene.add(daniel);

  const lionShadow = new THREE.MeshBasicMaterial({
    color: 0x050308,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const lions = [0.15, 1.7, 2.9].map((angle, index) => {
    const mesh = makeLion();
    const home = { x: Math.cos(angle) * 3.35, z: Math.sin(angle) * 3.35 };
    mesh.position.set(home.x, 0.05, home.z);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), lionShadow);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(home.x, 0.03, home.z);
    scene.add(mesh, shadow);
    return {
      mesh,
      shadow,
      home,
      ox: 0,
      oz: 0,
      mode: "calm",
      swipe: 0,
      cool: index * 0.2,
      hit: false,
      phase: index * 1.3,
    };
  });

  const archerMat = new THREE.MeshStandardMaterial({ color: 0x140c18, emissive: 0x120818, roughness: 1, emissiveIntensity: 1 });
  const archer = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), archerMat);
  archer.scale.set(1.05, 1.9, 1.05);
  const archerEye = new THREE.MeshBasicMaterial({ color: 0xe2b15a });
  const archerEyeGeo = new THREE.SphereGeometry(0.07, 6, 5);
  const archerEyeL = new THREE.Mesh(archerEyeGeo, archerEye);
  const archerEyeR = new THREE.Mesh(archerEyeGeo, archerEye);
  archerEyeL.position.set(-0.16, 0.16, 0.42);
  archerEyeR.position.set(0.16, 0.16, 0.42);
  archer.add(archerEyeL, archerEyeR);
  scene.add(archer);
  const attackOrigin = new THREE.Vector3();
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 4, 8, Math.PI), new THREE.MeshBasicMaterial({ color: 0x2a2030 }));
  bow.rotation.z = Math.PI / 2;
  scene.add(bow);
  const aimPositions = new Float32Array(6);
  const aimGeo = new THREE.BufferGeometry();
  aimGeo.setAttribute("position", new THREE.BufferAttribute(aimPositions, 3));
  const aimLine = new THREE.Line(aimGeo, new THREE.LineBasicMaterial({ color: 0xff2233 }));
  aimLine.visible = false;
  aimLine.frustumCulled = false;
  scene.add(aimLine);
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xf0d7a4 });
  const arrowUp = new THREE.Vector3(0, 1, 0);
  const arrows = [];
  let archerUp = true;
  let windup = null;
  let shotIn = 0.45;
  let arrowsFired = 0;

  const fx = document.createElement("canvas");
  fx.id = "den-fx";
  fx.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;";
  canvas.insertAdjacentElement("afterend", fx);
  const pen = fx.getContext("2d");
  const proj = new THREE.Vector3();

  const wispGeo = new THREE.IcosahedronGeometry(0.42, 0);
  const coreGeo = new THREE.IcosahedronGeometry(0.22, 0);
  const eyeGeo = new THREE.SphereGeometry(0.05, 6, 5);
  const wisps = [];
  const swings = [];

  const duration = readDuration();
  const breathDur = duration <= 12 ? 0.55 : 2;
  const waveLen = Math.max(4, (duration - breathDur * 2) / 3);

  let yaw = 0;
  let camYaw = 0;
  let camX = 0;
  let camZ = -LEVEL.cameraBack;
  let velX = 0;
  let velZ = 0;
  let walk = 0;
  let slash = 0;
  let blocking = false;
  let vitals = 100;
  let clock = 0;
  let lastDt = 1 / 60;
  let allowHarm = false;
  let shadowWounds = 0;
  let guardCount = 0;
  let wave = 1;
  let waveElapsed = 0;
  let spawned = 0;
  let breathLeft = 0;
  /** @type {"fight" | "win" | "lose"} */
  let phase = "fight";

  const melee = attachShadowMelee(THREE, scene, LEVEL, {
    origin: () => ({ x: 0, z: 0 }),
    knight: () => ({ x: knight.position.x, z: knight.position.z, yaw }),
    blocks: (pos) => {
      const blocked = blocking && inFront(pos, SHIELD_REACH, SHIELD_ARC);
      if (blocked) guardCount += 1;
      return blocked;
    },
    onLanded: () => {
      if (allowHarm) shadowWounds += 1;
    },
  });

  function inFront(pos, reach, arc) {
    const dx = pos.x - knight.position.x;
    const dz = pos.z - knight.position.z;
    if (Math.hypot(dx, dz) > reach) return false;
    return Math.abs(angDiff(Math.atan2(dx, dz), yaw)) <= arc;
  }

  function waveDirection(w) {
    const start = LEVEL.waveStartDeg * Math.PI / 180;
    return start + (w - 1) * LEVEL.waveRotateDeg * Math.PI / 180;
  }

  function spawnAngle(slot, count) {
    const center = waveDirection(wave);
    const arc = LEVEL.waveArcDeg * Math.PI / 180;
    if (count <= 1) return center;
    const placed = endpointSlot(slot, count);
    return center - arc / 2 + placed * (arc / (count - 1));
  }

  function ringRadius() {
    const box = LEVEL.bounds;
    const clear = Math.min(-box.minX, box.maxX, -box.minZ, box.maxZ) - 1.4;
    if (duration <= 12) return Math.min(8.8, clear);
    return clear;
  }

  function waveBudget() {
    const base = [2, 3, 4][wave - 1] || 4;
    return duration <= 12 ? base : base + 3;
  }

  function clearWisps() {
    for (const wisp of wisps) scene.remove(wisp.mesh);
    wisps.length = 0;
  }

  function spawnWisp() {
    if (wisps.filter((wisp) => wisp.alive).length >= (duration <= 12 ? 4 : 5)) return;
    const count = waveBudget();
    const angle = spawnAngle(spawned, count);
    const radius = ringRadius();
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    const pos = new THREE.Vector3(x, 0.75, z);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x140e16,
      emissive: 0x050308,
      roughness: 1,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(wispGeo, mat);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x5c3478,
      emissive: 0x2a1248,
      roughness: 0.6,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    mesh.add(new THREE.Mesh(coreGeo, coreMat));
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x4a2c12, transparent: true, opacity: 0.35, depthWrite: false });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.12, 0.08, 0.32);
    rightEye.position.set(0.12, 0.08, 0.32);
    mesh.scale.setScalar(1.3);
    mesh.add(leftEye, rightEye);
    mesh.position.copy(pos);
    scene.add(mesh);
    wisps.push({ alive: true, pos, mesh, mat, coreMat, eyeMat });
    spawned += 1;
  }

  function litAmount(pos) {
    const dx = pos.x - knight.position.x;
    const dz = pos.z - knight.position.z;
    const ahead = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    if (ahead <= 0.05) return 0;
    const aim = Math.abs(angDiff(Math.atan2(dx, dz), yaw));
    const beam = smoothstep(BELT_ANGLE + 0.22, BELT_ANGLE * 0.28, aim);
    const fall = smoothstep(9.5, 2.2, Math.hypot(dx, dz));
    return beam * fall;
  }

  function cutWisps() {
    for (const wisp of wisps) {
      if (!wisp.alive) continue;
      if (!inFront(wisp.pos, REACH, 1.05)) continue;
      wisp.alive = false;
    }
  }

  function moveWisps(dt, harm) {
    const speed = duration <= 12 ? 1.25 : 1.35 + wave * 0.12;
    let danielHits = 0;
    for (const wisp of wisps) {
      if (!wisp.alive) continue;
      const tx = -wisp.pos.x;
      const tz = -wisp.pos.z;
      const dist = Math.hypot(tx, tz) || 1;
      if (blocking && inFront(wisp.pos, SHIELD_REACH, SHIELD_ARC)) {
        const ax = wisp.pos.x - knight.position.x;
        const az = wisp.pos.z - knight.position.z;
        const ad = Math.hypot(ax, az) || 1;
        wisp.pos.x += (ax / ad) * 3.2 * dt;
        wisp.pos.z += (az / ad) * 3.2 * dt;
      } else {
        wisp.pos.x += (tx / dist) * speed * dt;
        wisp.pos.z += (tz / dist) * speed * dt;
        if (dist < 1.05 && harm) {
          wisp.alive = false;
          danielHits += 1;
        }
      }
      wisp.mesh.position.copy(wisp.pos);
      const lit = litAmount(wisp.pos);
      wisp.mat.opacity = 0.14 + 0.86 * lit;
      wisp.mat.color.setRGB(0.07 + 0.42 * lit, 0.04 + 0.1 * lit, 0.08 + 0.36 * lit);
      wisp.mat.emissive.setRGB(0.015 + 0.42 * lit, 0.008 + 0.08 * lit, 0.02 + 0.48 * lit);
      wisp.coreMat.opacity = lit;
      wisp.coreMat.emissive.setRGB(0.35 * lit, 0.1 * lit, 0.5 * lit);
      const glow = 0.18 + 0.82 * lit;
      wisp.eyeMat.color.setRGB(glow, 0.45 * glow, 0.12 * glow);
      wisp.eyeMat.opacity = 0.28 + 0.72 * lit;
    }
    for (let i = wisps.length - 1; i >= 0; i -= 1) {
      if (wisps[i].alive) continue;
      scene.remove(wisps[i].mesh);
      wisps.splice(i, 1);
    }
    return danielHits;
  }

  function tickWaves(dt, harm) {
    if (!harm) return;
    if (breathLeft > 0) {
      breathLeft -= dt;
      return;
    }
    waveElapsed += dt;
    const budget = waveBudget();
    const interval = waveLen / (budget + 0.15);
    if (spawned < budget && waveElapsed >= spawned * interval) spawnWisp();
    if (waveElapsed < waveLen) return;
    wave = wave >= 3 ? 1 : wave + 1;
    melee.spawn(wave);
    placeArcher(wave);
    breathLeft = breathDur;
    waveElapsed = 0;
    spawned = 0;
  }

  function placeArcher(w) {
    const angle = -0.5 - (w - 1) * 0.45;
    const dist = 7.6;
    const x = Math.sin(angle) * dist;
    const z = Math.cos(angle) * dist;
    archer.position.set(x, 1.15, z);
    attackOrigin.set(x - Math.sin(angle) * 0.55, 1.2, z - Math.cos(angle) * 0.55);
    bow.position.set(attackOrigin.x, 1.2, attackOrigin.z);
    archer.lookAt(0, archer.position.y, 0);
    bow.lookAt(0, 1.2, 0);
    archerUp = true;
    windup = null;
    aimLine.visible = false;
    archerMat.emissive.setHex(0x120818);
    archerMat.emissiveIntensity = 1;
  }

  function clearWindup() {
    windup = null;
    aimLine.visible = false;
    archerMat.emissive.setHex(0x120818);
    archerMat.emissiveIntensity = 1;
  }

  function startWindup() {
    if (!archerUp || windup || phase !== "fight") return;
    const aim = { x: 0, z: 0, y: 0.9, r: 0.9 };
    windup = { left: LEVEL.archerWindupSec, aim };
    aimLine.visible = true;
    archerMat.emissive.setHex(0xff3344);
    archerMat.emissiveIntensity = 1.4;
  }

  function releaseArrow() {
    const shot = windup;
    windup = null;
    aimLine.visible = false;
    archerMat.emissive.setHex(0x120818);
    archerMat.emissiveIntensity = 1;
    if (!shot || !archerUp || phase !== "fight") return;
    const origin = attackOrigin.clone();
    const aim = new THREE.Vector3(shot.aim.x, shot.aim.y, shot.aim.z).sub(origin);
    if (aim.length() < 0.2) return;
    const vel = aim.normalize().multiplyScalar(duration <= 12 ? 2.1 : 2.6);
    const mesh = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), arrowMat);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 7), arrowMat);
    head.position.y = 0.58;
    const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.03), arrowMat);
    fletch.position.y = -0.38;
    mesh.add(shaft, head, fletch);
    mesh.position.copy(origin);
    mesh.quaternion.setFromUnitVectors(arrowUp, vel.clone().normalize());
    scene.add(mesh);
    arrows.push({ pos: origin.clone(), vel, mesh });
    arrowsFired += 1;
    shotIn = duration <= 12 ? 4.8 : 6.5;
  }

  function tickWindup(dt) {
    if (!windup) return;
    windup.left -= dt;
    aimPositions[0] = archer.position.x;
    aimPositions[1] = 1.25;
    aimPositions[2] = archer.position.z;
    aimPositions[3] = windup.aim.x;
    aimPositions[4] = windup.aim.y;
    aimPositions[5] = windup.aim.z;
    aimGeo.attributes.position.needsUpdate = true;
    if (windup.left > 0) return;
    releaseArrow();
  }

  function moveArrows(dt, harm) {
    let arrowHits = 0;
    for (let i = arrows.length - 1; i >= 0; i -= 1) {
      const arrow = arrows[i];
      arrow.pos.addScaledVector(arrow.vel, dt);
      arrow.mesh.position.copy(arrow.pos);
      arrow.mesh.quaternion.setFromUnitVectors(arrowUp, arrow.vel.clone().normalize());
      const blocked = blocking && inFront(arrow.pos, SHIELD_REACH, SHIELD_ARC);
      const hit = Math.hypot(arrow.pos.x, arrow.pos.z) < 0.9;
      const far = arrow.pos.length() > LEVEL.arenaRadius + 4;
      if (!blocked && !hit && !far) continue;
      if (blocked) guardCount += 1;
      else if (hit && harm) arrowHits += 1;
      scene.remove(arrow.mesh);
      arrows.splice(i, 1);
    }
    return arrowHits;
  }

  function tickArcher(dt, harm) {
    if (!harm) return 0;
    if (windup) tickWindup(dt);
    else if (archerUp) {
      shotIn -= dt;
      if (shotIn <= 0) startWindup();
    }
    return moveArrows(dt, harm);
  }

  function resize(width, height) {
    if (width < 2 || height < 2) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fx.width = Math.round(width * dpr);
    fx.height = Math.round(height * dpr);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function reset() {
    yaw = 0;
    camYaw = 0;
    velX = 0;
    velZ = 0;
    walk = 0;
    slash = 0;
    blocking = false;
    phase = "fight";
    wave = 1;
    waveElapsed = 0;
    spawned = 0;
    breathLeft = 0;
    swings.length = 0;
    knight.position.set(0, 0, -3.3);
    knight.rotation.set(0, 0, 0);
    sword.rotation.z = 0.2;
    sword.rotation.x = 0;
    camX = knight.position.x - Math.sin(yaw) * LEVEL.cameraBack;
    camZ = knight.position.z - Math.cos(yaw) * LEVEL.cameraBack;
    placeCamera(1);
    for (const arrow of arrows) scene.remove(arrow.mesh);
    arrows.length = 0;
    shotIn = 0.45;
    arrowsFired = 0;
    placeArcher(1);
    for (const lion of lions) {
      lion.ox = 0;
      lion.oz = 0;
      lion.mode = "calm";
      lion.swipe = 0;
      lion.cool = 0;
      lion.hit = false;
      lion.mesh.userData.pushed = false;
      lion.mesh.position.set(lion.home.x, 0.05, lion.home.z);
      lion.shadow.position.set(lion.home.x, 0.03, lion.home.z);
      lion.mesh.rotation.set(0, 0, 0);
    }
    clearWisps();
    melee.clear();
    melee.spawn(1);
  }

  function poseLion(lion, lunge) {
    const rig = lion.mesh.userData.rig;
    const step = Math.sin(clock * 1.3 + lion.phase);
    rig.legs.forEach((leg, i) => {
      const s = i % 2 === 0 ? step : -step;
      leg.rotation.x = s * 0.22;
      leg.userData.knee.rotation.x = Math.max(0, -s) * 0.35;
    });
    rig.head.rotation.x = -0.12 - lunge * 0.9;
    rig.jaw.rotation.x = 0.15 + lunge * 0.55;
    rig.paw.rotation.x = -0.15 - lunge * 1.35;
    rig.tail.rotation.x = -0.8 + Math.sin(clock * 1.7 + lion.phase) * 0.35;
    rig.tail.rotation.y = Math.sin(clock * 1.4 + lion.phase) * 0.4;
    rig.chest.scale.y = 1 + Math.sin(clock * 1.5 + lion.phase) * 0.04;
  }

  function poseKnight(dt, moving) {
    knight.position.y = 0;
    const pose = new URLSearchParams(location.search).get("pose") || "";
    const shot = new URLSearchParams(location.search).get("shot") === "1";
    knightRig.update(dt, {
      moving: shot ? pose === "walk" || pose === "wind" || pose === "strike" : moving,
      blocking: shot ? pose === "block" : blocking,
      hp: vitals,
      downed: phase === "lose",
      phase: shot ? (pose === "walk" ? 1.65 : 0.4) : null
    });
    if (shot && pose === "wind") swordSwing.at(0.41);
    if (shot && pose === "strike") swordSwing.at(0.58);
  }

  function pushOffLions(x, z) {
    let nx = x;
    let nz = z;
    for (const lion of lions) {
      const dx = nx - lion.mesh.position.x;
      const dz = nz - lion.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      const min = 1.35;
      if (dist < min) {
        const scale = min / (dist || 1);
        nx = lion.mesh.position.x + dx * scale;
        nz = lion.mesh.position.z + dz * scale;
      }
    }
    return keepKnightOut(nx, nz);
  }

  /**
   * @param {number} dt
   * @param {{ forward: number, strafe: number, strike: boolean, block: boolean }} input
   * @param {{ harm: boolean }} options
   */
  function step(dt, input, options) {
    clock += dt;
    lastDt = dt;
    allowHarm = options.harm && phase === "fight";
    shadowWounds = 0;
    guardCount = 0;
    blocking = input.block && phase === "fight";
    if (slash > 0) slash = Math.max(0, slash - dt);

    let tx = 0;
    let tz = 0;
    const thrust = phase === "fight" ? Math.hypot(input.forward, input.strafe) : 0;
    if (thrust > 0.001) {
      const axes = groundAxes();
      const mx = axes.fx * input.forward + axes.rx * input.strafe;
      const mz = axes.fz * input.forward + axes.rz * input.strafe;
      const len = Math.hypot(mx, mz) || 1;
      const scale = Math.min(1, thrust);
      tx = (mx / len) * SPEED * scale;
      tz = (mz / len) * SPEED * scale;
      yaw += angDiff(Math.atan2(mx, mz), yaw) * (1 - Math.exp(-dt * 5.6));
    }
    const rate = thrust > 0.001 ? 17.8 : 21;
    const blend = 1 - Math.exp(-dt * rate);
    velX += (tx - velX) * blend;
    velZ += (tz - velZ) * blend;
    if (thrust <= 0.001 && velX * velX + velZ * velZ < 0.0004) {
      velX = 0;
      velZ = 0;
    }
    const moving = velX * velX + velZ * velZ > 0.0004 && phase === "fight";
    if (phase === "fight") {
      const next = pushOffLions(knight.position.x + velX * dt, knight.position.z + velZ * dt);
      knight.position.x = next.x;
      knight.position.z = next.z;
      if (moving) walk += dt * 8;
    }
    if (input.strike && phase === "fight") {
      swordSwing.start();
      slash = 0.32;
      swings.push({ x: knight.position.x, z: knight.position.z, yaw, life: 0.36 });
      cutWisps();
      melee.cut();
      if (archerUp && inFront(archer.position, REACH, 1.05)) {
        archerUp = false;
        clearWindup();
      }
    }
    swordSwing.tick(dt);
    knight.rotation.y = yaw;
    poseKnight(dt, moving);

    const breath = Math.sin(clock * 1.3);
    daniel.userData.chest.scale.y = 1 + breath * 0.035;
    daniel.rotation.y = Math.atan2(-knight.position.x, -knight.position.z);

    let lionWounds = 0;
    let blocks = 0;
    const kx = knight.position.x;
    const kz = knight.position.z;
    const faceX = Math.sin(yaw);
    const faceZ = Math.cos(yaw);
    const swordHot = slash > 0.08 && slash < 0.26;

    for (const lion of lions) {
      lion.ox *= Math.max(0, 1 - dt * 1.8);
      lion.oz *= Math.max(0, 1 - dt * 1.8);
      if (lion.cool > 0) lion.cool -= dt;
      const hx = lion.home.x + lion.ox;
      const hz = lion.home.z + lion.oz;
      if (lion.mode === "calm" && phase === "fight" && lion.cool <= 0) {
        const dist = Math.hypot(kx - hx, kz - hz);
        if (dist < TOUCH) {
          lion.mode = "swipe";
          lion.swipe = 0;
          lion.hit = false;
        }
      }
      let lunge = 0;
      if (lion.mode === "swipe") {
        lion.swipe += dt;
        const u = lion.swipe / 0.5;
        lunge = u < 1 ? Math.sin(u * Math.PI) : 0;
        if (!lion.hit && lion.swipe > 0.18) {
          lion.hit = true;
          const lx = hx;
          const lz = hz;
          const dist = Math.hypot(kx - lx, kz - lz);
          if (dist < TOUCH + 0.25) {
            const aimX = lx - kx;
            const aimZ = lz - kz;
            const len = Math.hypot(aimX, aimZ) || 1;
            const dot = (aimX / len) * faceX + (aimZ / len) * faceZ;
            if (blocking && dot > 0.25) blocks += 1;
            else if (options.harm) lionWounds += 1;
          }
        }
        if (lion.swipe >= 0.62) {
          lion.mode = "calm";
          lion.cool = 0.85;
        }
      }
      const toKnight = Math.hypot(kx - hx, kz - hz) || 1;
      const px = hx + ((kx - hx) / toKnight) * lunge * 0.55;
      const pz = hz + ((kz - hz) / toKnight) * lunge * 0.55;
      lion.mesh.position.set(px, 0, pz);
      lion.shadow.position.set(px, 0.03, pz);
      lion.mesh.rotation.y = Math.atan2(kx - px, kz - pz);
      poseLion(lion, lunge);

      if (swordHot && phase === "fight") {
        const dx = lion.mesh.position.x - kx;
        const dz = lion.mesh.position.z - kz;
        const dist = Math.hypot(dx, dz);
        const dot = dist > 0.001 ? (dx / dist) * faceX + (dz / dist) * faceZ : 0;
        if (dist < LION_REACH && dot > 0.45 && !lion.mesh.userData.pushed) {
          lion.mesh.userData.pushed = true;
          const away = dist > 0.001 ? dist : 1;
          lion.ox += (dx / away) * 0.85;
          lion.oz += (dz / away) * 0.85;
        }
      }
      if (!swordHot) lion.mesh.userData.pushed = false;
    }

    let danielHits = 0;
    let arrowHits = 0;
    if (phase === "fight") {
      tickWaves(dt, options.harm);
      danielHits = moveWisps(dt, options.harm);
      arrowHits = tickArcher(dt, options.harm);
      melee.update(dt);
    }
    for (let i = swings.length - 1; i >= 0; i -= 1) {
      swings[i].life -= dt;
      if (swings[i].life <= 0) swings.splice(i, 1);
    }

    const hurt = lionWounds + shadowWounds + danielHits + arrowHits;
    if (hurt > 0) vitals = Math.max(0, vitals - hurt);
    return {
      lionWounds,
      shadowWounds,
      blocks: blocks + guardCount,
      danielHits,
      arrowHits,
    };
  }

  function setPhase(next) {
    switch (next) {
      case "fight":
      case "win":
      case "lose":
        phase = next;
        return;
      default: {
        const unexpected = next;
        throw new Error("Unknown den phase " + unexpected);
      }
    }
  }

  function groundAxes() {
    camera.updateMatrixWorld();
    const e = camera.matrixWorld.elements;
    const rx = e[0];
    const rz = e[2];
    const fx = -e[8];
    const fz = -e[10];
    const rl = Math.hypot(rx, rz) || 1;
    const fl = Math.hypot(fx, fz) || 1;
    return { rx: rx / rl, rz: rz / rl, fx: fx / fl, fz: fz / fl };
  }

  function placeCamera(dt) {
    camYaw += angDiff(yaw, camYaw) * (1 - Math.exp(-dt * 1.55));
    const back = LEVEL.cameraBack;
    const height = LEVEL.cameraHeight;
    const fx = Math.sin(camYaw);
    const fz = Math.cos(camYaw);
    const tx = knight.position.x - fx * back;
    const tz = knight.position.z - fz * back;
    const follow = 1 - Math.exp(-dt * 6);
    camX += (tx - camX) * follow;
    camZ += (tz - camZ) * follow;
    camera.position.set(camX, height, camZ);
    camera.lookAt(
      knight.position.x + fx * LEVEL.cameraLookAhead,
      0.7,
      knight.position.z + fz * LEVEL.cameraLookAhead
    );
    if (new URLSearchParams(location.search).get("shot") !== "1") return;
    if (new URLSearchParams(location.search).get("cam") === "game") return;
    const poseName = new URLSearchParams(location.search).get("pose") || "walk";
    if (poseName === "lion" || poseName === "swipe") {
      const lion = lions[0];
      const ly = lion.mesh.rotation.y;
      const lfx = Math.sin(ly);
      const lfz = Math.cos(ly);
      camera.position.set(
        lion.mesh.position.x + lfx * 2.8 + Math.cos(ly) * 1.3,
        1.2,
        lion.mesh.position.z + lfz * 2.8 - Math.sin(ly) * 1.3
      );
      camera.lookAt(lion.mesh.position.x + lfx * 0.4, 0.9, lion.mesh.position.z + lfz * 0.4);
      if (poseName === "swipe") poseLion(lion, 0.85);
      return;
    }
    const ahead = poseName === "strike" || poseName === "block" ? 2.3 : poseName === "wind" ? 0.25 : 1.1;
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    camera.position.set(knight.position.x - rx * 2.3 + fx * ahead, 1.35, knight.position.z - rz * 2.3 + fz * ahead);
    camera.lookAt(knight.position.x, 0.9, knight.position.z);
  }

  function project(pos) {
    proj.set(pos.x, pos.y, pos.z).project(camera);
    const w = fx.clientWidth || fx.width;
    const h = fx.clientHeight || fx.height;
    return {
      sx: (proj.x * 0.5 + 0.5) * w,
      sy: (-proj.y * 0.5 + 0.5) * h,
      behind: proj.z > 1,
    };
  }

  function strokeSwing(swing, width, style) {
    pen.lineWidth = width;
    pen.strokeStyle = style;
    pen.beginPath();
    let started = false;
    for (let i = 0; i <= 16; i += 1) {
      const ang = -0.95 + (1.9 * i) / 16;
      const p = project({
        x: swing.x + Math.sin(swing.yaw + ang) * 1.55,
        y: 1.05,
        z: swing.z + Math.cos(swing.yaw + ang) * 1.55,
      });
      if (p.behind) {
        started = false;
        continue;
      }
      if (!started) {
        pen.moveTo(p.sx, p.sy);
        started = true;
      } else pen.lineTo(p.sx, p.sy);
    }
    pen.stroke();
  }

  function drawFx() {
    const w = fx.clientWidth || fx.width;
    const h = fx.clientHeight || fx.height;
    pen.clearRect(0, 0, w, h);
    pen.lineCap = "round";
    pen.lineJoin = "round";
    for (const swing of swings) {
      const fade = swing.life / 0.36;
      strokeSwing(swing, 14, "rgba(42, 28, 16, " + 0.9 * fade + ")");
      strokeSwing(swing, 7, "rgba(244, 236, 214, " + fade + ")");
    }
  }

  function render() {
    placeCamera(lastDt);
    if (phase === "win") {
      hemi.intensity = THREE.MathUtils.lerp(hemi.intensity, 1.35, 0.04);
      hemi.color.lerp(new THREE.Color(0xffe0b0), 0.04);
      scene.fog.color.lerp(new THREE.Color(0x6a5340), 0.04);
    }
    renderer.render(scene, camera);
    drawFx();
  }

  function snapshot() {
    return {
      x: knight.position.x,
      z: knight.position.z,
      yaw,
      slash,
      swordZ: sword.rotation.z,
      blocking,
      camX: camera.position.x,
      camY: camera.position.y,
      camZ: camera.position.z,
      fov: camera.fov,
      spirits: melee.spirits.length,
      wisps: wisps.filter((wisp) => wisp.alive).length,
      archer: { x: archer.position.x, z: archer.position.z, up: archerUp, aiming: aimLine.visible },
      arrows: arrows.length,
      swings: swings.length,
      lions: lions.map((lion) => ({
        mode: lion.mode,
        x: lion.mesh.position.x,
        z: lion.mesh.position.z,
      })),
    };
  }

  reset();
  return { resize, reset, step, render, setPhase, snapshot };
}
