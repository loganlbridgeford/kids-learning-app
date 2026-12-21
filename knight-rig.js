import { mountEnemy } from "./pack.js";
import { bladeTip } from "./bible/enemy-model.js";
import { CAST, METER } from "./bible/enemy-registry.js";
import BOUNDS from "./bible/enemy-bounds.json" with { type: "json" };
import { SWING_DUR, SWING_IMPACT, swingElapsed } from "./strike-feel.js";

const KNIGHT = "knight_v5g";
// den3d's ground speed for the run clip at rate 1, in GLB meters per second.
const RUN_SPEED = 1.97;
const BLOCK_HOLD = 0.46;
const BLOCK_RATE = 1.45;
const ATTACK_FROM = 0.25;
const ATTACK_CLIP = BOUNDS[KNIGHT].clips[CAST[KNIGHT].clips.attack];
const ATTACK_END = ATTACK_CLIP.duration - 0.16;

function attackTime(elapsed) {
  const strike = ATTACK_CLIP.strike;
  if (elapsed <= SWING_IMPACT) return ATTACK_FROM + ((strike - ATTACK_FROM) * elapsed) / SWING_IMPACT;
  return strike + ((ATTACK_END - strike) * (elapsed - SWING_IMPACT)) / (SWING_DUR - SWING_IMPACT);
}

const CARRY_X = -0.14;
const CARRY_Y = 0.08;
const CARRY_Z = -0.28;

function makeTex(THREE, w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function faceTex(THREE) {
  return makeTex(THREE, 512, 256, (g, w, h) => {
    g.fillStyle = "#f2c6a0";
    g.fillRect(0, 0, w, h);
    const cheek = (cx) => {
      const rg = g.createRadialGradient(cx, 152, 4, cx, 152, 26);
      rg.addColorStop(0, "rgba(232,126,110,0.34)");
      rg.addColorStop(1, "rgba(232,126,110,0)");
      g.fillStyle = rg;
      g.beginPath();
      g.arc(cx, 152, 26, 0, Math.PI * 2);
      g.fill();
    };
    cheek(208);
    cheek(304);

    const eye = (cx, dir) => {
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.ellipse(cx, 130, 19, 22, 0, 0, Math.PI * 2);
      g.fill();

      const ig = g.createLinearGradient(cx, 112, cx, 150);
      ig.addColorStop(0, "#103066");
      ig.addColorStop(0.55, "#2668c4");
      ig.addColorStop(1, "#5ca8f8");
      g.fillStyle = ig;
      g.beginPath();
      g.ellipse(cx + dir * 1.5, 132, 13.5, 17, 0, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = "#0b1a36";
      g.beginPath();
      g.ellipse(cx + dir * 1.5, 132, 7.5, 10, 0, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(cx - 4.5, 124, 4.8, 0, Math.PI * 2);
      g.arc(cx + 5.5, 138, 2.2, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = "#1b1d28";
      g.lineWidth = 4.2;
      g.lineCap = "round";
      g.beginPath();
      g.arc(cx, 130, 19.5, Math.PI * 1.12, Math.PI * 1.88);
      g.stroke();

      g.strokeStyle = "#4b382a";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(cx - dir * 20, 102);
      g.quadraticCurveTo(cx, 99, cx + dir * 18, 108);
      g.stroke();
    };
    eye(222, 1);
    eye(290, -1);

    g.fillStyle = "#d99f76";
    g.beginPath();
    g.ellipse(256, 148, 4, 2.5, 0, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = "#9c6244";
    g.lineWidth = 3.2;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(244, 166);
    g.quadraticCurveTo(256, 170, 268, 166);
    g.stroke();
  });
}

function hairTex(THREE) {
  return makeTex(THREE, 256, 256, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#e2eaf3");
    bg.addColorStop(0.5, "#c1cddb");
    bg.addColorStop(1, "#8c99ac");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      const x = (i / 42) * w;
      g.strokeStyle = i % 2 ? "rgba(255,255,255,0.22)" : "rgba(64,78,98,0.18)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, 0);
      g.quadraticCurveTo(x + (i % 3 - 1) * 14, h * 0.5, x + 6, h);
      g.stroke();
    }
  });
}

function tabardTex(THREE) {
  return makeTex(THREE, 128, 192, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, "#163d86");
    bg.addColorStop(0.5, "#2458b2");
    bg.addColorStop(1, "#163d86");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e2b54e";
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(6, 0);
    g.lineTo(6, h * 0.72);
    g.lineTo(w / 2, h - 8);
    g.lineTo(w - 6, h * 0.72);
    g.lineTo(w - 6, 0);
    g.stroke();
  });
}

function capeTex(THREE) {
  return makeTex(THREE, 128, 256, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, "#153b82");
    bg.addColorStop(0.28, "#2256b0");
    bg.addColorStop(0.5, "#19438f");
    bg.addColorStop(0.75, "#245ab8");
    bg.addColorStop(1, "#143778");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#d9ab4c";
    g.fillRect(0, 0, 12, h);
    g.fillRect(w - 12, 0, 12, h);
    g.fillRect(0, h - 18, w, 18);
    g.fillStyle = "#f4d888";
    g.fillRect(10, 0, 3, h - 15);
    g.fillRect(w - 13, 0, 3, h - 15);
    g.fillRect(10, h - 18, w - 20, 3);
  });
}

