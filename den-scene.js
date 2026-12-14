import * as THREE from "three";
import { LEVEL_DEFAULTS as LEVEL } from "./level-defaults.js";
import { createSwordSwing } from "./knight-strike.js";
import { mountKnightRig } from "./knight-rig.js";
import { attachShadowMelee } from "./shadow-melee.js";
import { clothMaterial, furMaterial, stoneMaterial } from "./cast.js";
import { loadGltf, createActor, PACK } from "./pack.js";

const TAU = Math.PI * 2;
const PIT = 22;
const CAM_BACK = 7.6;
const CAM_HEIGHT = 6.1;
const DANIEL_KEEP = 1.38;
const KNIGHT_R = 0.38;
const SPEED = 3.15;
const REACH = LEVEL.swordRange;
const LION_REACH = 2.05;
const SHIELD_REACH = 2.75;
const SHIELD_ARC = 1.25;
const BELT_ANGLE = 0.78;
const GRAVITY = 18;

const LION_SPECS = [
  { angle: 0.36, dist: 3.65, bulk: 1.0, coat: 0xe2ad5c, mane: 0x7e3e1a, dark: 0x2f180e },
  { angle: 1.62, dist: 3.85, bulk: 1.15, coat: 0xd6903e, mane: 0x542610, dark: 0x28130a },
  { angle: 2.82, dist: 3.65, bulk: 1.06, coat: 0xbc7230, mane: 0x3b1a0c, dark: 0x221008 },
];

function stdMat(color, roughness = 0.78, metalness = 0.04, emissive = 0x000000, emissiveIntensity = 1) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
}

function addMesh(geo, mat, parent, pos, scale, rot) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (scale) m.scale.set(scale[0], scale[1], scale[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  parent.add(m);
  return m;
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

function radialTexture(inner, mid, outer) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.5, mid);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function beltBeamTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 256, 256);
  const grad = g.createRadialGradient(128, 20, 8, 128, 118, 178);
  grad.addColorStop(0, "rgba(255, 224, 144, 0.44)");
  grad.addColorStop(0.45, "rgba(242, 186, 92, 0.2)");
  grad.addColorStop(0.82, "rgba(242, 176, 78, 0.06)");
  grad.addColorStop(1, "rgba(242, 176, 78, 0)");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(116, 18);
  g.quadraticCurveTo(128, 10, 140, 18);
  g.quadraticCurveTo(222, 115, 238, 208);
  g.quadraticCurveTo(128, 256, 18, 208);
  g.quadraticCurveTo(34, 115, 116, 18);
  g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDaniel() {
  const root = new THREE.Group();
  const tunic = clothMaterial(THREE, 0xe2d2b2);
  const burgundy = clothMaterial(THREE, 0x6b2230);
  const ochre = clothMaterial(THREE, 0xbd812e);
  const teal = clothMaterial(THREE, 0x2a6676);
  const gold = stdMat(0xd4a446, 0.45, 0.32);
  const leather = stdMat(0x52311c, 0.86, 0.04);
  const skin = stdMat(0xc98a60, 0.72, 0.02);
  const wool = stdMat(0xeae3d6, 0.9, 0.02);
  const keffiyeh = clothMaterial(THREE, 0xe6d8be);
  const dark = stdMat(0x1f140d, 0.35, 0.04);
  const white = new THREE.MeshBasicMaterial({ color: 0xfaf7f0 });

  const matRug = addMesh(new THREE.CylinderGeometry(0.68, 0.72, 0.04, 24), burgundy, root, [0, 0.02, -0.04]);
  addMesh(new THREE.TorusGeometry(0.66, 0.028, 6, 28), gold, matRug, [0, 0.02, 0], null, [Math.PI / 2, 0, 0]);

  const lower = new THREE.Group();
  root.add(lower);
  const skirt = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.46, 0.04),
      new THREE.Vector2(0.42, 0.16),
      new THREE.Vector2(0.32, 0.34),
      new THREE.Vector2(0.24, 0.56),
    ], 18),
    burgundy
  );
  lower.add(skirt);
  addMesh(new THREE.TorusGeometry(0.44, 0.025, 6, 24), gold, lower, [0, 0.07, 0], null, [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    addMesh(new THREE.SphereGeometry(0.16, 10, 8), burgundy, lower, [s * 0.2, 0.14, 0.2], [1.05, 0.78, 1.35]);
    addMesh(new THREE.BoxGeometry(0.13, 0.08, 0.2), leather, lower, [s * 0.17, 0.09, -0.34], null, [0.35, 0, 0]);
  }

  const chest = new THREE.Group();
  chest.position.y = 0.5;
  root.add(chest);
  addMesh(new THREE.CylinderGeometry(0.21, 0.26, 0.54, 14), tunic, chest, [0, 0.27, 0.02]);
  for (const s of [-1, 1]) {
    addMesh(new THREE.CylinderGeometry(0.13, 0.17, 0.54, 10), burgundy, chest, [s * 0.15, 0.27, -0.02], [0.9, 1, 1.15]);
    addMesh(new THREE.BoxGeometry(0.12, 0.48, 0.08), ochre, chest, [s * 0.16, 0.3, 0.15], null, [0.06, s * 0.2, s * -0.1]);
  }
  addMesh(new THREE.CylinderGeometry(0.24, 0.28, 0.52, 12, 1, false, Math.PI * 0.65, Math.PI * 1.7), burgundy, chest, [0, 0.26, -0.03]);
  addMesh(new THREE.TorusGeometry(0.26, 0.055, 8, 18), ochre, chest, [0, 0.48, -0.02], [1.18, 0.9, 1.05], [Math.PI / 2 + 0.15, 0, 0]);
  addMesh(new THREE.CylinderGeometry(0.255, 0.265, 0.11, 16), teal, chest, [0, 0.08, 0.01]);
  addMesh(new THREE.TorusGeometry(0.255, 0.028, 6, 18), leather, chest, [0, 0.08, 0.01], null, [Math.PI / 2, 0, 0]);
  addMesh(new THREE.BoxGeometry(0.12, 0.34, 0.04), teal, chest, [-0.06, -0.12, 0.23], null, [-0.22, 0, 0.08]);

  const arms = new THREE.Group();
  arms.position.set(0, 0.44, 0.04);
  chest.add(arms);
  for (const s of [-1, 1]) {
    addMesh(new THREE.CapsuleGeometry(0.085, 0.22, 5, 8), burgundy, arms, [s * 0.25, -0.08, 0.1], null, [0.65, 0, s * 0.38]);
    addMesh(new THREE.CapsuleGeometry(0.075, 0.2, 5, 8), burgundy, arms, [s * 0.14, -0.14, 0.25], null, [1.22, s * -0.55, s * 0.52]);
    addMesh(new THREE.TorusGeometry(0.065, 0.016, 6, 12), gold, arms, [s * 0.07, -0.08, 0.32], null, [0.9, s * -0.45, 0]);
    addMesh(new THREE.SphereGeometry(0.058, 8, 8), skin, arms, [s * 0.032, -0.02, 0.36], [0.7, 1.35, 0.9], [-0.25, s * -0.2, s * -0.15]);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.72, 0.02);
  chest.add(head);
  addMesh(new THREE.SphereGeometry(0.19, 14, 12), skin, head, [0, 0, 0], [0.96, 1.06, 0.98]);
  addMesh(new THREE.SphereGeometry(0.042, 8, 6), skin, head, [0, -0.01, 0.19], [0.85, 0.75, 1.25]);
  for (const s of [-1, 1]) {
    addMesh(new THREE.SphereGeometry(0.032, 8, 6), white, head, [s * 0.064, 0.038, 0.165], [1.1, 1, 0.65]);
    addMesh(new THREE.SphereGeometry(0.019, 6, 5), dark, head, [s * 0.064, 0.038, 0.184]);
    addMesh(new THREE.SphereGeometry(0.008, 4, 4), white, head, [s * 0.064 + 0.008, 0.048, 0.194]);
    addMesh(new THREE.CapsuleGeometry(0.016, 0.05, 4, 6), wool, head, [s * 0.065, 0.088, 0.165], null, [0, 0, Math.PI / 2 + s * -0.18]);
    addMesh(new THREE.SphereGeometry(0.095, 10, 8), wool, head, [s * 0.1, -0.08, 0.11], [0.85, 1.15, 0.78]);
  }
  addMesh(new THREE.SphereGeometry(0.145, 12, 10), wool, head, [0, -0.16, 0.135], [1.05, 1.32, 0.75]);
  addMesh(new THREE.SphereGeometry(0.095, 10, 8), wool, head, [0, -0.26, 0.145], [0.85, 0.95, 0.65]);
  addMesh(new THREE.CapsuleGeometry(0.028, 0.11, 5, 8), wool, head, [0, -0.055, 0.19], null, [0, 0, Math.PI / 2]);

  const cloth = new THREE.Group();
  head.add(cloth);
  addMesh(new THREE.SphereGeometry(0.215, 14, 12, 0, TAU, 0, Math.PI * 0.52), keffiyeh, cloth, [0, 0.04, -0.015], [1.04, 0.96, 1.06], [-0.18, 0, 0]);
  addMesh(new THREE.CylinderGeometry(0.21, 0.27, 0.36, 14, 1, true, Math.PI * 0.56, Math.PI * 0.88), keffiyeh, cloth, [0, -0.14, -0.04]);
  for (const s of [-1, 1]) {
    addMesh(new THREE.CapsuleGeometry(0.055, 0.22, 5, 8), keffiyeh, cloth, [s * 0.17, -0.08, 0.02], [0.85, 1.1, 1.15], [0.1, 0, s * -0.16]);
  }
  addMesh(new THREE.TorusGeometry(0.205, 0.026, 8, 22), leather, cloth, [0, 0.115, -0.005], [1.02, 1.04, 1], [Math.PI / 2 - 0.16, 0, 0]);
  addMesh(new THREE.TorusGeometry(0.212, 0.015, 6, 22), gold, cloth, [0, 0.142, -0.01], [1.02, 1.04, 1], [Math.PI / 2 - 0.16, 0, 0]);

  root.userData.rig = { chest, arms, head };
  return root;
}

