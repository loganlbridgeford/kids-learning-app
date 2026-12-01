import * as THREE from "three";
import { LEVEL_DEFAULTS as LEVEL } from "./level-defaults.js";
import { createSwordSwing } from "./knight-strike.js";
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

function makeKnight() {
  const root = new THREE.Group();
  const steel = metal(0xb7c2cc, 0.38, 0.62);
  const gold = metal(0xe0b44a, 0.32, 0.72, 0x6a4a12, 0.25);
  const cloth = metal(0x2a4f9a, 0.72, 0.08);
  const capeMat = metal(0x2456b0, 0.7, 0.05);
  const skin = metal(0xf0c9a0, 0.72, 0);
  const hairMat = metal(0xd5dde6, 0.48, 0.08);
  const leather = metal(0x5c4030, 0.82, 0.02);
  const bootMat = metal(0x3a2a22, 0.7, 0.08);

  const legs = new THREE.Group();
  legs.position.y = 0.78;
  function leg(side) {
    const g = new THREE.Group();
    g.position.x = side * 0.13;
    const thigh = part(new THREE.CapsuleGeometry(0.09, 0.18, 4, 8), leather);
    thigh.position.y = -0.16;
    const shin = part(new THREE.CapsuleGeometry(0.07, 0.16, 4, 8), steel);
    shin.position.y = -0.4;
    const boot = part(new THREE.BoxGeometry(0.14, 0.09, 0.22), bootMat);
    boot.position.set(0, -0.54, 0.02);
    g.add(thigh, shin, boot);
    return g;
  }
  const legL = leg(-1);
  const legR = leg(1);
  legs.add(legL, legR);

  const body = new THREE.Group();
  body.position.y = 0.78;
  const pelvis = part(new THREE.BoxGeometry(0.4, 0.18, 0.26), leather);
  const torso = part(new THREE.BoxGeometry(0.52, 0.4, 0.3), steel);
  torso.position.y = 0.3;
  const belt = part(new THREE.BoxGeometry(0.54, 0.08, 0.32), gold);
  belt.position.y = 0.08;
  const scarf = part(new THREE.BoxGeometry(0.34, 0.12, 0.18), cloth);
  scarf.position.set(0, 0.5, 0.02);
  const cape = part(new THREE.PlaneGeometry(0.46, 0.62), capeMat);
  cape.material.side = THREE.DoubleSide;
  cape.position.set(0, 0.22, 0.22);
  cape.rotation.x = 0.28;
  const pauldronL = part(new THREE.SphereGeometry(0.12, 10, 8), steel);
  pauldronL.scale.set(1.3, 0.7, 1);
  pauldronL.position.set(-0.3, 0.5, 0);
  const pauldronR = pauldronL.clone();
  pauldronR.position.x = 0.3;

  const head = part(new THREE.SphereGeometry(0.26, 18, 14), skin);
  head.position.y = 0.78;
  head.scale.set(1, 1.05, 0.92);
  const hair = part(new THREE.SphereGeometry(0.28, 16, 12), hairMat);
  hair.position.y = 0.86;
  hair.scale.set(1.08, 0.7, 1.02);
  const bangs = part(new THREE.SphereGeometry(0.16, 12, 8), hairMat);
  bangs.position.set(0, 0.76, -0.16);
  bangs.scale.set(1.35, 0.5, 0.55);
  function eye(x) {
    const e = part(new THREE.SphereGeometry(0.045, 10, 8), metal(0x2f74d0, 0.25, 0.1, 0x1a3a70, 0.45));
    e.position.set(x, 0.78, -0.2);
    return e;
  }

  function arm(side) {
    const g = new THREE.Group();
    g.position.set(side * 0.34, 0.46, 0);
    const upper = part(new THREE.CapsuleGeometry(0.075, 0.16, 4, 8), steel);
    upper.position.y = -0.14;
    const lower = new THREE.Group();
    lower.position.y = -0.3;
    const forearm = part(new THREE.CapsuleGeometry(0.06, 0.14, 4, 8), steel);
    forearm.position.y = -0.12;
    lower.add(forearm);
    g.add(upper, lower);
    g.userData.lower = lower;
    return g;
  }
  const armL = arm(-1);
  const armR = arm(1);

  const sword = new THREE.Group();
  const blade = part(new THREE.BoxGeometry(0.055, 0.78, 0.02), metal(0xf6e7a8, 0.22, 0.8, 0xf2d48a, 0.55));
  blade.position.y = 0.46;
  const cross = part(new THREE.BoxGeometry(0.24, 0.045, 0.06), gold);
  const grip = part(new THREE.CylinderGeometry(0.028, 0.03, 0.16, 8), leather);
  grip.position.y = -0.1;
  sword.add(blade, cross, grip);
  sword.position.set(-0.34, 0.78, 0.18);
  sword.rotation.z = 0.55;

  const shield = new THREE.Group();
  const plate = part(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), cloth);
  plate.rotation.x = Math.PI / 2;
  const rim = part(new THREE.TorusGeometry(0.3, 0.028, 8, 24), gold);
  rim.rotation.x = Math.PI / 2;
  const starV = part(new THREE.BoxGeometry(0.07, 0.32, 0.02), metal(0xf2d48a, 0.3, 0.6, 0xf2d48a, 0.5));
  const starH = part(new THREE.BoxGeometry(0.32, 0.07, 0.02), metal(0xf2d48a, 0.3, 0.6, 0xf2d48a, 0.5));
  starV.position.z = -0.045;
  starH.position.z = -0.045;
  shield.add(plate, rim, starV, starH);
  shield.position.set(-0.16, -0.18, -0.16);
  shield.scale.set(0.82, 0.82, 0.82);
  armL.userData.lower.add(shield);

  body.add(pelvis, torso, belt, scarf, cape, pauldronL, pauldronR, head, hair, bangs, eye(-0.09), eye(0.09), armL, armR);
  const turn = new THREE.Group();
  turn.rotation.y = Math.PI;
  turn.add(legs, body);
  root.add(turn);
  root.add(sword);
  const beltLight = new THREE.SpotLight(0xfff0cc, 36, 11.5, BELT_ANGLE, 0.82, 1.5);
  beltLight.position.set(0, 1.55, 0.2);
  beltLight.target.position.set(0, 0.02, 4.4);
  root.add(beltLight);
  root.add(beltLight.target);
  root.userData.rig = { legL, legR, armL, armR, cape, body };
  root.userData.sword = sword;
  return root;
}

