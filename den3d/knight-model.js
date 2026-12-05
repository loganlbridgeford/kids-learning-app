import {
  BoxGeometry, CapsuleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry,
  MathUtils, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, Vector2,
} from "./vendor/three.min.js";
import { paintKnightFace, paintKnightShield, paintRoyalBlueTrim } from "./paint.js";
import { CHAR_SCALE, TAU, addPart, dampAngle, enableShadows, makeMat, pulseEmissive, sculptSphere } from "./rig-utils.js";

const YAW_RATE = 10;

// Extruded kite shield matching knight_turnaround_sheet.png.
function buildShieldGeo() {
  const s = new Shape();
  s.moveTo(0, 0.28);
  s.quadraticCurveTo(0.16, 0.27, 0.22, 0.20);
  s.lineTo(0.20, -0.02);
  s.quadraticCurveTo(0.15, -0.22, 0, -0.32);
  s.quadraticCurveTo(-0.15, -0.22, -0.20, -0.02);
  s.lineTo(-0.22, 0.20);
  s.quadraticCurveTo(-0.16, 0.27, 0, 0.28);
  const geo = new ExtrudeGeometry(s, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 2 });
  geo.center();
  // Normalize front UVs to 0..1 so the star emblem sits cleanly on the face
  const uv = geo.attributes.uv;
  const pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    const u = (pos.getX(i) + 0.23) / 0.46;
    const v = (pos.getY(i) + 0.33) / 0.62;
    uv.setXY(i, u, v);
  }
  return geo;
}

// Sculpted curved cloth panel for the two-segment royal blue cape.
function buildCapePanel(topW, botW, height, curveTop, curveBot) {
  const geo = new PlaneGeometry(1, height, 8, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5;
    const v = 0.5 - pos.getY(i) / height;
    const w = MathUtils.lerp(topW, botW, v);
    const x = (u - 0.5) * w;
    const y = -v * height;
    const curve = MathUtils.lerp(curveTop, curveBot, v);
    const arch = Math.cos((u - 0.5) * Math.PI) * -curve;
    const ripple = Math.sin(u * Math.PI * 5) * 0.012 * v;
    pos.setXYZ(i, x, y, arch + ripple);
  }
  geo.computeVertexNormals();
  return geo;
}

// Tapered sword blade with diamond cross-section.
function buildSwordBlade(len, baseW, thick) {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.lineTo(baseW, 0.04);
  shape.lineTo(baseW * 0.68, len * 0.82);
  shape.lineTo(0, len);
  shape.lineTo(-baseW * 0.68, len * 0.82);
  shape.lineTo(-baseW, 0.04);
  shape.closePath();
  const geo = new ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.55, bevelSize: 0.008, bevelSegments: 1 });
  geo.translate(0, 0, -thick * 0.5);
  return geo;
}