function makeLionLeg(x, z, fur, cream, pawMat) {
  const hip = new THREE.Group();
  hip.position.set(x, 0.68, z);
  addMesh(new THREE.CapsuleGeometry(0.115, 0.24, 5, 8), fur, hip, [0, -0.16, 0]);
  const knee = new THREE.Group();
  knee.position.y = -0.34;
  hip.add(knee);
  addMesh(new THREE.CapsuleGeometry(0.082, 0.22, 5, 8), fur, knee, [0, -0.14, 0.02]);
  const paw = addMesh(new THREE.SphereGeometry(0.11, 10, 8), cream, knee, [0, -0.3, 0.07], [1.05, 0.56, 1.38]);
  for (const tx of [-0.055, 0, 0.055]) {
    addMesh(new THREE.SphereGeometry(0.036, 6, 5), pawMat, paw, [tx, -0.02, 0.085]);
  }
  hip.userData.knee = knee;
  return hip;
}

function makeLion(spec) {
  const root = new THREE.Group();
  const fur = furMaterial(THREE, spec.coat);
  const mane = furMaterial(THREE, spec.mane);
  const cream = stdMat(0xf0cfa0, 0.82, 0.02);
  const dark = stdMat(spec.dark, 0.55, 0.04);
  const amber = stdMat(0xeaa828, 0.3, 0.05, 0x5c3600, 0.25);
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const body = new THREE.Group();
  root.add(body);
  addMesh(new THREE.SphereGeometry(0.4, 16, 12), fur, body, [0, 0.78, 0.32], [1.02, 0.96, 1.1]);
  addMesh(new THREE.SphereGeometry(0.38, 16, 12), fur, body, [0, 0.74, -0.08], [0.92, 0.88, 1.35]);
  addMesh(new THREE.SphereGeometry(0.35, 14, 10), fur, body, [0, 0.73, -0.52], [0.95, 0.9, 1.08]);
  addMesh(new THREE.SphereGeometry(0.31, 12, 10), cream, body, [0, 0.54, 0.04], [0.85, 0.56, 1.65]);

  const maneGrp = new THREE.Group();
  maneGrp.position.set(0, 0.96, 0.58);
  body.add(maneGrp);
  addMesh(new THREE.SphereGeometry(0.43, 14, 12), mane, maneGrp, [0, 0, -0.04], [1.08, 1.08, 0.94]);
  addMesh(new THREE.SphereGeometry(0.32, 12, 10), mane, maneGrp, [0, -0.32, 0.06], [1.05, 1.12, 0.84]);
  addMesh(new THREE.SphereGeometry(0.35, 12, 10), mane, maneGrp, [0, 0.14, -0.26], [1.12, 0.9, 1.12]);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const puff = addMesh(new THREE.SphereGeometry(0.18, 10, 8), mane, maneGrp, [Math.cos(a) * 0.35, Math.sin(a) * 0.35, -0.05], [0.92, 1.18, 0.85]);
    puff.rotation.z = a - Math.PI / 2;
  }

  const head = new THREE.Group();
  head.position.set(0, 1.01, 0.78);
  body.add(head);
  addMesh(new THREE.SphereGeometry(0.29, 14, 12), fur, head, [0, 0, 0], [1.04, 0.96, 1.05]);
  addMesh(new THREE.SphereGeometry(0.165, 12, 10), fur, head, [0, -0.05, 0.23], [0.92, 0.78, 1.14]);
  for (const s of [-1, 1]) {
    addMesh(new THREE.SphereGeometry(0.078, 10, 8), cream, head, [s * 0.062, -0.085, 0.29], [1.05, 0.85, 0.92]);
    addMesh(new THREE.SphereGeometry(0.05, 8, 6), amber, head, [s * 0.112, 0.065, 0.245], [1.1, 0.95, 0.65]);
    addMesh(new THREE.SphereGeometry(0.024, 6, 5), dark, head, [s * 0.112, 0.065, 0.275], [0.7, 1.2, 0.7]);
    addMesh(new THREE.SphereGeometry(0.011, 4, 4), white, head, [s * 0.122, 0.08, 0.286]);
    addMesh(new THREE.CapsuleGeometry(0.022, 0.07, 4, 6), mane, head, [s * 0.11, 0.125, 0.23], null, [0, 0, Math.PI / 2 + s * -0.22]);
    const ear = addMesh(new THREE.SphereGeometry(0.092, 8, 6), fur, head, [s * 0.21, 0.22, -0.04], [0.85, 0.95, 0.55]);
    addMesh(new THREE.SphereGeometry(0.055, 6, 5), cream, ear, [0, 0, 0.04]);
  }
  addMesh(new THREE.SphereGeometry(0.068, 8, 6), cream, head, [0, -0.15, 0.265], [1.08, 0.62, 0.88]);
  addMesh(new THREE.ConeGeometry(0.072, 0.09, 3), dark, head, [0, -0.02, 0.38], [1.15, 0.9, 0.75], [Math.PI / 2 + 0.35, 0, Math.PI]);

  const legs = [
    makeLionLeg(0.28, 0.42, fur, cream, dark),
    makeLionLeg(-0.28, 0.42, fur, cream, dark),
    makeLionLeg(0.26, -0.52, fur, cream, dark),
    makeLionLeg(-0.26, -0.52, fur, cream, dark),
  ];
  for (const leg of legs) root.add(leg);

  const tail = new THREE.Group();
  tail.position.set(0, 0.74, -0.82);
  body.add(tail);
  addMesh(new THREE.CapsuleGeometry(0.04, 0.38, 4, 6), fur, tail, [0, -0.08, -0.18], null, [1.22, 0, 0]);
  addMesh(new THREE.CapsuleGeometry(0.032, 0.32, 4, 6), fur, tail, [0, -0.06, -0.46], null, [1.95, 0, 0]);
  addMesh(new THREE.SphereGeometry(0.095, 8, 6), mane, tail, [0, 0.05, -0.66], [0.85, 0.9, 1.45]);

  const telegraphMat = new THREE.MeshBasicMaterial({
    color: 0xff8844,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const telegraph = addMesh(new THREE.RingGeometry(0.95, 1.18, 28), telegraphMat, root, [0, 0.05, 0.3], null, [-Math.PI / 2, 0, 0]);

  root.scale.setScalar(spec.bulk);
  root.userData.rig = { body, head, legs, tail, telegraph, telegraphMat };
  return root;
}

function buildBabylon(scene) {
  const mud = stoneMaterial(THREE, 0x6b5642);
  const mudWarm = stoneMaterial(THREE, 0x7e654c);
  const lapis = stdMat(0x1f4d96, 0.58, 0.14, 0x0d2248, 0.55);
  const goldTrim = stdMat(0xd4a448, 0.45, 0.35, 0x604010, 0.35);
  const windowGlow = new THREE.MeshBasicMaterial({ color: 0xffc46b });
  const palmTrunk = stdMat(0x4a3320, 0.92, 0.02);
  const palmLeaf = stdMat(0x28402a, 0.85, 0.02);

  const zig = new THREE.Group();
  [
    [13.5, 2.5, 10.5, mudWarm],
    [10.2, 2.3, 8.0, mud],
    [7.0, 2.1, 5.8, mudWarm],
    [4.0, 1.9, 3.6, lapis],
  ].forEach(([w, h, d, mat], i) => {
    const y = i === 0 ? h * 0.5 : 2.5 + (i - 1) * 2.2 + h * 0.5;
    addMesh(new THREE.BoxGeometry(w, h, d), mat, zig, [0, y, 0]);
    if (i < 3) addMesh(new THREE.BoxGeometry(w + 0.25, 0.22, d + 0.25), goldTrim, zig, [0, y + h * 0.5, 0]);
  });
  addMesh(new THREE.BoxGeometry(4.2, 0.32, 3.8), goldTrim, zig, [0, 8.95, 0]);
  addMesh(new THREE.BoxGeometry(2.2, 3.6, 5.2), mudWarm, zig, [0, 1.8, -5.2], null, [0.46, 0, 0]);
  for (const sx of [-1.2, 1.2]) {
    addMesh(new THREE.SphereGeometry(0.28, 8, 6), windowGlow, zig, [sx, 9.25, -1.6]);
  }
  zig.position.set(0, 0.8, 31.5);
  scene.add(zig);

  for (const sx of [-1, 1]) {
    const gate = new THREE.Group();
    addMesh(new THREE.BoxGeometry(4.6, 7.6, 4.2), lapis, gate, [0, 3.8, 0]);
    addMesh(new THREE.BoxGeometry(4.9, 0.38, 4.5), goldTrim, gate, [0, 5.6, 0]);
    addMesh(new THREE.BoxGeometry(4.9, 0.32, 4.5), goldTrim, gate, [0, 7.45, 0]);
    for (let c = -1.7; c <= 1.75; c += 1.13) {
      addMesh(new THREE.BoxGeometry(0.7, 0.72, 0.7), lapis, gate, [c, 8.0, -1.7]);
    }
    addMesh(new THREE.BoxGeometry(1.4, 2.2, 0.2), windowGlow, gate, [0, 2.2, -2.06]);
    gate.position.set(sx * 10.6, 0.4, 27.5);
    gate.rotation.y = sx * -0.26;
    scene.add(gate);
  }

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + 0.22;
    if (Math.abs(angDiff(a, 0)) < 0.36) continue;
    const r = 26.8 + (i % 3) * 2.2;
    const w = 3.8 + (i % 4) * 1.1;
    const h = 4.2 + (i % 3) * 1.8;
    const d = 3.4 + (i % 2) * 1.2;
    const house = new THREE.Group();
    addMesh(new THREE.BoxGeometry(w, h, d), i % 2 ? mud : mudWarm, house, [0, h * 0.5, 0]);
    addMesh(new THREE.BoxGeometry(w + 0.22, 0.32, d + 0.22), mudWarm, house, [0, h + 0.14, 0]);
    for (const wx of [-w * 0.24, w * 0.24]) {
      addMesh(new THREE.BoxGeometry(0.45, 0.75, 0.12), windowGlow, house, [wx, h * 0.66, -d * 0.5 - 0.02]);
    }
    house.position.set(Math.sin(a) * r, 0.2, Math.cos(a) * r);
    house.rotation.y = a;
    scene.add(house);
  }

  for (const [px, pz, scale] of [[-15, 24.5, 1.1], [15.5, 24, 1.05], [-19, 17, 0.95], [19.5, 16, 1.0], [-6.5, 27, 0.92], [6.8, 27.2, 0.96]]) {
    const palm = new THREE.Group();
    for (let s = 0; s < 5; s++) {
      addMesh(new THREE.CylinderGeometry(0.18 - s * 0.02, 0.22 - s * 0.02, 1.2, 7), palmTrunk, palm, [s * 0.08, 0.6 + s * 1.08, 0], null, [0, 0, -0.08]);
    }
    const crown = new THREE.Group();
    crown.position.set(0.35, 5.7, 0);
    palm.add(crown);
    for (let f = 0; f < 6; f++) {
      const fa = (f / 6) * TAU;
      const frond = new THREE.Group();
      frond.rotation.y = fa;
      addMesh(new THREE.ConeGeometry(0.42, 2.5, 4), palmLeaf, frond, [0, 0.2, 1.1], [0.7, 0.25, 1], [1.22, 0, 0]);
      crown.add(frond);
    }
    palm.position.set(px, 0.3, pz);
    palm.scale.setScalar(scale);
    scene.add(palm);
  }
}