function cutout(url, height) {
  const group = new THREE.Group();
  const tex = new THREE.TextureLoader().load(url, (loaded) => {
    const image = loaded.image;
    if (!image || !image.width) return;
    const aspect = image.width / image.height;
    plane.scale.set(height * aspect, height, 1);
    plane.position.y = height * 0.5;
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.18,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  plane.position.y = height * 0.5;
  plane.scale.set(height * 0.72, height, 1);
  group.add(plane);
  return group;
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
    new THREE.MeshStandardMaterial({ map: flagstone, color: 0xd9c7ae, roughness: 0.92, metalness: 0.02 })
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
    new THREE.MeshStandardMaterial({ color: 0x4a4036, roughness: 0.95, metalness: 0, side: THREE.DoubleSide })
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
  scene.background = new THREE.Color(0x14110e);
  scene.fog = new THREE.Fog(0x1c1814, LEVEL.fogNear, LEVEL.fogFar);
  const camera = new THREE.PerspectiveCamera(68, 1, 0.1, LEVEL.cameraFar);

  const hemi = new THREE.HemisphereLight(0xfff0d4, 0x3a3028, 0.85);
  const key = new THREE.DirectionalLight(0xffe0b0, 1.25);
  key.position.set(-4, 12, 3);
  scene.add(new THREE.AmbientLight(0xfff2dc, 0.28));
  const fill = new THREE.PointLight(0xe39b4a, 4, 18);
  fill.position.set(0, 3.4, 0.4);
  scene.add(hemi, key, fill);
  buildRoom(scene);

  const knight = makeKnight();
  knight.scale.setScalar(0.82);
  scene.add(knight);
  const rig = knight.userData.rig;
  const sword = knight.userData.sword;
  const swordSwing = createSwordSwing(sword);

  const daniel = cutout("assets/concept/daniel-watch.png", 1.65);
  daniel.position.y = 0;
  scene.add(daniel);

  const lionShadow = new THREE.MeshBasicMaterial({
    color: 0x120c08,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const lions = [0.15, 1.7, 2.9].map((angle, index) => {
    const mesh = cutout("assets/concept/lion-calm.png", 1.9);
    const home = { x: Math.cos(angle) * 3.15, z: Math.sin(angle) * 3.15 };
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
    sword.rotation.z = 0.55;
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

  function poseKnight(dt, moving) {
    const bob = moving ? Math.abs(Math.sin(walk * 2)) * 0.06 : Math.sin(clock * 1.6) * 0.015;
    knight.position.y = bob;
    const step = moving ? Math.sin(walk) : Math.sin(clock * 1.4) * 0.08;
    rig.legL.rotation.x = step * 0.7;
    rig.legR.rotation.x = -step * 0.7;
    const armSwing = moving ? -step * 0.45 : Math.sin(clock * 1.2) * 0.06;
    rig.armR.rotation.x = -0.3 + armSwing;
    rig.armR.rotation.z = -0.15;
    if (blocking) {
      rig.armL.rotation.x = -1.25;
      rig.armL.rotation.z = 0.35;
    } else {
      rig.armL.rotation.x = -0.3 - armSwing;
      rig.armL.rotation.z = 0.2;
    }
    rig.cape.rotation.x = 0.18 + (moving ? Math.sin(walk) * 0.08 : 0) + (blocking ? 0.05 : 0);
    if (phase === "lose") {
      knight.rotation.z = THREE.MathUtils.lerp(knight.rotation.z, 0.7, Math.min(1, dt * 3));
      knight.position.y = THREE.MathUtils.lerp(knight.position.y, 0.15, Math.min(1, dt * 3));
    } else {
      knight.rotation.z = THREE.MathUtils.lerp(knight.rotation.z, 0, Math.min(1, dt * 6));
    }
  }

  function faceCutout(mesh, extraYaw) {
    mesh.rotation.y = Math.atan2(camera.position.x - mesh.position.x, camera.position.z - mesh.position.z) + extraYaw;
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
      const next = keepKnightOut(knight.position.x + velX * dt, knight.position.z + velZ * dt);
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

    const breath = Math.sin(clock * 1.5);
    daniel.position.y = breath * 0.02;
    daniel.scale.y = 1 + breath * 0.012;
    faceCutout(daniel, Math.sin(clock * 0.7) * 0.06);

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
      lion.mesh.position.set(px, 0.05 + Math.sin(clock * 1.3 + lion.phase) * 0.02, pz);
      lion.shadow.position.set(px, 0.03, pz);
      lion.mesh.rotation.x = lunge * 0.55;
      const sway = Math.sin(clock * 0.8 + lion.phase) * 0.05;
      faceCutout(lion.mesh, sway);
      const chest = 1 + Math.sin(clock * 1.4 + lion.phase) * 0.03;
      lion.mesh.scale.y = chest;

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