function shieldTex(THREE) {
  return makeTex(THREE, 256, 320, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#2a64c2");
    bg.addColorStop(0.5, "#1b4a98");
    bg.addColorStop(1, "#11316b");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = "#d9ab4c";
    g.lineWidth = 18;
    g.strokeRect(10, 10, w - 20, h - 20);

    const cx = w / 2;
    const cy = h * 0.46;
    const star = (rx, ry, fill, stroke, lw) => {
      g.beginPath();
      g.moveTo(cx, cy - ry);
      g.quadraticCurveTo(cx + rx * 0.16, cy - ry * 0.16, cx + rx, cy);
      g.quadraticCurveTo(cx + rx * 0.16, cy + ry * 0.16, cx, cy + ry);
      g.quadraticCurveTo(cx - rx * 0.16, cy + ry * 0.16, cx - rx, cy);
      g.quadraticCurveTo(cx - rx * 0.16, cy - ry * 0.16, cx, cy - ry);
      g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
    };
    star(64, 92, "#19448e", "#e8c266", 11);
    star(44, 64, "#f4d786", null, 0);
    star(24, 38, "#fff8dc", null, 0);
  });
}

function mat(THREE, color, roughness, metalness, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
}

function addMesh(THREE, geo, material, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function buildShieldMesh(THREE, gold, shieldFront) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.3);
  shape.lineTo(0.22, 0.21);
  shape.lineTo(0.21, -0.02);
  shape.quadraticCurveTo(0.16, -0.22, 0, -0.32);
  shape.quadraticCurveTo(-0.16, -0.22, -0.21, -0.02);
  shape.lineTo(-0.22, 0.21);
  shape.closePath();

  const rimGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 2
  });
  rimGeo.center();

  const faceGeo = new THREE.ShapeGeometry(shape, 12);
  const pos = faceGeo.attributes.position;
  const uv = faceGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + 0.22) / 0.44, (pos.getY(i) + 0.32) / 0.62);
  }

  const grp = new THREE.Group();
  addMesh(THREE, rimGeo, gold, grp);
  const face = addMesh(THREE, faceGeo, shieldFront, grp, 0, 0, 0.035);
  face.scale.set(0.88, 0.88, 1);
  return grp;
}

function buildLeg(THREE, side, leather, steel, steelDark, gold, bootMat) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.125, 0.56, 0);
  addMesh(THREE, new THREE.CapsuleGeometry(0.082, 0.14, 4, 10), leather, hip, 0, -0.14, 0);

  const knee = new THREE.Group();
  knee.position.y = -0.26;
  const cop = addMesh(THREE, new THREE.SphereGeometry(0.086, 10, 8), steel, knee, 0, 0, 0.03);
  cop.scale.set(0.95, 1.05, 0.85);
  addMesh(THREE, new THREE.SphereGeometry(0.022, 6, 5), gold, knee, side * 0.075, 0, 0.01);
  addMesh(THREE, new THREE.CylinderGeometry(0.078, 0.068, 0.2, 10), steelDark, knee, 0, -0.12, 0);

  const foot = new THREE.Group();
  foot.position.y = -0.22;
  const boot = addMesh(THREE, new THREE.CapsuleGeometry(0.068, 0.11, 4, 8), steel, foot, 0, -0.025, 0.055);
  boot.rotation.x = Math.PI / 2;
  addMesh(THREE, new THREE.BoxGeometry(0.14, 0.036, 0.24), bootMat, foot, 0, -0.062, 0.045);

  knee.add(foot);
  hip.add(knee);
  hip.userData.knee = knee;
  hip.userData.foot = foot;
  return hip;
}