function buildRoom(scene) {
  const loader = new THREE.TextureLoader();
  const flagstone = loader.load("/assets/concept/parts/flagstone.jpg");
  flagstone.colorSpace = THREE.SRGBColorSpace;
  flagstone.wrapS = THREE.RepeatWrapping;
  flagstone.wrapT = THREE.RepeatWrapping;
  flagstone.repeat.set(9, 9);

  const floor = addMesh(
    new THREE.CircleGeometry(PIT, 64),
    new THREE.MeshStandardMaterial({ map: flagstone, color: 0x8f7c66, roughness: 0.92, metalness: 0.03 }),
    scene,
    [0, 0.02, 0],
    null,
    [-Math.PI / 2, 0, 0]
  );
  floor.receiveShadow = true;

  addMesh(new THREE.RingGeometry(1.48, 1.58, 48), stdMat(0x5a4a3a, 0.9, 0.04), scene, [0, 0.028, 0], null, [-Math.PI / 2, 0, 0]);
  addMesh(
    new THREE.PlaneGeometry(3.1, 3.1),
    new THREE.MeshBasicMaterial({
      map: radialTexture("rgba(255, 206, 122, 0.24)", "rgba(230, 162, 74, 0.1)", "rgba(0,0,0,0)"),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    scene,
    [0, 0.032, 0],
    null,
    [-Math.PI / 2, 0, 0]
  );

  const rimMat = stdMat(0x6d5d4e, 0.86, 0.06);
  addMesh(new THREE.TorusGeometry(PIT - 0.08, 0.24, 10, 64), rimMat, scene, [0, 0.18, 0], null, [Math.PI / 2, 0, 0]);

  const wallMat = stoneMaterial(THREE, 0x56463a);
  wallMat.side = THREE.DoubleSide;
  addMesh(new THREE.CylinderGeometry(PIT + 0.15, PIT + 0.85, 2.75, 48, 1, true), wallMat, scene, [0, 1.38, 0]);
  addMesh(new THREE.TorusGeometry(PIT + 0.45, 0.26, 8, 48), rimMat, scene, [0, 2.78, 0], null, [Math.PI / 2, 0, 0]);

  const pilasterMat = stoneMaterial(THREE, 0x695646);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    addMesh(new THREE.BoxGeometry(1.15, 3.1, 0.72), pilasterMat, scene, [Math.sin(a) * (PIT + 0.1), 1.55, Math.cos(a) * (PIT + 0.1)], null, [0, a, 0]);
    const midA = a + Math.PI / 16;
    addMesh(new THREE.BoxGeometry(1.4, 0.48, 0.62), pilasterMat, scene, [Math.sin(midA) * (PIT + 0.42), 3.06, Math.cos(midA) * (PIT + 0.42)], null, [0, midA, 0]);
  }

  const archFrame = new THREE.Group();
  archFrame.position.set(0, 0, PIT + 0.1);
  for (const sx of [-2.4, 2.4]) {
    addMesh(new THREE.BoxGeometry(1.0, 4.4, 1.1), pilasterMat, archFrame, [sx, 2.2, 0]);
  }
  addMesh(new THREE.TorusGeometry(2.4, 0.48, 8, 20, Math.PI), pilasterMat, archFrame, [0, 4.1, 0]);
  scene.add(archFrame);

  addMesh(new THREE.CircleGeometry(56, 40), stdMat(0x28211a, 1, 0), scene, [0, -0.05, 0], null, [-Math.PI / 2, 0, 0]);
  buildBabylon(scene);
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
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x11172a);
  scene.fog = new THREE.Fog(0x161c32, 38, 96);
  const camera = new THREE.PerspectiveCamera(66, 1, 0.1, LEVEL.cameraFar + 30);
  camera.layers.enable(1);

  const hemi = new THREE.HemisphereLight(0x7480b2, 0x36271a, 0.72);
  const key = new THREE.DirectionalLight(0xc2b8da, 0.65);
  key.position.set(-5, 13, -4);
  const moon = new THREE.DirectionalLight(0xb0c6f8, 0.55);
  moon.position.set(-12, 20, 22);
  const fill = new THREE.PointLight(0xffaa4c, 5.8, 16, 1.8);
  fill.position.set(0, 3.6, -0.7);
  const beltLight = new THREE.PointLight(0xffc864, 3.4, 9.5, 1.8);
  scene.add(new THREE.AmbientLight(0x221d30, 0.28), hemi, key, moon, fill, beltLight);

  const moonGrp = new THREE.Group();
  moonGrp.position.set(5.6, 10.6, 39);
  addMesh(new THREE.SphereGeometry(1.75, 18, 14), new THREE.MeshBasicMaterial({ color: 0xfff4d4 }), moonGrp);
  addMesh(
    new THREE.PlaneGeometry(8.5, 8.5),
    new THREE.MeshBasicMaterial({
      map: radialTexture("rgba(255, 240, 198, 0.42)", "rgba(180, 206, 255, 0.14)", "rgba(0,0,0,0)"),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    moonGrp,
    [0, 0, -0.3]
  );
  scene.add(moonGrp);

  const starPos = new Float32Array(270);
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * TAU + (i % 7) * 0.13;
    const r = 34 + (i % 9) * 2.1;
    starPos[i * 3] = Math.sin(a) * r;
    starPos[i * 3 + 1] = 11 + (i % 11) * 1.45;
    starPos[i * 3 + 2] = Math.cos(a) * r;
  }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xfff8e6, size: 0.22 })));

  buildRoom(scene);

  const knight = new THREE.Group();
  scene.add(knight);
  const knightRig = mountKnightRig(THREE, knight);
  const sword = knightRig.swordGrp;
  const swordRest = sword.rotation.clone();
  const swordSwing = createSwordSwing(sword);

  const beltBeam = addMesh(
    new THREE.PlaneGeometry(6.8, 7.6),
    new THREE.MeshBasicMaterial({
      map: beltBeamTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    scene,
    [0, 0.036, 0],
    null,
    [-Math.PI / 2, 0, 0]
  );

  const daniel = makeDaniel();
  daniel.rotation.y = Math.PI;
  scene.add(daniel);

  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x050308, transparent: true, opacity: 0.56, depthWrite: false });
  const lions = LION_SPECS.map((spec, index) => {
    const mesh = makeLion(spec);
    const home = { x: Math.cos(spec.angle) * spec.dist, z: Math.sin(spec.angle) * spec.dist };
    mesh.position.set(home.x, 0, home.z);
    const shadow = addMesh(new THREE.CircleGeometry(1.18 * spec.bulk, 24), shadowMat, scene, [home.x, 0.03, home.z], null, [-Math.PI / 2, 0, 0]);
    scene.add(mesh);
    return {
      mesh,
      shadow,
      home,
      ox: 0,
      oz: 0,
      vx: 0,
      vz: 0,
      mode: "calm",
      swipe: 0,
      cool: index * 0.25,
      hit: false,
      recoil: 0,
      phase: index * 1.4,
      bulk: spec.bulk,
    };
  });

  const archer = new THREE.Group();
  const archerFallbackMat = stdMat(0x2d1b44, 0.8, 0.05, 0x3b185e, 0.45);
  addMesh(new THREE.CapsuleGeometry(0.24, 0.65, 5, 8), archerFallbackMat, archer, [0, 0.72, 0]);
  addMesh(new THREE.SphereGeometry(0.18, 10, 8), archerFallbackMat, archer, [0, 1.32, 0]);
  scene.add(archer);
  const attackOrigin = new THREE.Vector3();
  const aimPositions = new Float32Array(6);
  const aimGeo = new THREE.BufferGeometry();
  aimGeo.setAttribute("position", new THREE.BufferAttribute(aimPositions, 3));
  const aimMat = new THREE.LineBasicMaterial({ color: 0xff5a7a, transparent: true, opacity: 0.72 });
  const aimLine = new THREE.Line(aimGeo, aimMat);
  aimLine.visible = false;
  aimLine.frustumCulled = false;
  scene.add(aimLine);
  const arrowShaftMat = new THREE.MeshBasicMaterial({ color: 0xf4dfb4 });
  const arrowTipMat = new THREE.MeshBasicMaterial({ color: 0xff6b88 });
  const arrowUp = new THREE.Vector3(0, 1, 0);
  const arrows = [];
  let archerUp = true;
  let windup = null;
  let shotIn = 0.85;

  const fx = document.createElement("canvas");
  fx.id = "den-fx";
  fx.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;";
  canvas.insertAdjacentElement("afterend", fx);
  const pen = fx.getContext("2d");
  const proj = new THREE.Vector3();

  const wispGeo = new THREE.IcosahedronGeometry(0.42, 1);
  const coreGeo = new THREE.IcosahedronGeometry(0.22, 0);
  const eyeGeo = new THREE.SphereGeometry(0.055, 6, 5);
  const sparkGeo = new THREE.SphereGeometry(0.075, 5, 4);
  const wisps = [];
  const swings = [];
  const fades = [];
  const sparks = [];
  const torchFlames = [];

  const duration = readDuration();
  const breathDur = duration <= 12 ? 0.55 : 2;
  const waveLen = Math.max(4, (duration - breathDur * 2) / 3);

  let yaw = 0;
  let camYaw = 0;
  let camX = 0;
  let camZ = -CAM_BACK;
  let velX = 0;
  let velZ = 0;
  let kbX = 0;
  let kbZ = 0;
  let kbY = 0;
  let kbVy = 0;
  let shake = 0;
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
  /** @type {"story" | "fight" | "win" | "lose"} */
  let phase = "story";
  let viewMode = "story";

  const melee = attachShadowMelee(THREE, scene, LEVEL, {
    origin: () => ({ x: 0, z: 0 }),
    knight: () => ({ x: knight.position.x, z: knight.position.z, yaw }),
    blocks: (pos) => {
      const blocked = blocking && inFront(pos, SHIELD_REACH, SHIELD_ARC);
      if (blocked) {
        guardCount += 1;
        burst3d(knight.position.x + Math.sin(yaw) * 0.65, 1.05, knight.position.z + Math.cos(yaw) * 0.65, 0xffe49c, 8);
        shake = Math.max(shake, 0.08);
      }
      return blocked;
    },
    onLanded: () => {
      if (allowHarm) shadowWounds += 1;
    },
  });

  function burst3d(x, y, z, color, count = 7) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + (clock * 3.1) % TAU;
      const spd = 1.6 + (i % 3) * 0.9;
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, depthWrite: false });
      const m = new THREE.Mesh(sparkGeo, mat);
      m.position.set(x, y, z);
      scene.add(m);
      sparks.push({
        mesh: m,
        mat,
        vx: Math.cos(a) * spd,
        vy: 1.8 + (i % 4) * 0.75,
        vz: Math.sin(a) * spd,
        life: 0.42,
        max: 0.42,
      });
    }
  }

  function tickSparks(dt) {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      s.vy -= GRAVITY * 0.55 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y = Math.max(0.05, s.mesh.position.y + s.vy * dt);
      s.mesh.position.z += s.vz * dt;
      const u = Math.max(0, s.life / s.max);
      s.mat.opacity = u;
      s.mesh.scale.setScalar(0.35 + u * 0.9);
      if (s.life > 0) continue;
      scene.remove(s.mesh);
      s.mat.dispose();
      sparks.splice(i, 1);
    }
  }

  function inFront(pos, reach, arc) {
    const dx = pos.x - knight.position.x;
    const dz = pos.z - knight.position.z;
    if (Math.hypot(dx, dz) > reach) return false;
    return Math.abs(angDiff(Math.atan2(dx, dz), yaw)) <= arc;
  }

  function waveDirection(w) {
    return (LEVEL.waveStartDeg * Math.PI) / 180 + ((w - 1) * LEVEL.waveRotateDeg * Math.PI) / 180;
  }

  function spawnAngle(slot, count) {
    const center = waveDirection(wave);
    const arc = (LEVEL.waveArcDeg * Math.PI) / 180;
    if (count <= 1) return center;
    return center - arc / 2 + endpointSlot(slot, count) * (arc / (count - 1));
  }

  function ringRadius() {
    const box = LEVEL.bounds;
    const clear = Math.min(-box.minX, box.maxX, -box.minZ, box.maxZ) - 1.4;
    return duration <= 12 ? Math.min(8.8, clear) : clear;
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
    if (wisps.filter((w) => w.alive).length >= (duration <= 12 ? 4 : 5)) return;
    const angle = spawnAngle(spawned, waveBudget());
    const radius = ringRadius();
    const pos = new THREE.Vector3(Math.sin(angle) * radius, 0.78, Math.cos(angle) * radius);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1a1026,
      emissive: 0x140822,
      roughness: 0.9,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(wispGeo, mat);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x6b3a98,
      emissive: 0x3b1866,
      roughness: 0.5,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    });
    mesh.add(new THREE.Mesh(coreGeo, coreMat));
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff9b48, transparent: true, opacity: 0.45, depthWrite: false });
    addMesh(eyeGeo, eyeMat, mesh, [-0.12, 0.08, 0.34]);
    addMesh(eyeGeo, eyeMat, mesh, [0.12, 0.08, 0.34]);
    mesh.scale.setScalar(1.25);
    mesh.position.copy(pos);
    scene.add(mesh);
    wisps.push({ alive: true, pos, mesh, mat, coreMat, eyeMat, phase: spawned * 1.1 });
    spawned += 1;
  }

  function litAmount(pos) {
    const dx = pos.x - knight.position.x;
    const dz = pos.z - knight.position.z;
    const ahead = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    if (ahead <= 0.05) return 0;
    const aim = Math.abs(angDiff(Math.atan2(dx, dz), yaw));
    return smoothstep(BELT_ANGLE + 0.22, BELT_ANGLE * 0.28, aim) * smoothstep(9.5, 2.2, Math.hypot(dx, dz));
  }

  function cutWisps() {
    let felled = 0;
    for (const wisp of wisps) {
      if (!wisp.alive || !inFront(wisp.pos, REACH, 1.08)) continue;
      wisp.alive = false;
      felled += 1;
      burst3d(wisp.pos.x, wisp.pos.y, wisp.pos.z, 0xc792ff, 8);
    }
    return felled;
  }

  function moveWisps(dt, harm) {
    const speed = duration <= 12 ? 1.25 : 1.32 + wave * 0.12;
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
        wisp.pos.x += (ax / ad) * 3.4 * dt;
        wisp.pos.z += (az / ad) * 3.4 * dt;
      } else {
        wisp.pos.x += (tx / dist) * speed * dt;
        wisp.pos.z += (tz / dist) * speed * dt;
        if (dist < 1.1 && harm) {
          wisp.alive = false;
          danielHits += 1;
        }
      }
      wisp.mesh.position.set(wisp.pos.x, 0.78 + Math.sin(clock * 4.2 + wisp.phase) * 0.14, wisp.pos.z);
      wisp.mesh.rotation.y = Math.atan2(tx, tz);
      const lit = litAmount(wisp.pos);
      wisp.mat.opacity = 0.22 + 0.76 * lit;
      wisp.mat.color.setRGB(0.1 + 0.42 * lit, 0.06 + 0.12 * lit, 0.14 + 0.4 * lit);
      wisp.mat.emissive.setRGB(0.06 + 0.44 * lit, 0.02 + 0.1 * lit, 0.1 + 0.52 * lit);
      wisp.coreMat.opacity = 0.14 + 0.86 * lit;
      wisp.eyeMat.opacity = 0.4 + 0.6 * lit;
    }
    for (let i = wisps.length - 1; i >= 0; i -= 1) {
      if (wisps[i].alive) continue;
      retire(wisps[i].mesh, 0x9b66e8);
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
    if (spawned < budget && waveElapsed >= spawned * (waveLen / (budget + 0.15))) spawnWisp();
    if (waveElapsed < waveLen) return;
    wave = wave >= 3 ? 1 : wave + 1;
    dropSpirits(wave);
    placeArcher(wave);
    breathLeft = breathDur;
    waveElapsed = 0;
    spawned = 0;
  }

  function placeArcher(w) {
    const angle = -0.58 - (w - 1) * 0.45;
    const dist = 7.9;
    const x = Math.sin(angle) * dist;
    const z = Math.cos(angle) * dist;
    archer.position.set(x, 0, z);
    archer.visible = true;
    attackOrigin.set(x - Math.sin(angle) * 0.55, 1.18, z - Math.cos(angle) * 0.55);
    archer.rotation.y = Math.atan2(-x, -z);
    archerUp = true;
    windup = null;
    aimLine.visible = false;
  }

  function clearWindup() {
    windup = null;
    aimLine.visible = false;
  }

  function startWindup() {
    if (!archerUp || windup || phase !== "fight") return;
    windup = { left: LEVEL.archerWindupSec, aim: { x: 0, z: 0, y: 0.9 } };
    aimLine.visible = true;
  }

  function releaseArrow() {
    const shot = windup;
    clearWindup();
    if (!shot || !archerUp || phase !== "fight") return;
    const origin = attackOrigin.clone();
    const aim = new THREE.Vector3(shot.aim.x, shot.aim.y, shot.aim.z).sub(origin);
    if (aim.length() < 0.2) return;
    const vel = aim.normalize().multiplyScalar(duration <= 12 ? 2.2 : 2.75);
    const mesh = new THREE.Group();
    addMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.92, 6), arrowShaftMat, mesh);
    addMesh(new THREE.ConeGeometry(0.13, 0.34, 7), arrowTipMat, mesh, [0, 0.56, 0]);
    addMesh(new THREE.BoxGeometry(0.24, 0.16, 0.03), arrowTipMat, mesh, [0, -0.38, 0]);
    mesh.position.copy(origin);
    mesh.quaternion.setFromUnitVectors(arrowUp, vel.clone().normalize());
    scene.add(mesh);
    arrows.push({ pos: origin.clone(), vel, mesh });
    shotIn = duration <= 12 ? 4.8 : 6.4;
  }

  function tickArcher(dt, harm) {
    if (!harm) return 0;
    if (windup) {
      windup.left -= dt;
      aimPositions[0] = archer.position.x;
      aimPositions[1] = 1.24;
      aimPositions[2] = archer.position.z;
      aimPositions[3] = windup.aim.x;
      aimPositions[4] = windup.aim.y;
      aimPositions[5] = windup.aim.z;
      aimGeo.attributes.position.needsUpdate = true;
      aimMat.opacity = 0.35 + 0.45 * Math.abs(Math.sin(clock * 14));
      if (windup.left <= 0) releaseArrow();
    } else if (archerUp) {
      shotIn -= dt;
      if (shotIn <= 0) startWindup();
    }
    let arrowHits = 0;
    for (let i = arrows.length - 1; i >= 0; i -= 1) {
      const arrow = arrows[i];
      arrow.pos.addScaledVector(arrow.vel, dt);
      arrow.mesh.position.copy(arrow.pos);
      const blocked = blocking && inFront(arrow.pos, SHIELD_REACH, SHIELD_ARC);
      const hit = Math.hypot(arrow.pos.x, arrow.pos.z) < 0.95;
      const far = arrow.pos.length() > LEVEL.arenaRadius + 4;
      if (!blocked && !hit && !far) continue;
      if (blocked) {
        guardCount += 1;
        burst3d(arrow.pos.x, arrow.pos.y, arrow.pos.z, 0xffe49c, 6);
      } else if (hit && harm) arrowHits += 1;
      scene.remove(arrow.mesh);
      arrows.splice(i, 1);
    }
    return arrowHits;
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
    kbX = 0;
    kbZ = 0;
    kbY = 0;
    kbVy = 0;
    shake = 0;
    slash = 0;
    blocking = false;
    vitals = 100;
    phase = "fight";
    wave = 1;
    waveElapsed = 0;
    spawned = 0;
    breathLeft = 0;
    swings.length = 0;
    knight.position.set(0, 0, -3.55);
    knight.rotation.set(0, 0, 0);
    sword.rotation.copy(swordRest);
    sword.userData.swingGlow = 0;
    sword.userData.swingPhase = 0;
    camX = knight.position.x - Math.sin(yaw) * CAM_BACK;
    camZ = knight.position.z - Math.cos(yaw) * CAM_BACK;
    placeCamera(1);
    for (const arrow of arrows) scene.remove(arrow.mesh);
    arrows.length = 0;
    shotIn = 0.85;
    placeArcher(1);
    for (const lion of lions) {
      lion.ox = 0;
      lion.oz = 0;
      lion.vx = 0;
      lion.vz = 0;
      lion.mode = "calm";
      lion.swipe = 0;
      lion.cool = 0;
      lion.hit = false;
      lion.recoil = 0;
      lion.mesh.userData.pushed = false;
      lion.mesh.position.set(lion.home.x, 0, lion.home.z);
      lion.shadow.position.set(lion.home.x, 0.03, lion.home.z);
      lion.mesh.rotation.set(0, Math.atan2(-lion.home.x, -3.55 - lion.home.z), 0);
    }
    clearWisps();
    melee.clear();
    dropSpirits(1);
  }

  function dropSpirits(nextWave) {
    const before = melee.spirits.map((s) => s.mesh);
    melee.spawn(nextWave);
    const after = new Set(melee.spirits.map((s) => s.mesh));
    for (const mesh of before) {
      if (!after.has(mesh)) retire(mesh, 0x9b66e8);
    }
  }

  function retire(mesh, sparkColor) {
    scene.add(mesh);
    if (sparkColor) burst3d(mesh.position.x, 0.95, mesh.position.z, sparkColor, 10);
    mesh.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      const cloned = list.map((mat) => {
        const next = mat.clone();
        next.transparent = true;
        next.opacity = 1;
        next.depthWrite = false;
        return next;
      });
      obj.material = Array.isArray(obj.material) ? cloned : cloned[0];
    });
    fades.push({ mesh, life: 0.56, max: 0.56 });
  }

  function tickFades(dt) {
    for (let i = fades.length - 1; i >= 0; i--) {
      const fade = fades[i];
      fade.life -= dt;
      const u = Math.max(0, fade.life / fade.max);
      fade.mesh.position.y += dt * 0.65;
      fade.mesh.rotation.y += dt * 2.2;
      fade.mesh.scale.multiplyScalar(1 - dt * 0.72);
      fade.mesh.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of list) mat.opacity = u * u;
      });
      if (fade.life > 0) continue;
      scene.remove(fade.mesh);
      fades.splice(i, 1);
    }
  }

  function poseLion(lion, wind, lunge) {
    const rig = lion.mesh.userData.rig;
    const breath = Math.sin(clock * 1.9 + lion.phase);
    const step = Math.sin(clock * 2.2 + lion.phase) * (1 - Math.max(wind, lunge));
    rig.body.position.y = -wind * 0.14 + Math.sin(clock * 1.9 + lion.phase) * 0.015;
    rig.body.rotation.x = -wind * 0.22 + lunge * 0.24 - lion.recoil * 0.28;
    rig.body.scale.set(1 + breath * 0.02 + wind * 0.05, 1 + breath * 0.035 - wind * 0.06, 1);
    rig.head.rotation.y = Math.sin(clock * 1.1 + lion.phase) * 0.12 + Math.sin(lion.recoil * 22) * lion.recoil * 0.35;
    rig.head.rotation.x = -wind * 0.2 + lunge * 0.18;
    rig.legs[0].rotation.x = -wind * 1.38 + lunge * 1.05 + step * 0.12;
    rig.legs[0].userData.knee.rotation.x = wind * 0.85 + Math.max(0, lunge) * 0.25;
    rig.legs[1].rotation.x = wind * 0.25 - lunge * 0.35 - step * 0.12;
    rig.legs[2].rotation.x = wind * 0.35 - lunge * 0.45 - step * 0.1;
    rig.legs[3].rotation.x = wind * 0.35 - lunge * 0.45 + step * 0.1;
    rig.tail.rotation.y = Math.sin(clock * 2.3 + lion.phase) * 0.42;
    rig.tail.rotation.z = Math.sin(clock * 1.7 + lion.phase) * 0.16;
    rig.telegraphMat.opacity = wind > 0.05 ? 0.25 + wind * 0.55 : 0;
    const ringScale = 0.85 + wind * 0.35;
    rig.telegraph.scale.set(ringScale, ringScale, 1);
  }

  function poseDaniel() {
    const rig = daniel.userData.rig;
    const breath = Math.sin(clock * 1.5);
    rig.chest.scale.y = 1 + breath * 0.025;
    const praise = phase === "win" ? 1 : 0;
    rig.arms.rotation.x += ((praise ? -0.95 : breath * 0.06) - rig.arms.rotation.x) * Math.min(1, lastDt * 5);
    rig.head.rotation.x = (praise ? -0.22 : -0.06) + breath * 0.04;
    const toKnight = Math.atan2(knight.position.x, knight.position.z);
    const delta = angDiff(toKnight, Math.PI);
    daniel.rotation.y = Math.PI + Math.max(-0.42, Math.min(0.42, delta * 0.45));
  }

  function poseKnight(dt, moving) {
    knight.position.y = kbY;
    const params = new URLSearchParams(location.search);
    const pose = params.get("pose") || "";
    const shot = params.get("shot") === "1";
    knightRig.update(dt, {
      moving: shot ? pose === "walk" || pose === "wind" || pose === "strike" : moving,
      blocking: shot ? pose === "block" : blocking,
      hp: vitals,
      downed: phase === "lose",
      phase: shot ? (pose === "walk" ? 1.65 : 0.4) : null,
    });
    if (shot && (pose === "wind" || pose === "strike") && !swordSwing.active) {
      swordSwing.start();
      swordSwing.tick(pose === "wind" ? 0.1 : 0.2);
    }
  }

  function pushOffLions(x, z) {
    let nx = x;
    let nz = z;
    for (const lion of lions) {
      const dx = nx - lion.mesh.position.x;
      const dz = nz - lion.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      const min = 0.96 * lion.bulk + KNIGHT_R;
      if (dist < min) {
        const scale = min / (dist || 1);
        nx = lion.mesh.position.x + dx * scale;
        nz = lion.mesh.position.z + dz * scale;
      }
    }
    return keepKnightOut(nx, nz);
  }

  function shoveKnight(nx, nz, power) {
    kbX += nx * power;
    kbZ += nz * power;
    kbVy = Math.max(kbVy, 3.6);
    shake = Math.max(shake, 0.14);
  }

  function step(dt, input, options) {
    clock += dt;
    lastDt = dt;
    allowHarm = options.harm && phase === "fight";
    shadowWounds = 0;
    guardCount = 0;
    let kills = 0;
    blocking = input.block && phase === "fight";
    if (slash > 0) slash = Math.max(0, slash - dt);
    if (shake > 0) shake = Math.max(0, shake - dt);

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
      yaw += angDiff(Math.atan2(mx, mz), yaw) * (1 - Math.exp(-dt * 6.2));
    }
    const blend = 1 - Math.exp(-dt * (thrust > 0.001 ? 17.8 : 21));
    velX += (tx - velX) * blend;
    velZ += (tz - velZ) * blend;
    if (thrust <= 0.001 && velX * velX + velZ * velZ < 0.0004) {
      velX = 0;
      velZ = 0;
    }

    const kbDamp = Math.exp(-dt * 8.5);
    kbX *= kbDamp;
    kbZ *= kbDamp;
    if (kbY > 0 || kbVy !== 0) {
      kbY += kbVy * dt;
      kbVy -= GRAVITY * dt;
      if (kbY <= 0) {
        kbY = 0;
        kbVy = 0;
      }
    }

    const moving = velX * velX + velZ * velZ > 0.0004 && phase === "fight";
    if (phase === "fight") {
      const next = pushOffLions(knight.position.x + (velX + kbX) * dt, knight.position.z + (velZ + kbZ) * dt);
      knight.position.x = next.x;
      knight.position.z = next.z;
    }

    if (input.strike && phase === "fight") {
      swordSwing.start();
      slash = 0.32;
      swings.push({ x: knight.position.x, z: knight.position.z, yaw, life: 0.34 });
      kills += cutWisps();
      const aliveBefore = melee.spirits.filter((s) => s.alive).length;
      melee.cut();
      const cutCount = Math.max(0, aliveBefore - melee.spirits.filter((s) => s.alive).length);
      if (cutCount > 0) {
        kills += cutCount;
        shake = Math.max(shake, 0.08);
      }
      if (archerUp && inFront(archer.position, REACH, 1.08)) {
        archerUp = false;
        archer.visible = false;
        clearWindup();
        kills += 1;
        burst3d(archer.position.x, 1.0, archer.position.z, 0xc792ff, 12);
        shake = Math.max(shake, 0.08);
      }
    }

    swordSwing.tick(dt);
    knight.rotation.y = yaw;
    poseKnight(dt, moving);
    poseDaniel();

    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    beltLight.position.set(knight.position.x + fx * 1.4, 0.85, knight.position.z + fz * 1.4);
    beltBeam.position.set(knight.position.x + fx * 3.1, 0.036, knight.position.z + fz * 3.1);
    beltBeam.rotation.z = yaw;

    if (archer.userData.actor && archerUp) {
      archer.userData.actor.play(windup ? "1H_Ranged_Aiming" : "Idle", 0.15);
      archer.userData.actor.tick(dt);
    }

    let lionWounds = 0;
    let blocks = 0;
    const kx = knight.position.x;
    const kz = knight.position.z;
    const swordHot = slash > 0.08 && slash < 0.26;
    const params = new URLSearchParams(location.search);
    const shotSwipe = params.get("shot") === "1" && params.get("pose") === "swipe";

    for (const lion of lions) {
      lion.vx *= Math.exp(-dt * 7.5);
      lion.vz *= Math.exp(-dt * 7.5);
      lion.ox = (lion.ox + lion.vx * dt) * Math.exp(-dt * 1.6);
      lion.oz = (lion.oz + lion.vz * dt) * Math.exp(-dt * 1.6);
      if (lion.cool > 0) lion.cool -= dt;
      if (lion.recoil > 0) lion.recoil = Math.max(0, lion.recoil - dt * 2.6);

      const hx = lion.home.x + lion.ox;
      const hz = lion.home.z + lion.oz;
      const body = 0.96 * lion.bulk + KNIGHT_R;

      if (lion.mode === "calm" && phase === "fight" && lion.cool <= 0) {
        if (Math.hypot(kx - hx, kz - hz) < body + 0.65) {
          lion.mode = "swipe";
          lion.swipe = 0;
          lion.hit = false;
        }
      }

      let wind = 0;
      let lunge = 0;
      let hop = 0;
      if (lion.mode === "swipe") {
        lion.swipe += dt;
        if (lion.swipe < 0.22) {
          wind = smoothstep(0, 0.22, lion.swipe);
        } else if (lion.swipe < 0.46) {
          const u = (lion.swipe - 0.22) / 0.24;
          lunge = Math.sin(u * Math.PI);
          hop = 4 * 0.28 * u * (1 - u);
        } else if (lion.swipe >= 0.72) {
          lion.mode = "calm";
          lion.cool = 0.95;
        }
      }
      if (shotSwipe && lion === lions[0]) lunge = 0.9;

      const toKnight = Math.hypot(kx - hx, kz - hz) || 1;
      const dirX = (kx - hx) / toKnight;
      const dirZ = (kz - hz) / toKnight;
      const shift = lunge * 1.0 - wind * 0.22;
      let px = hx + dirX * shift;
      let pz = hz + dirZ * shift;
      const fromCenter = Math.hypot(px, pz) || 1;
      const inner = DANIEL_KEEP + 1.35;
      if (fromCenter < inner) {
        px *= inner / fromCenter;
        pz *= inner / fromCenter;
      }
      lion.mesh.position.set(px, hop, pz);
      lion.shadow.position.set(px, 0.03, pz);
      const shadowScale = 1 - hop * 0.45;
      lion.shadow.scale.set(shadowScale, shadowScale, 1);
      lion.mesh.rotation.y = Math.atan2(kx - px, kz - pz);

      if (lion.mode === "swipe" && !lion.hit && lion.swipe > 0.3) {
        lion.hit = true;
        const dist = Math.hypot(kx - px, kz - pz);
        if (dist < body + 0.45) {
          const aimX = px - kx;
          const aimZ = pz - kz;
          const len = Math.hypot(aimX, aimZ) || 1;
          const dot = (aimX / len) * fx + (aimZ / len) * fz;
          if (blocking && dot > 0.22) {
            blocks += 1;
            lion.vx -= (aimX / len) * 2.4;
            lion.vz -= (aimZ / len) * 2.4;
            burst3d(kx + fx * 0.7, 1.0, kz + fz * 0.7, 0xffe49c, 8);
            shake = Math.max(shake, 0.09);
          } else if (options.harm) {
            lionWounds += 1;
            shoveKnight(-aimX / len, -aimZ / len, 6.2);
          }
        }
      }

      poseLion(lion, wind, lunge);

      if (swordHot && phase === "fight") {
        const dx = px - kx;
        const dz = pz - kz;
        const dist = Math.hypot(dx, dz);
        const dot = dist > 0.001 ? (dx / dist) * fx + (dz / dist) * fz : 0;
        if (dist < LION_REACH + lion.bulk * 0.35 && dot > 0.42 && !lion.mesh.userData.pushed) {
          lion.mesh.userData.pushed = true;
          const away = dist || 1;
          lion.vx += (dx / away) * 5.2;
          lion.vz += (dz / away) * 5.2;
          lion.recoil = 1;
          burst3d(px - (dx / away) * 0.4, 0.85, pz - (dz / away) * 0.4, 0xe8c78a, 6);
        }
      }
      if (!swordHot) lion.mesh.userData.pushed = false;
    }

    for (let i = 0; i < lions.length; i += 1) {
      for (let j = i + 1; j < lions.length; j += 1) {
        const a = lions[i].mesh.position;
        const b = lions[j].mesh.position;
        const dx = a.x - b.x;
        const dz = a.z - b.z;
        const dist = Math.hypot(dx, dz);
        const gap = 2.05;
        if (dist >= gap) continue;
        const push = ((gap - dist) / (dist || 1)) * 0.5;
        a.x += dx * push;
        a.z += dz * push;
        b.x -= dx * push;
        b.z -= dz * push;
        lions[i].shadow.position.set(a.x, 0.03, a.z);
        lions[j].shadow.position.set(b.x, 0.03, b.z);
      }
    }

    let danielHits = 0;
    let arrowHits = 0;
    if (phase === "fight") {
      tickWaves(dt, options.harm);
      danielHits = moveWisps(dt, options.harm);
      arrowHits = tickArcher(dt, options.harm);
      melee.update(dt);
      if (shadowWounds > 0 && options.harm) {
        let nx = -fx;
        let nz = -fz;
        let best = 99;
        for (const spirit of melee.spirits) {
          const dx = knight.position.x - spirit.pos.x;
          const dz = knight.position.z - spirit.pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist < best) {
            best = dist;
            nx = dx / (dist || 1);
            nz = dz / (dist || 1);
          }
        }
        shoveKnight(nx, nz, 5.2);
      }
    }

    tickFades(dt);
    tickSparks(dt);
    for (let i = swings.length - 1; i >= 0; i -= 1) {
      swings[i].life -= dt;
      if (swings[i].life <= 0) swings.splice(i, 1);
    }

    const hurt = lionWounds + shadowWounds + danielHits + arrowHits;
    if (hurt > 0) vitals = Math.max(0, vitals - hurt);
    return { lionWounds, shadowWounds, blocks: blocks + guardCount, danielHits, arrowHits, kills };
  }

  function setPhase(next) {
    switch (next) {
      case "fight":
      case "win":
      case "lose":
        phase = next;
        viewMode = "game";
        return;
      case "story":
        phase = next;
        viewMode = "story";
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
    camYaw += angDiff(yaw, camYaw) * (1 - Math.exp(-dt * 1.65));
    const fx = Math.sin(camYaw);
    const fz = Math.cos(camYaw);
    const tx = knight.position.x - fx * CAM_BACK;
    const tz = knight.position.z - fz * CAM_BACK;
    const follow = 1 - Math.exp(-dt * 6);
    camX += (tx - camX) * follow;
    camZ += (tz - camZ) * follow;
    const jitterX = shake > 0 ? Math.sin(clock * 58) * shake * 0.45 : 0;
    const jitterY = shake > 0 ? Math.cos(clock * 64) * shake * 0.35 : 0;
    camera.position.set(camX + jitterX, CAM_HEIGHT + jitterY, camZ);
    camera.lookAt(knight.position.x + fx * 5.1, 1.38, knight.position.z + fz * 5.1);

    if (viewMode === "story") {
      camera.position.set(2.4, 2.1, -5.2);
      camera.lookAt(0, 1.05, 0.5);
      return;
    }
    const params = new URLSearchParams(location.search);
    if (params.get("shot") !== "1" || params.get("cam") === "game") return;
    const poseName = params.get("pose") || "walk";
    if (poseName === "city") {
      camera.position.set(0, 4.2, 12);
      camera.lookAt(0, 3.8, 30);
    } else if (poseName === "daniel") {
      camera.position.set(0.35, 1.45, -1.85);
      camera.lookAt(0, 1.08, 0);
    } else if (poseName === "lion" || poseName === "swipe") {
      const lion = lions[1];
      const ly = lion.mesh.rotation.y;
      camera.position.set(lion.mesh.position.x + Math.sin(ly) * 2.9 + Math.cos(ly) * 1.1, 1.35, lion.mesh.position.z + Math.cos(ly) * 2.9 - Math.sin(ly) * 1.1);
      camera.lookAt(lion.mesh.position.x, 0.9, lion.mesh.position.z);
    }
  }

  function project(pos) {
    proj.set(pos.x, pos.y, pos.z).project(camera);
    const w = fx.clientWidth || fx.width;
    const h = fx.clientHeight || fx.height;
    return { sx: (proj.x * 0.5 + 0.5) * w, sy: (-proj.y * 0.5 + 0.5) * h, behind: proj.z > 1 };
  }

  function strokeSwing(swing, width, style) {
    pen.lineWidth = width;
    pen.strokeStyle = style;
    pen.beginPath();
    let started = false;
    for (let i = 0; i <= 16; i += 1) {
      const ang = -0.95 + (1.9 * i) / 16;
      const p = project({ x: swing.x + Math.sin(swing.yaw + ang) * 1.65, y: 1.08, z: swing.z + Math.cos(swing.yaw + ang) * 1.65 });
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
      const fade = swing.life / 0.34;
      strokeSwing(swing, 15, "rgba(220, 148, 48, " + 0.55 * fade + ")");
      strokeSwing(swing, 6, "rgba(255, 245, 212, " + fade + ")");
    }
  }

  function render() {
    placeCamera(lastDt);
    if (phase === "win") {
      hemi.intensity = THREE.MathUtils.lerp(hemi.intensity, 1.55, 0.04);
      hemi.color.lerp(new THREE.Color(0xffe0ad), 0.04);
      scene.background.lerp(new THREE.Color(0x3a2d36), 0.03);
      scene.fog.color.lerp(new THREE.Color(0x7c5c46), 0.04);
    }
    fill.intensity = 5.6 + Math.sin(clock * 11) * 0.6 + Math.sin(clock * 23) * 0.25;
    for (let i = 0; i < torchFlames.length; i++) {
      const s = 0.88 + Math.sin(clock * 13 + i * 1.7) * 0.16;
      torchFlames[i].scale.set(s, 0.9 + Math.cos(clock * 17 + i) * 0.22, s);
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
      wisps: wisps.filter((w) => w.alive).length,
      archer: { x: archer.position.x, z: archer.position.z, up: archerUp, aiming: aimLine.visible },
      arrows: arrows.length,
      swings: swings.length,
      lions: lions.map((l) => ({ mode: l.mode, x: l.mesh.position.x, z: l.mesh.position.z })),
    };
  }

  function lookStory() {
    viewMode = "story";
    phase = "story";
  }

  function tintShadowActor(model, colorHex, emissiveHex) {
    const tint = new THREE.Color(colorHex);
    const glow = new THREE.Color(emissiveHex);
    model.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      const next = list.map((mat) => {
        const m = mat.clone();
        if (m.color) m.color.lerp(tint, 0.78);
        if (m.emissive) {
          m.emissive.copy(glow);
          m.emissiveIntensity = 0.55;
        }
        return m;
      });
      obj.material = Array.isArray(obj.material) ? next : next[0];
    });
  }

  function addProp(gltf, x, y, z, scale, yawRot) {
    const model = gltf.scene.clone(true);
    model.position.set(x, y, z);
    model.scale.setScalar(scale);
    model.rotation.y = yawRot || 0;
    scene.add(model);
  }

  async function dressDen() {
    const keys = ["hood", "rockA", "rockC", "column", "torch"];
    const gltf = {};
    await Promise.all(keys.map(async (key) => { gltf[key] = await loadGltf(PACK[key]); }));

    archer.traverse((obj) => { if (obj.isMesh) obj.visible = false; });
    const archerActor = createActor(THREE, gltf.hood, { scale: 0.6, y: 0.06 });
    tintShadowActor(archerActor.model, 0x231736, 0x421a66);
    archer.add(archerActor.model);
    archer.userData.actor = archerActor;

    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc65c });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + Math.PI / 8;
      const cx = Math.sin(a) * 20.6;
      const cz = Math.cos(a) * 20.6;
      addProp(gltf.column, cx, 0, cz, 1.45, a);
      addProp(gltf.torch, Math.sin(a) * 19.6, 1.65, Math.cos(a) * 19.6, 1.15, a);
      const flame = addMesh(new THREE.SphereGeometry(0.18, 8, 6), flameMat, scene, [Math.sin(a) * 19.6, 2.38, Math.cos(a) * 19.6]);
      torchFlames.push(flame);
      addProp(i % 2 ? gltf.rockC : gltf.rockA, Math.sin(a + 0.25) * 17.6, 0, Math.cos(a + 0.25) * 17.6, 5.2, a);
    }
  }

  reset();
  dressDen();

  return { resize, reset, step, render, setPhase, lookStory, snapshot };
}