// Sculpted layered silver-white anime/storybook hair sweeping naturally over crown and brow.
function buildHair(headGroup, mat) {
  const hair = new Group();
  headGroup.add(hair);

  // Full sculpted hair volume hugging top, sides and nape (with forehead cutout for face)
  const cap = sculptSphere(0.128, 0.132, 0.134, 18, 14, (x, y, z, nx, ny, nz) => {
    if (nz > 0.25 && ny < 0.28) return [x * 0.80, y + 0.032, z * 0.62];
    if (ny < -0.15 && nz < 0) return [x * 0.94, y - 0.025, z * 1.06];
    const crownWave = Math.sin(nx * 10 + nz * 6) * 0.006;
    return [x, y + 0.018 + crownWave, z - 0.010];
  });
  addPart(hair, cap, mat);

  // Sculpted curved hair lock (soft tapered teardrop that lies smoothly along the skull)
  const lockGeo = sculptSphere(0.032, 0.072, 0.024, 10, 8, (x, y, z, nx, ny) => {
    const taper = ny < 0 ? Math.max(0.08, 1 + ny * 0.88) : 1 - ny * 0.35;
    const curve = ny * ny * 0.022;
    return [x * taper, y, z * taper - curve];
  });
  lockGeo.translate(0, -0.04, 0);

  const locks = [
    // Swept forehead bangs framing eyes (matching knight_turnaround_sheet.png)
    [-0.015, 0.118, 0.092, -0.22, 0.05, 0.18, [1.25, 1.15, 0.95]],
    [0.028, 0.118, 0.090, -0.24, -0.10, -0.22, [1.2, 1.1, 0.95]],
    [-0.062, 0.106, 0.078, -0.18, 0.42, 0.28, [1.1, 1.1, 0.9]],
    [0.068, 0.106, 0.074, -0.18, -0.45, -0.26, [1.1, 1.05, 0.9]],
    // Sideburn / temple locks framing ears
    [-0.102, 0.078, 0.032, -0.05, 1.25, 0.18, [0.95, 1.15, 0.85]],
    [0.102, 0.078, 0.032, -0.05, -1.25, -0.18, [0.95, 1.15, 0.85]],
    // Soft layered crown tufts sweeping gently back/sideways (not straight up)
    [-0.035, 0.145, 0.02, -1.15, 0.15, 0.45, [1.35, 1.15, 1.0]],
    [0.042, 0.142, 0.015, -1.18, -0.20, -0.42, [1.3, 1.1, 1.0]],
    [0.0, 0.148, -0.025, -1.35, 0, 0.10, [1.4, 1.15, 1.0]],
    // Layered nape & back locks tapering neatly down to collar
    [0.0, 0.045, -0.118, 0.28, Math.PI, 0, [1.5, 1.15, 1.0]],
    [-0.065, 0.048, -0.102, 0.25, Math.PI + 0.45, -0.18, [1.25, 1.1, 0.95]],
    [0.065, 0.048, -0.102, 0.25, Math.PI - 0.45, 0.18, [1.25, 1.1, 0.95]],
    [-0.102, 0.042, -0.052, 0.22, Math.PI + 1.05, -0.22, [1.05, 1.05, 0.9]],
    [0.102, 0.042, -0.052, 0.22, Math.PI - 1.05, 0.22, [1.05, 1.05, 0.9]],
  ];
  for (const [x, y, z, rx, ry, rz, sc] of locks) {
    addPart(hair, lockGeo, mat, [x, y, z], [rx, ry, rz], sc);
  }
}