export function mountKnightRig(THREE, knight, model = KNIGHT) {
  const steel = mat(THREE, 0xd8e1ea, 0.34, 0.62, 0x5c6d80, 0.18);
  const steelDark = mat(THREE, 0xadb8c4, 0.42, 0.54, 0x485664, 0.14);
  const gold = mat(THREE, 0xe4b84e, 0.3, 0.7, 0x996e16, 0.24);
  const beltGlow = mat(THREE, 0xffe896, 0.2, 0.2, 0xffbe38, 1.5);
  const skin = mat(THREE, 0xf2c6a0, 0.74, 0.02, 0x5c4230, 0.08);
  const leather = mat(THREE, 0x5a3924, 0.85, 0.04);
  const bootMat = mat(THREE, 0x2c201a, 0.82, 0.08);
  const blueCloth = mat(THREE, 0x1d4fa2, 0.76, 0.04, 0x102a5c, 0.22);
  const hairMap = hairTex(THREE);
  const hairMat = new THREE.MeshStandardMaterial({ map: hairMap, color: 0xe6edf6, roughness: 0.58, metalness: 0.08, emissive: 0x5c6d82, emissiveIntensity: 0.16 });
  const hairShade = new THREE.MeshStandardMaterial({ map: hairMap, color: 0xb6c3d4, roughness: 0.66, metalness: 0.08, emissive: 0x445266, emissiveIntensity: 0.14 });
  const tabardMat = new THREE.MeshStandardMaterial({ map: tabardTex(THREE), roughness: 0.74, metalness: 0.06, side: THREE.DoubleSide, emissive: 0x102a5c, emissiveIntensity: 0.22 });
  const capeMat = new THREE.MeshStandardMaterial({
    map: capeTex(THREE),
    roughness: 0.76,
    metalness: 0.04,
    side: THREE.DoubleSide,
    emissive: 0x122b5e,
    emissiveIntensity: 0.22
  });
  const shieldFront = new THREE.MeshStandardMaterial({
    map: shieldTex(THREE),
    roughness: 0.48,
    metalness: 0.22,
    emissive: 0x142c5c,
    emissiveIntensity: 0.2
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex(THREE),
    roughness: 0.74,
    metalness: 0.02,
    emissive: 0x5c4230,
    emissiveIntensity: 0.08
  });

  const visual = new THREE.Group();
  knight.add(visual);

  const legL = buildLeg(THREE, 1, leather, steel, steelDark, gold, bootMat);
  const legR = buildLeg(THREE, -1, leather, steel, steelDark, gold, bootMat);
  visual.add(legL, legR);

  const spine = new THREE.Group();
  spine.position.y = 0.56;
  visual.add(spine);

  const cuirass = addMesh(THREE, new THREE.CylinderGeometry(0.24, 0.175, 0.42, 12), steel, spine, 0, 0.25, 0);
  cuirass.scale.set(1.06, 1, 0.74);
  const chestRidge = addMesh(THREE, new THREE.BoxGeometry(0.06, 0.34, 0.06), steel, spine, 0, 0.27, 0.155);
  chestRidge.rotation.x = -0.14;

  addMesh(THREE, new THREE.CylinderGeometry(0.195, 0.205, 0.075, 14), gold, spine, 0, 0.055, 0).scale.set(1.08, 1, 0.78);
  const glowBand = addMesh(THREE, new THREE.TorusGeometry(0.195, 0.022, 8, 20), beltGlow, spine, 0, 0.055, 0);
  glowBand.rotation.x = Math.PI / 2;
  glowBand.scale.set(1.1, 0.82, 1);
  const buckle = addMesh(THREE, new THREE.OctahedronGeometry(0.065, 0), gold, spine, 0, 0.055, 0.17);
  buckle.scale.set(1.05, 1.15, 0.45);

  const tabShape = new THREE.Shape();
  tabShape.moveTo(-0.095, 0);
  tabShape.lineTo(0.095, 0);
  tabShape.lineTo(0.085, -0.2);
  tabShape.lineTo(0, -0.28);
  tabShape.lineTo(-0.085, -0.2);
  tabShape.closePath();
  const tabGeo = new THREE.ShapeGeometry(tabShape);
  const tPos = tabGeo.attributes.position;
  const tUv = tabGeo.attributes.uv;
  for (let i = 0; i < tPos.count; i++) {
    tUv.setXY(i, (tPos.getX(i) + 0.095) / 0.19, 1 + tPos.getY(i) / 0.28);
  }
  const tabard = addMesh(THREE, tabGeo, tabardMat, spine, 0, 0.03, 0.158);
  tabard.rotation.x = -0.06;

  for (const side of [-1, 1]) {
    const tasset = addMesh(THREE, new THREE.BoxGeometry(0.14, 0.18, 0.16), steelDark, spine, side * 0.175, -0.04, 0.02);
    tasset.rotation.z = side * 0.24;
    const p = addMesh(THREE, new THREE.SphereGeometry(0.135, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), steel, spine, side * 0.275, 0.42, 0);
    p.scale.set(1.1, 0.92, 1.05);
    p.rotation.z = -side * 0.3;
    const rim = addMesh(THREE, new THREE.TorusGeometry(0.118, 0.015, 6, 14), gold, spine, side * 0.28, 0.4, 0);
    rim.rotation.x = Math.PI / 2;
    rim.rotation.y = side * 0.3;
    addMesh(THREE, new THREE.SphereGeometry(0.032, 8, 6), gold, spine, side * 0.17, 0.44, 0.11);
    addMesh(THREE, new THREE.SphereGeometry(0.032, 8, 6), gold, spine, side * 0.17, 0.44, -0.11);
  }

  const scarf = addMesh(THREE, new THREE.TorusGeometry(0.15, 0.055, 8, 16), blueCloth, spine, 0, 0.47, 0.01);
  scarf.rotation.x = Math.PI / 2;
  scarf.scale.set(1.08, 0.95, 1);
  addMesh(THREE, new THREE.CylinderGeometry(0.16, 0.19, 0.08, 12), blueCloth, spine, 0, 0.44, -0.02).scale.set(1.05, 1, 0.9);

  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.45, -0.165);
  spine.add(capePivot);
  const capeGeo = new THREE.PlaneGeometry(0.46, 0.84, 4, 7);
  capeGeo.translate(0, -0.42, 0);
  const capePos = capeGeo.attributes.position;
  const capeRest = new Float32Array(capePos.array.length);
  for (let i = 0; i < capePos.count; i++) {
    const y = capePos.getY(i);
    const v = -y / 0.84;
    const x = capePos.getX(i) * (0.94 + v * 0.48);
    const curveZ = -Math.sin(Math.abs(x) * 3.2) * 0.045 - v * 0.06;
    capePos.setXYZ(i, x, y, curveZ);
  }
  capeRest.set(capePos.array);
  capeGeo.computeVertexNormals();
  const capeMesh = addMesh(THREE, capeGeo, capeMat, capePivot);
  const capeLower = new THREE.Group();
  capePivot.add(capeLower);

  const head = new THREE.Group();
  head.position.y = 0.72;
  spine.add(head);
  const skull = addMesh(THREE, new THREE.SphereGeometry(0.255, 24, 18), faceMat, head);
  skull.rotation.y = -Math.PI / 2;
  skull.scale.set(1.02, 0.98, 0.96);
  for (const side of [-1, 1]) {
    addMesh(THREE, new THREE.SphereGeometry(0.052, 8, 6), skin, head, side * 0.245, -0.02, 0).scale.set(0.65, 1, 0.8);
  }

  const hair = new THREE.Group();
  head.add(hair);
  const cap = addMesh(THREE, new THREE.SphereGeometry(0.28, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat, hair, 0, 0.055, -0.02);
  cap.rotation.x = -0.34;
  cap.scale.set(1.06, 1.04, 1.05);
  const backCap = addMesh(THREE, new THREE.SphereGeometry(0.28, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairShade, hair, 0, 0.015, -0.042);
  backCap.rotation.x = -1.38;
  backCap.scale.set(1.06, 1.02, 1.05);

  const lockPts = [
    new THREE.Vector2(0.002, 0.04),
    new THREE.Vector2(0.058, 0.01),
    new THREE.Vector2(0.072, -0.05),
    new THREE.Vector2(0.05, -0.14),
    new THREE.Vector2(0.002, -0.22)
  ];
  const lockGeo = new THREE.LatheGeometry(lockPts, 8);
  const locks = [
    [-0.14, 0.23, 0.19, -0.38, 0.2, -0.32, 0.95, 0.95, 0.55, hairMat],
    [-0.02, 0.25, 0.21, -0.45, -0.05, 0.28, 1.05, 1.05, 0.55, hairMat],
    [0.12, 0.24, 0.19, -0.4, -0.2, 0.42, 0.95, 0.95, 0.55, hairMat],
    [-0.22, 0.19, 0.11, -0.2, 0.55, -0.35, 0.9, 0.95, 0.55, hairShade],
    [0.22, 0.19, 0.11, -0.2, -0.55, 0.35, 0.9, 0.95, 0.55, hairShade],
    [-0.26, 0.14, -0.02, 0.08, 0.3, -0.22, 0.85, 1.05, 0.6, hairShade],
    [0.26, 0.14, -0.02, 0.08, -0.3, 0.22, 0.85, 1.05, 0.6, hairShade],
    [0.02, 0.3, 0.02, -1.15, 0.1, 0.55, 1.1, 1.1, 0.58, hairMat],
    [-0.08, 0.29, -0.04, -1.25, -0.2, -0.5, 1.05, 1.05, 0.58, hairMat],
    [0.12, 0.27, -0.1, 0.85, -0.3, 0.45, 1.05, 1.0, 0.58, hairShade],
    [-0.14, 0.2, -0.2, 0.55, 0.35, -0.25, 1.0, 1.15, 0.58, hairShade],
    [0.14, 0.2, -0.2, 0.55, -0.35, 0.25, 1.0, 1.15, 0.58, hairShade],
    [0, 0.18, -0.23, 0.42, 0, 0.06, 1.1, 1.25, 0.58, hairShade]
  ];
  for (const [tx, ty, tz, rx, ry, rz, sx, sy, sz, m] of locks) {
    const t = addMesh(THREE, lockGeo, m, hair, tx, ty, tz);
    t.rotation.set(rx, ry, rz);
    t.scale.set(sx, sy, sz);
  }

  const armL = new THREE.Group();
  armL.position.set(0.3, 0.41, 0);
  addMesh(THREE, new THREE.CapsuleGeometry(0.058, 0.12, 3, 8), leather, armL, 0, -0.11, 0);
  const foreL = new THREE.Group();
  foreL.position.y = -0.22;
  addMesh(THREE, new THREE.CylinderGeometry(0.062, 0.052, 0.17, 8), steel, foreL, 0, -0.09, 0);
  addMesh(THREE, new THREE.SphereGeometry(0.052, 8, 6), leather, foreL, 0, -0.2, 0);
  armL.add(foreL);
  spine.add(armL);

  const shield = buildShieldMesh(THREE, gold, shieldFront);
  shield.position.set(0.08, -0.14, 0.12);
  shield.rotation.set(0.08, 0.88, -0.08);
  foreL.add(shield);

  const swordGrp = new THREE.Group();
  swordGrp.position.set(-0.3, 0.41, 0);
  swordGrp.rotation.set(CARRY_X, CARRY_Y, CARRY_Z);
  addMesh(THREE, new THREE.CapsuleGeometry(0.058, 0.12, 3, 8), leather, swordGrp, 0, -0.11, 0);
  const foreR = new THREE.Group();
  foreR.position.y = -0.22;
  foreR.rotation.x = -0.35;
  addMesh(THREE, new THREE.CylinderGeometry(0.062, 0.052, 0.17, 8), steel, foreR, 0, -0.09, 0);
  addMesh(THREE, new THREE.SphereGeometry(0.054, 8, 6), leather, foreR, 0, -0.2, 0);

  const sword = new THREE.Group();
  sword.position.set(0, -0.21, 0.03);
  sword.rotation.set(Math.PI * 0.66, 0.12, 0.52);
  addMesh(THREE, new THREE.CylinderGeometry(0.022, 0.025, 0.15, 8), leather, sword, 0, -0.07, 0);
  addMesh(THREE, new THREE.SphereGeometry(0.038, 8, 6), gold, sword, 0, -0.16, 0);
  addMesh(THREE, new THREE.BoxGeometry(0.24, 0.044, 0.052), gold, sword, 0, 0.015, 0);
  addMesh(THREE, new THREE.OctahedronGeometry(0.045, 0), gold, sword, 0, 0.025, 0).scale.set(0.8, 1.3, 0.7);
  const bladeMat = mat(THREE, 0xfff0b2, 0.16, 0.6, 0xffd268, 0.95);
  const blade = addMesh(THREE, new THREE.ConeGeometry(0.052, 0.86, 4), bladeMat, sword, 0, 0.46, 0);
  blade.scale.set(1.05, 1, 0.34);
  const auraMat = new THREE.MeshBasicMaterial({ color: 0xffe488, transparent: true, opacity: 0.28, depthWrite: false });
  const aura = addMesh(THREE, new THREE.ConeGeometry(0.088, 0.92, 6), auraMat, sword, 0, 0.47, 0);
  aura.scale.set(1.05, 1, 0.45);
  foreR.add(sword);
  swordGrp.add(foreR);
  spine.add(swordGrp);

  const shadow = addMesh(
    THREE,
    new THREE.CircleGeometry(0.46, 20),
    new THREE.MeshBasicMaterial({ color: 0x0d0a08, transparent: true, opacity: 0.42, depthWrite: false }),
    visual,
    0,
    0.015,
    0
  );
  shadow.rotation.x = -Math.PI / 2;

  const dustMat = new THREE.MeshBasicMaterial({ color: 0xd8cdb8, transparent: true, opacity: 0, depthWrite: false });
  const dusts = [0, 1, 2].map(() => ({
    mesh: addMesh(THREE, new THREE.SphereGeometry(0.075, 6, 5), dustMat.clone(), visual, 0, -1, 0),
    life: 0,
    vx: 0,
    vz: 0
  }));

  const fill = new THREE.PointLight(0xfff4e4, 5.2, 2.8, 2);
  fill.position.set(0, 1.65, -0.9);
  fill.layers.set(1);
  knight.add(fill);
  const beltLight = new THREE.SpotLight(0xfff0cc, 36, 11.5, 0.78, 0.82, 1.5);
  beltLight.position.set(0, 1.55, 0.2);
  beltLight.target.position.set(0, 0.02, 4.4);
  knight.add(beltLight);
  knight.add(beltLight.target);
  knight.traverse((obj) => {
    if (obj.isMesh) obj.layers.enable(1);
  });

  const glb = mountEnemy(THREE, model);
  glb.model.visible = false;
  visual.add(glb.model);
  glb.loaded.then(() => {
    if (!glb.ready) return;
    glb.model.traverse((obj) => {
      if (obj.isMesh) obj.layers.enable(1);
    });
    const tip = bladeTip(THREE, glb.model, CAST[model]);
    const mark = new THREE.Object3D();
    mark.position.copy(tip.local);
    tip.bone.add(mark);
    swordGrp.clear();
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), new THREE.MeshBasicMaterial({ visible: false }));
    swordGrp.add(proxy);
    swordGrp.position.set(0, 0, 0);
    tip.bone.add(swordGrp);
    swordGrp.userData.bladeTip = mark;
    legL.visible = false;
    legR.visible = false;
    spine.visible = false;
    glb.model.visible = true;
  });

  let phase = 0;
  let walkBlend = 0;
  let blockBlend = 0;
  let time = 0;
  let hit = 0;
  let lastHp = null;
  let lastStep = 0;
  let speed = 0;
  let running = false;
  let swung = false;
  let blockT = 0;
  const lastPos = new THREE.Vector3().copy(knight.position);
  const rig = { legL, legR, armL, foreL, swordGrp, foreR, cape: capePivot, capeHem: capeLower, spine, head, hair, visual };

  function poseLeg(joint, p, amt) {
    const s = Math.sin(p * Math.PI * 2);
    const lift = Math.max(0, Math.sin(p * Math.PI * 2));
    joint.rotation.x = -s * 0.72 * amt;
    joint.userData.knee.rotation.x = (0.1 + lift * 1.15 + Math.max(0, -s) * 0.3) * amt;
    joint.userData.foot.rotation.x = -joint.rotation.x * 0.75 - joint.userData.knee.rotation.x * 0.5;
  }

  function spawnDust(side) {
    const d = dusts.find((item) => item.life <= 0) || dusts[0];
    d.life = 0.32;
    d.mesh.position.set(side * 0.14, 0.06, -0.1);
    d.vx = side * 0.15;
    d.vz = -0.55;
  }

  function driveGlb(dt, moving, blocking, hurt) {
    const step = knight.position.distanceTo(lastPos) / Math.max(dt, 1e-3);
    lastPos.copy(knight.position);
    speed += (Math.min(step, 6) - speed) * Math.min(1, dt * 10);
    const swingPhase = swordGrp.userData.swingPhase || 0;
    if (swingPhase > 0) {
      if (!swung && glb.role === "hit") glb.reset();
      swung = true;
      glb.scrub("attack", attackTime(swingElapsed(swingPhase, !!swordGrp.userData.contact)));
    } else if (swung) {
      swung = false;
      glb.scrub("attack", ATTACK_END, true);
    } else if (hurt) glb.play("hit", 0.1);
    if (blocking) {
      if (glb.role !== "block") blockT = 0;
      blockT = Math.min(BLOCK_HOLD, blockT + dt * BLOCK_RATE);
      glb.scrub("block", blockT);
    } else if (moving) {
      running = speed > (running ? 0.82 : 1.05) * METER;
      const role = running ? "run" : "move";
      glb.play(role, 0.17);
      const ref = running ? RUN_SPEED * METER : glb.speed;
      glb.rate(role, speed > 0.06 ? Math.min(1.75, Math.max(0.35, speed / ref)) : 1);
    } else {
      running = false;
      glb.play("idle", 0.18);
    }
    glb.tick(dt);
  }

  function posePrimitive(moving, downed) {
    const breath = Math.sin(time * 2.1);
    const stride = Math.sin(phase * Math.PI * 2);
    const bounce = Math.abs(Math.sin(phase * Math.PI * 2));
    const swingPhase = swordGrp.userData.swingPhase || 0;
    const swingGlow = swordGrp.userData.swingGlow || 0;
    const swingBack = swordGrp.userData.swingBack || 0;
    const swingCut = swordGrp.userData.swingStrike || 0;
    const swinging = swingPhase > 0;
    const hitKick = Math.sin((hit / 0.36) * Math.PI);

    const crouch = blockBlend * 0.06;
    visual.position.y = (moving ? bounce * 0.055 * walkBlend : breath * 0.014) - crouch;
    visual.position.x = swinging ? (swingCut - swingBack) * 0.05 : 0;
    shadow.scale.setScalar(1 - visual.position.y * 0.65);

    poseLeg(legL, phase, walkBlend);
    poseLeg(legR, phase + 0.5, walkBlend);
    if (walkBlend < 0.04) {
      legL.rotation.x = -blockBlend * 0.24 + breath * 0.025;
      legR.rotation.x = blockBlend * 0.22 - breath * 0.025;
      legL.userData.knee.rotation.x = 0.06 + blockBlend * 0.32;
      legR.userData.knee.rotation.x = 0.06 + blockBlend * 0.28;
      legL.userData.foot.rotation.x = -blockBlend * 0.1;
      legR.userData.foot.rotation.x = -blockBlend * 0.1;
    }

    if (!swinging && !downed) {
      swordGrp.rotation.x = CARRY_X - blockBlend * 0.25 + (moving ? -stride * 0.26 * walkBlend : breath * 0.04);
      swordGrp.rotation.y = CARRY_Y - blockBlend * 0.35;
      swordGrp.rotation.z = CARRY_Z + blockBlend * 0.25 + stride * 0.14 * walkBlend;
    }

    const idleArmX = 0.06 + stride * 0.38 * walkBlend + (1 - walkBlend) * breath * 0.04;
    armL.rotation.x = idleArmX + (-1.08 - idleArmX) * blockBlend;
    armL.rotation.y = 0.12 + (-0.95 - 0.12) * blockBlend;
    armL.rotation.z = -0.14 + (0.28 + 0.14) * blockBlend;
    foreL.rotation.x = -0.18 + (-0.38 + 0.18) * blockBlend;

    const swingTwist = swinging ? swingCut * 0.62 - swingBack * 0.5 : 0;
    spine.rotation.y = -stride * 0.1 * walkBlend + swingTwist - blockBlend * 0.22;
    spine.rotation.x = 0.1 * walkBlend + blockBlend * 0.12 - hitKick * 0.38 + breath * 0.02 + swingBack * 0.1 - swingCut * 0.08;
    spine.rotation.z = hitKick * 0.18;
    spine.scale.y = 1 + breath * 0.018 * (1 - walkBlend);

    head.rotation.y = -spine.rotation.y * 0.72;
    head.rotation.x = -spine.rotation.x * 0.45 + breath * 0.03;
    head.rotation.z = hitKick * -0.22;

    const billow = 0.14 + walkBlend * 0.46 + swingGlow * 0.26;
    capePivot.rotation.x = billow;
    for (let i = 0; i < capePos.count; i++) {
      const rx = capeRest[i * 3];
      const ry = capeRest[i * 3 + 1];
      const rz = capeRest[i * 3 + 2];
      const v = -ry / 0.84;
      const wave = Math.sin(time * (3.6 + walkBlend * 3.2) - v * 4.2 + rx * 2.5) * (0.025 + walkBlend * 0.055) * v;
      const lift = v * v * (walkBlend * 0.16 + swingGlow * 0.1);
      capePos.setXYZ(i, rx - spine.rotation.y * 0.12 * v, ry + lift * 0.35, rz - lift + wave);
    }
    capePos.needsUpdate = true;

    beltGlow.emissiveIntensity = 1.35 + Math.sin(time * 4.5) * 0.25 + swingGlow * 0.9;
    bladeMat.emissiveIntensity = 0.85 + swingGlow * 1.25;
    auraMat.opacity = 0.22 + swingGlow * 0.48;
  }

  function update(dt, state) {
    const moving = !!(state && state.moving);
    const blocking = !!(state && state.blocking);
    const downed = !!(state && state.downed);
    time += dt;
    let hurt = false;
    if (state && typeof state.hp === "number") {
      if (lastHp == null) lastHp = state.hp;
      if (state.hp < lastHp - 0.01) hurt = true;
      lastHp = state.hp;
    }
    if (hurt) hit = 0.36;
    if (hit > 0) hit = Math.max(0, hit - dt);

    walkBlend += ((moving ? 1 : 0) - walkBlend) * Math.min(1, dt * 9);
    blockBlend += ((blocking ? 1 : 0) - blockBlend) * Math.min(1, dt * 14);
    if (moving) {
      phase += dt * 1.85;
      const halfStep = Math.floor(phase * 2);
      if (halfStep !== lastStep) {
        lastStep = halfStep;
        spawnDust(halfStep % 2 === 0 ? -1 : 1);
      }
    }

    if (glb.ready) {
      driveGlb(dt, moving && !downed, blocking && !downed, hurt);
      visual.position.set(0, 0, 0);
      shadow.scale.setScalar(1);
    } else posePrimitive(moving, downed);

    for (const d of dusts) {
      if (d.life <= 0) continue;
      d.life = Math.max(0, d.life - dt);
      const u = d.life / 0.32;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.z += d.vz * dt;
      d.mesh.position.y += 0.22 * dt;
      d.mesh.scale.setScalar(0.6 + (1 - u) * 1.4);
      d.mesh.material.opacity = u * 0.38;
      if (d.life <= 0) d.mesh.position.y = -2;
    }

    if (downed) {
      visual.rotation.z += (1.28 - visual.rotation.z) * Math.min(1, dt * 5);
      visual.position.y += (0.16 - visual.position.y) * Math.min(1, dt * 5);
    } else {
      visual.rotation.z += (0 - visual.rotation.z) * Math.min(1, dt * 8);
    }
  }

  return {
    swordGrp,
    shieldMesh: shield,
    fill,
    beltLight,
    blob: shadow,
    skin,
    gold,
    rig,
    actor: glb,
    update
  };
}