export function createKnight(scale = CHAR_SCALE) {
  const group = new Group();
  const rig = new Group();
  rig.scale.setScalar(scale);
  group.add(rig);

  // Materials tuned to knight_turnaround_sheet.png
  const silver = makeMat({ color: 0xc2cad6, metalness: 0.56, roughness: 0.32 });
  const darkSilver = makeMat({ color: 0x7c8594, metalness: 0.52, roughness: 0.4 });
  const gold = makeMat({ color: 0xdca94a, metalness: 0.62, roughness: 0.32 });
  const beltGlow = makeMat({ color: 0xffd268, emissive: 0xff9a1a, emissiveIntensity: 0.95, metalness: 0.35, roughness: 0.25 });
  const bladeMat = makeMat({ color: 0xf4efe4, emissive: 0xffc668, emissiveIntensity: 0.35, metalness: 0.55, roughness: 0.22 });
  const blueCloth = makeMat({ map: paintRoyalBlueTrim(true), roughness: 0.78, side: DoubleSide });
  const blueCapeTop = makeMat({ map: paintRoyalBlueTrim(false), roughness: 0.78, side: DoubleSide });
  const blueScarf = makeMat({ color: 0x1e4694, roughness: 0.8 });
  const leather = makeMat({ color: 0x4b3322, roughness: 0.82 });
  const skin = makeMat({ color: 0xedc09a, roughness: 0.72 });
  const faceMat = makeMat({ map: paintKnightFace(), roughness: 0.68 });
  const hairMat = makeMat({ color: 0xd5dce6, roughness: 0.62, metalness: 0.08 });
  const shieldFace = makeMat({ map: paintKnightShield(), roughness: 0.42, metalness: 0.28 });

  // Root hip joint (y = 0.90 m in concept scale)
  const hips = new Group();
  hips.position.y = 0.90;
  rig.add(hips);

  // Pelvis / armored waist skirt (fauld & hip tassets)
  const fauldPts = [
    new Vector2(0.145, 0.06), new Vector2(0.17, 0.0), new Vector2(0.205, -0.14), new Vector2(0.195, -0.18),
  ];
  addPart(hips, new LatheGeometry(fauldPts, 16), silver, [0, 0.02, 0], null, [1.0, 1.0, 0.76]);
  // Gold hem trim on fauld
  addPart(hips, new TorusGeometry(0.19, 0.012, 8, 20), gold, [0, -0.15, 0], [Math.PI / 2, 0, 0], [1.0, 0.76, 1]);

  // Glowing golden belt around waist + diamond buckle
  addPart(hips, new TorusGeometry(0.152, 0.022, 10, 22), beltGlow, [0, 0.06, 0], [Math.PI / 2, 0, 0], [1.02, 0.78, 1]);
  addPart(hips, new BoxGeometry(0.065, 0.065, 0.045), gold, [0, 0.06, 0.125], [0, 0, Math.PI / 4]);
  addPart(hips, new BoxGeometry(0.036, 0.036, 0.052), beltGlow, [0, 0.06, 0.128], [0, 0, Math.PI / 4]);

  // Front royal-blue tabard with gold trim
  const tabard = new Group();
  tabard.position.set(0, 0.02, 0.128);
  hips.add(tabard);
  const tabGeo = buildCapePanel(0.11, 0.13, 0.42, -0.01, -0.02);
  addPart(tabard, tabGeo, blueCloth);

  // Upper torso / sculpted silver breastplate
  const torso = new Group();
  torso.position.y = 0.08;
  hips.add(torso);

  const chestGeo = sculptSphere(0.195, 0.24, 0.145, 16, 14, (x, y, z, nx, ny, nz) => {
    const taper = 0.78 + MathUtils.clamp((ny + 1) * 0.5, 0, 1) * 0.34;
    const ridge = nz > 0 ? Math.max(0, 1 - Math.abs(nx) * 2.4) * 0.022 : 0;
    return [x * taper, y, z * taper + ridge];
  });
  addPart(torso, chestGeo, silver, [0, 0.21, 0]);
  // Gold breastplate collar & waist trim lines
  addPart(torso, new TorusGeometry(0.16, 0.011, 8, 18), gold, [0, 0.36, 0.01], [Math.PI / 2 + 0.18, 0, 0], [1.05, 0.76, 1]);

  // Royal blue neck scarf / mantle
  addPart(torso, new TorusGeometry(0.125, 0.046, 10, 18), blueScarf, [0, 0.41, 0], [Math.PI / 2 + 0.1, 0, 0], [1.08, 0.92, 1.15]);

  // Long flowing royal-blue cape with gold hem (seamless two-segment drapery)
  const capeTop = new Group();
  capeTop.position.set(0, 0.41, -0.105);
  torso.add(capeTop);
  addPart(capeTop, buildCapePanel(0.32, 0.50, 0.56, 0.03, 0.075), blueCapeTop);

  const capeBot = new Group();
  capeBot.position.set(0, -0.55, 0);
  capeTop.add(capeBot);
  addPart(capeBot, buildCapePanel(0.50, 0.68, 0.60, 0.075, 0.095), blueCloth);

  // Neck & Head
  const head = new Group();
  head.position.set(0, 0.48, 0.01);
  torso.add(head);

  addPart(head, new CylinderGeometry(0.052, 0.06, 0.09, 10), skin, [0, -0.01, 0]);
  const skullGeo = sculptSphere(0.106, 0.122, 0.112, 20, 16, (x, y, z, nx, ny, nz) => {
    const jaw = ny < 0 ? 1 - Math.abs(ny) * 0.22 : 1;
    return [x * jaw, y, z * (ny < -0.25 && nz > 0 ? 0.94 : 1)];
  });
  // Rotate -PI/2 so texture center u=0.5 faces +Z
  addPart(head, skullGeo, faceMat, [0, 0.115, 0], [0, -Math.PI / 2, 0]);
  // Subtle sculpted ears & tiny nose
  addPart(head, new SphereGeometry(0.022, 8, 8), skin, [-0.102, 0.11, -0.005], null, [0.55, 1.1, 0.85]);
  addPart(head, new SphereGeometry(0.022, 8, 8), skin, [0.102, 0.11, -0.005], null, [0.55, 1.1, 0.85]);
  addPart(head, new SphereGeometry(0.014, 8, 6), skin, [0, 0.105, 0.112], null, [0.8, 0.9, 1.1]);

  const hairAnchor = new Group();
  hairAnchor.position.set(0, 0.125, 0);
  head.add(hairAnchor);
  buildHair(hairAnchor, hairMat);

  // Articulated Arms (side = -1 is Knight's RIGHT = sword; side = +1 is Knight's LEFT = shield)
  function buildArm(side) {
    const shoulder = new Group();
    shoulder.position.set(side * 0.22, 0.37, 0);
    torso.add(shoulder);

    // Layered silver pauldron with gold trim & gold rivet
    const pauldronGeo = sculptSphere(0.105, 0.09, 0.105, 12, 10, (x, y, z, nx, ny) => (ny < -0.2 ? [x * 1.05, y * 0.45, z * 1.05] : [x, y, z]));
    addPart(shoulder, pauldronGeo, silver, [side * 0.025, 0.02, 0], [0, 0, -side * 0.28]);
    addPart(shoulder, new TorusGeometry(0.095, 0.011, 8, 16), gold, [side * 0.03, -0.015, 0], [Math.PI / 2, side * 0.28, 0]);
    addPart(shoulder, new SphereGeometry(0.018, 8, 8), gold, [side * 0.015, 0.04, 0.088]);
    addPart(shoulder, new SphereGeometry(0.018, 8, 8), gold, [side * 0.015, 0.04, -0.088]);

    // Upper arm (armored sleeve)
    addPart(shoulder, new CapsuleGeometry(0.052, 0.16, 6, 10), silver, [side * 0.02, -0.14, 0]);
    addPart(shoulder, new TorusGeometry(0.056, 0.008, 6, 12), darkSilver, [side * 0.02, -0.18, 0], [Math.PI / 2, 0, 0]);

    const elbow = new Group();
    elbow.position.set(side * 0.02, -0.26, 0);
    shoulder.add(elbow);

    addPart(elbow, new SphereGeometry(0.048, 8, 8), darkSilver);
    addPart(elbow, new CapsuleGeometry(0.045, 0.15, 6, 10), silver, [0, -0.13, 0]);
    addPart(elbow, new TorusGeometry(0.048, 0.008, 6, 12), gold, [0, -0.21, 0], [Math.PI / 2, 0, 0]);

    const hand = new Group();
    hand.position.set(0, -0.25, 0);
    elbow.add(hand);
    addPart(hand, new SphereGeometry(0.046, 8, 8), leather, [0, -0.01, 0], null, [0.95, 1.1, 0.9]);

    return { shoulder, elbow, hand };
  }

  const armR = buildArm(-1); // Right arm (sword)
  const armL = buildArm(1);  // Left arm (shield)

  // Glowing Sword in Right Hand
  const sword = new Group();
  sword.position.set(0, -0.02, 0.03);
  sword.rotation.x = Math.PI * 0.42;
  armR.hand.add(sword);
  addPart(sword, new CylinderGeometry(0.015, 0.016, 0.17, 8), leather, [0, -0.02, 0]);
  addPart(sword, new SphereGeometry(0.026, 8, 8), gold, [0, -0.115, 0]);
  // Ornate gold crossguard
  addPart(sword, new BoxGeometry(0.20, 0.028, 0.036), gold, [0, 0.07, 0]);
  addPart(sword, new SphereGeometry(0.022, 8, 8), gold, [-0.10, 0.07, 0]);
  addPart(sword, new SphereGeometry(0.022, 8, 8), gold, [0.10, 0.07, 0]);
  addPart(sword, new BoxGeometry(0.045, 0.045, 0.044), gold, [0, 0.075, 0], [0, 0, Math.PI / 4]);
  // Tapered glowing blade
  const blade = addPart(sword, buildSwordBlade(0.76, 0.044, 0.016), bladeMat, [0, 0.085, 0]);
  blade.userData.isBlade = true;

  // Star Kite Shield mounted on Left Forearm/Hand
  const shield = new Group();
  shield.position.set(0.08, -0.05, 0.04);
  shield.rotation.set(0.12, Math.PI * 0.42, 0.06);
  armL.elbow.add(shield);
  const shieldMesh = addPart(shield, buildShieldGeo(), [shieldFace, gold]);
  shieldMesh.scale.setScalar(1.0);
  // Leather arm strap on back of shield
  addPart(shield, new BoxGeometry(0.14, 0.04, 0.02), leather, [0, 0.05, -0.028]);
  addPart(shield, new BoxGeometry(0.14, 0.04, 0.02), leather, [0, -0.08, -0.028]);

  // Articulated Legs (hip -> thigh -> knee -> shin/greave -> boot)
  function buildLeg(side) {
    const hip = new Group();
    hip.position.set(side * 0.105, -0.04, 0);
    hips.add(hip);

    // Brown leather thigh
    addPart(hip, new CapsuleGeometry(0.068, 0.28, 6, 10), leather, [0, -0.20, 0]);

    const knee = new Group();
    knee.position.set(0, -0.40, 0);
    hip.add(knee);

    // Pointed silver knee cop with gold trim
    addPart(knee, new SphereGeometry(0.068, 10, 8), silver, [0, 0.01, 0.02], null, [0.95, 1.15, 1.0]);
    addPart(knee, new TorusGeometry(0.064, 0.009, 6, 14), gold, [0, 0.055, 0.005], [Math.PI / 2, 0, 0]);

    // Silver greave / armored shin
    addPart(knee, new CylinderGeometry(0.064, 0.05, 0.34, 10), silver, [0, -0.18, 0]);
    addPart(knee, new TorusGeometry(0.056, 0.009, 6, 14), gold, [0, -0.32, 0], [Math.PI / 2, 0, 0]);

    const ankle = new Group();
    ankle.position.set(0, -0.37, 0);
    knee.add(ankle);

    // Sculpted rounded armored boot
    addPart(ankle, new CapsuleGeometry(0.052, 0.10, 6, 10), silver, [0, -0.045, 0.055], [Math.PI / 2, 0, 0], [1.0, 1.0, 0.85]);
    addPart(ankle, new SphereGeometry(0.054, 8, 8), silver, [0, -0.025, 0.0], null, [0.95, 1.0, 1.0]);
    addPart(ankle, new CapsuleGeometry(0.054, 0.11, 5, 8), darkSilver, [0, -0.078, 0.055], [Math.PI / 2, 0, 0], [1.04, 1.04, 0.36]);

    return { hip, knee, ankle };
  }

  const legR = buildLeg(-1);
  const legL = buildLeg(1);

  enableShadows(group);

  let yaw = Math.PI;
  let walkPhase = 0;
  let idleTime = 0;
  let moveBlend = 0;
  let blockBlend = 0;
  let hitFlash = 0;
  let prevYaw = yaw;

  // Apply a clean pose by name (also used for turnaround / pose sheet inspection).
  function setPose(poseName, t = 0) {
    // Reset neutral
    hips.position.set(0, 0.90, 0);
    hips.rotation.set(0, 0, 0);
    torso.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    tabard.rotation.set(0.05, 0, 0);
    capeTop.rotation.set(0.08, 0, 0);
    capeBot.rotation.set(0.05, 0, 0);
    legL.hip.rotation.set(0, 0, 0.04);
    legL.knee.rotation.set(0, 0, 0);
    legL.ankle.rotation.set(0, 0, 0);
    legR.hip.rotation.set(0, 0, -0.04);
    legR.knee.rotation.set(0, 0, 0);
    legR.ankle.rotation.set(0, 0, 0);
    armR.shoulder.rotation.set(0.15, 0, -0.18);
    armR.elbow.rotation.set(-0.35, 0, 0);
    armR.hand.rotation.set(0, 0, 0);
    armL.shoulder.rotation.set(0.12, 0, 0.20);
    armL.elbow.rotation.set(-0.55, 0, -0.25);
    armL.hand.rotation.set(0, 0, 0);
    sword.rotation.set(Math.PI * 0.42, 0, 0);
    bladeMat.emissiveIntensity = 0.35;

    if (poseName === "turnaround") {
      // Matches knight_turnaround_sheet.png standing hero pose
      legL.hip.rotation.z = 0.05;
      legR.hip.rotation.z = -0.05;
      armR.shoulder.rotation.set(0.08, 0, -0.18);
      armR.elbow.rotation.set(-0.18, 0, 0);
      sword.rotation.set(Math.PI * 0.65, 0, -0.2);
      armL.shoulder.rotation.set(0.15, 0, 0.16);
      armL.elbow.rotation.set(-0.52, 0, -0.28);
      capeTop.rotation.x = 0.12;
      capeBot.rotation.x = 0.04;
    } else if (poseName === "windup") {
      hips.position.y = 0.80;
      hips.rotation.y = -0.35;
      torso.rotation.set(0.08, -0.45, 0);
      head.rotation.y = 0.55;
      legL.hip.rotation.set(-0.45, 0, 0.22);
      legL.knee.rotation.x = 0.55;
      legR.hip.rotation.set(0.32, 0, -0.25);
      legR.knee.rotation.x = 0.28;
      armR.shoulder.rotation.set(-1.35, -0.4, -0.85);
      armR.elbow.rotation.set(-0.45, 0, 0);
      sword.rotation.set(Math.PI * 0.32, 0, 0.1);
      armL.shoulder.rotation.set(-0.45, 0.4, 0.35);
      armL.elbow.rotation.set(-0.95, 0, -0.35);
      capeTop.rotation.set(0.55, 0.25, 0.2);
      capeBot.rotation.set(0.35, 0, 0.15);
      bladeMat.emissiveIntensity = 0.85;
    } else if (poseName === "follow") {
      hips.position.y = 0.78;
      hips.rotation.y = 0.42;
      torso.rotation.set(0.18, 0.52, 0);
      head.rotation.y = -0.58;
      legR.hip.rotation.set(-0.48, 0, -0.22);
      legR.knee.rotation.x = 0.52;
      legL.hip.rotation.set(0.35, 0, 0.22);
      legL.knee.rotation.x = 0.25;
      armR.shoulder.rotation.set(-0.75, 0.95, 0.32);
      armR.elbow.rotation.set(-0.22, 0, 0);
      sword.rotation.set(Math.PI * 0.56, 0.25, -0.35);
      armL.shoulder.rotation.set(0.25, -0.35, 0.45);
      armL.elbow.rotation.set(-0.75, 0, -0.2);
      capeTop.rotation.set(0.72, -0.35, -0.22);
      capeBot.rotation.set(0.45, 0, -0.15);
      bladeMat.emissiveIntensity = 1.25;
    } else if (poseName === "hit") {
      hips.position.y = 0.86;
      torso.rotation.set(-0.25, -0.2, 0.12);
      head.rotation.set(-0.12, 0.15, 0.08);
      legR.hip.rotation.set(-0.55, 0, -0.18);
      legR.knee.rotation.x = 0.85;
      legL.hip.rotation.set(0.15, 0, 0.12);
      legL.knee.rotation.x = 0.2;
      armR.shoulder.rotation.set(-1.05, 0, -0.55);
      armR.elbow.rotation.set(-0.65, 0, 0);
      armL.shoulder.rotation.set(-0.35, 0.2, 0.4);
      armL.elbow.rotation.set(-0.85, 0, -0.3);
      capeTop.rotation.x = 0.45;
    } else {
      const breath = Math.sin(t * 2.4);
      hips.position.y = 0.88 + breath * 0.008;
      torso.rotation.x = 0.04 + breath * 0.018;
      armR.shoulder.rotation.set(0.16 + breath * 0.03, 0, -0.20);
      armR.elbow.rotation.set(-0.32, 0, 0);
      sword.rotation.set(Math.PI * 0.52, 0.08, -0.18);
      armL.shoulder.rotation.set(-0.10 - breath * 0.02, 0.12, 0.20);
      armL.elbow.rotation.set(-0.68, 0, -0.28);
      legL.hip.rotation.set(-0.08, 0, 0.08);
      legL.knee.rotation.x = 0.16;
      legR.hip.rotation.set(0.06, 0, -0.08);
      legR.knee.rotation.x = 0.12;
      capeTop.rotation.x = 0.12 + breath * 0.03;
      capeBot.rotation.x = 0.05 + Math.sin(t * 2.4 - 0.8) * 0.04;
    }
  }

  setPose("idle", 0);

  return {
    group,
    setPose,
    update(knight, daniel, dt) {
      idleTime += dt;
      const speed = Math.hypot(knight.vx, knight.vy);
      prevYaw = yaw;
      yaw = dampAngle(yaw, Math.PI / 2 - knight.aim, YAW_RATE, dt);
      const yawVel = MathUtils.clamp((yaw - prevYaw) / Math.max(dt, 1e-3), -10, 10);
      group.position.set(knight.x, 0, knight.y);
      group.rotation.y = yaw;

      const movingTarget = MathUtils.clamp((speed - 0.05) / 0.35, 0, 1);
      moveBlend += (movingTarget - moveBlend) * (1 - Math.exp(-12 * dt));
      blockBlend += ((knight.shield ? 1 : 0) - blockBlend) * (1 - Math.exp(-14 * dt));

      // Stride-locked walk phase: matches foot chord travel to actual ground distance so feet never slide.
      const swingAmp = MathUtils.lerp(0.32, 0.62, MathUtils.clamp(speed / 1.55, 0, 1));
      const worldLegLen = 0.84 * scale;
      const strideLen = Math.max(0.28, 2 * worldLegLen * Math.sin(swingAmp) * 1.45);
      if (speed > 0.03) walkPhase = (walkPhase + (speed * dt / strideLen) * TAU) % TAU;

      // Start from breathing idle pose
      setPose("idle", idleTime);
      beltGlow.emissiveIntensity = 0.82 + Math.sin(idleTime * 3.4) * 0.22;

      // Overlay stride-locked walk cycle
      if (moveBlend > 0.005) {
        const s = Math.sin(walkPhase);
        const c = Math.cos(walkPhase);
        const liftR = Math.max(0, c);
        const liftL = Math.max(0, -c);
        const m = moveBlend;

        // Legs: planted leg sweeps back linearly, swing leg bends knee cleanly to clear stones
        legR.hip.rotation.x = MathUtils.lerp(legR.hip.rotation.x, -s * swingAmp, m);
        legL.hip.rotation.x = MathUtils.lerp(legL.hip.rotation.x, s * swingAmp, m);
        legR.knee.rotation.x = MathUtils.lerp(legR.knee.rotation.x, 0.08 + liftR * 0.82, m);
        legL.knee.rotation.x = MathUtils.lerp(legL.knee.rotation.x, 0.08 + liftL * 0.82, m);
        legR.ankle.rotation.x = MathUtils.lerp(0, -liftR * 0.28 + Math.max(0, s) * 0.18, m);
        legL.ankle.rotation.x = MathUtils.lerp(0, -liftL * 0.28 + Math.max(0, -s) * 0.18, m);

        // Bounce, lean and counter-twist
        hips.position.y = MathUtils.lerp(hips.position.y, 0.865 + Math.abs(c) * 0.045, m);
        torso.rotation.x = MathUtils.lerp(torso.rotation.x, 0.14 * (speed / 1.55), m);
        torso.rotation.y = s * 0.16 * m;
        head.rotation.y = -torso.rotation.y * 0.7;
        tabard.rotation.x = 0.08 + Math.abs(s) * 0.28 * m;

        // Opposite arm counter-swing
        armR.shoulder.rotation.x = MathUtils.lerp(armR.shoulder.rotation.x, s * 0.45 + 0.1, m);
        armR.elbow.rotation.x = MathUtils.lerp(armR.elbow.rotation.x, -0.45 - Math.max(0, -s) * 0.25, m);
        armL.shoulder.rotation.x = MathUtils.lerp(armL.shoulder.rotation.x, -s * 0.35 - 0.12, m);
        armL.elbow.rotation.x = MathUtils.lerp(armL.elbow.rotation.x, -0.72, m);

        // Cape billows smoothly with movement
        capeTop.rotation.x = 0.14 + m * (0.34 + (speed / 1.55) * 0.22) + Math.sin(walkPhase * 2) * 0.05 * m;
        capeBot.rotation.x = 0.06 + m * 0.24 + Math.cos(walkPhase * 2) * 0.08 * m;
      }

      // Dynamic cape trail when pivoting in place
      capeTop.rotation.z = MathUtils.clamp(-yawVel * 0.045, -0.32, 0.32);
      capeBot.rotation.z = capeTop.rotation.z * 0.8;

      // Shield block stance
      if (blockBlend > 0.005) {
        hips.position.y -= 0.06 * blockBlend;
        torso.rotation.y = MathUtils.lerp(torso.rotation.y, -0.35, blockBlend);
        armL.shoulder.rotation.x = MathUtils.lerp(armL.shoulder.rotation.x, -0.82, blockBlend);
        armL.shoulder.rotation.y = MathUtils.lerp(armL.shoulder.rotation.y, -0.58, blockBlend);
        armL.shoulder.rotation.z = MathUtils.lerp(armL.shoulder.rotation.z, 0.15, blockBlend);
        armL.elbow.rotation.x = MathUtils.lerp(armL.elbow.rotation.x, -0.95, blockBlend);
        armR.shoulder.rotation.x = MathUtils.lerp(armR.shoulder.rotation.x, -0.3, blockBlend);
        armR.shoulder.rotation.z = MathUtils.lerp(armR.shoulder.rotation.z, -0.35, blockBlend);
      }

      // Attack animation: Wind-up (0..0.14s) -> Follow-through slash (0.14..0.34s) -> Recovery (0.34..0.46s)
      if (knight.swingTime < 0.46) {
        const st = knight.swingTime;
        if (st < 0.14) {
          const u = MathUtils.smoothstep(st, 0, 0.14);
          torso.rotation.y = MathUtils.lerp(torso.rotation.y, -0.62, u);
          torso.rotation.x += 0.08 * u;
          armR.shoulder.rotation.set(
            MathUtils.lerp(armR.shoulder.rotation.x, -1.45, u),
            MathUtils.lerp(0, -0.45, u),
            MathUtils.lerp(armR.shoulder.rotation.z, -0.92, u),
          );
          armR.elbow.rotation.x = MathUtils.lerp(armR.elbow.rotation.x, -0.55, u);
          capeTop.rotation.x += 0.32 * u;
          bladeMat.emissiveIntensity = MathUtils.lerp(0.35, 0.95, u);
        } else if (st < 0.34) {
          const u = MathUtils.smoothstep(st, 0.14, 0.25);
          torso.rotation.y = MathUtils.lerp(-0.62, 0.68, u);
          torso.rotation.x += 0.16;
          armR.shoulder.rotation.set(
            MathUtils.lerp(-1.45, -0.82, u),
            MathUtils.lerp(-0.45, 1.05, u),
            MathUtils.lerp(-0.92, 0.38, u),
          );
          armR.elbow.rotation.x = MathUtils.lerp(-0.55, -0.18, u);
          sword.rotation.set(Math.PI * 0.56, 0.22 * u, -0.35 * u);
          capeTop.rotation.x += 0.52;
          capeTop.rotation.z -= 0.25 * u;
          bladeMat.emissiveIntensity = 1.35;
        } else {
          const u = 1 - MathUtils.smoothstep(st, 0.34, 0.46);
          torso.rotation.y = MathUtils.lerp(torso.rotation.y, 0.68, u);
          armR.shoulder.rotation.set(
            MathUtils.lerp(armR.shoulder.rotation.x, -0.82, u),
            MathUtils.lerp(0, 1.05, u),
            MathUtils.lerp(armR.shoulder.rotation.z, 0.38, u),
          );
          bladeMat.emissiveIntensity = MathUtils.lerp(0.35, 1.1, u);
        }
      }

      // Hit reaction recoil
      if (knight.hitPulse) hitFlash = 1;
      hitFlash = Math.max(0, hitFlash - dt * 3.4);
      const recoil = Math.max(knight.kick, hitFlash);
      if (recoil > 0.02) {
        torso.rotation.x -= recoil * 0.32;
        armR.shoulder.rotation.x -= recoil * 0.55;
        armL.shoulder.rotation.x -= recoil * 0.25;
      }

      // Kneeling during the "The servant kneels" call screen
      if (knight.rise < 0.999) {
        const kneel = 1 - MathUtils.clamp((knight.rise - 0.55) / 0.45, 0, 1);
        hips.position.y = MathUtils.lerp(hips.position.y, 0.50, kneel);
        torso.rotation.x = MathUtils.lerp(torso.rotation.x, 0.22, kneel);
        head.rotation.x = MathUtils.lerp(head.rotation.x, 0.18, kneel);
        legR.hip.rotation.x = MathUtils.lerp(legR.hip.rotation.x, 0.15, kneel);
        legR.knee.rotation.x = MathUtils.lerp(legR.knee.rotation.x, 1.55, kneel);
        legL.hip.rotation.x = MathUtils.lerp(legL.hip.rotation.x, -1.25, kneel);
        legL.knee.rotation.x = MathUtils.lerp(legL.knee.rotation.x, 1.45, kneel);
        armR.shoulder.rotation.x = MathUtils.lerp(armR.shoulder.rotation.x, -0.35, kneel);
        sword.rotation.x = MathUtils.lerp(sword.rotation.x, Math.PI * 0.85, kneel);
      }

      // Victory cheer when Daniel stands safe
      if (daniel.rise > 0 && daniel.hp > 0) {
        const cheer = MathUtils.smoothstep(daniel.rise, 0.15, 0.9);
        armR.shoulder.rotation.set(-2.6 * cheer, 0, -0.35 * cheer);
        armR.elbow.rotation.x = -0.15 * cheer;
        sword.rotation.x = Math.PI * 0.18;
        bladeMat.emissiveIntensity = 0.6 + cheer * 0.7;
      }

      pulseEmissive(rig, knight.kick, 0.65, 0.12, 0.06);
    },
  };
}
