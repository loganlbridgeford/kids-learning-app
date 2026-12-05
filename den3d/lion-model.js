import {
  BufferAttribute, BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, LatheGeometry, MathUtils, SphereGeometry,
  Vector2,
} from "./vendor/three.min.js";
import { paintLionCoat, paintLionFace, paintLionMane } from "./paint.js";
import { CHAR_SCALE, TAU, addPart, dampAngle, enableShadows, makeMat, sculptSphere } from "./rig-utils.js";

// Four-beat feline lateral-sequence walk phase offsets (each leg steps independently, never in pairs).
const PHASE_LH = 0.0;
const PHASE_LF = 0.25;
const PHASE_RH = 0.5;
const PHASE_RF = 0.75;

// Build ONE continuous sculpted lion torso mesh (rump -> tucked feline waist -> deep ribcage -> shoulders).
function buildTorsoGeo() {
  // Cross-sections: [z, centerY, rx, ryTop, ryBot]
  const slices = [
    [-0.96, 0.02, 0.05, 0.05, 0.05],
    [-0.90, 0.01, 0.16, 0.16, 0.15],
    [-0.78, 0.01, 0.23, 0.22, 0.21],
    [-0.60, 0.02, 0.25, 0.24, 0.23],
    [-0.38, 0.03, 0.22, 0.21, 0.17],
    [-0.14, 0.03, 0.21, 0.21, 0.15], // sleek tucked feline belly
    [0.10, 0.01, 0.245, 0.24, 0.24],
    [0.34, 0.00, 0.285, 0.28, 0.31], // deep muscular chest/ribcage
    [0.54, 0.04, 0.26, 0.27, 0.26],
    [0.68, 0.10, 0.19, 0.20, 0.18],
    [0.76, 0.14, 0.06, 0.06, 0.06],
  ];
  const segs = 20;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i < slices.length; i++) {
    const [z, cy, rx, ryT, ryB] = slices[i];
    const u = i / (slices.length - 1);
    for (let j = 0; j <= segs; j++) {
      const a = (j / segs) * TAU;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const ry = sa >= 0 ? ryT : ryB;
      const x = ca * rx;
      const y = cy + sa * ry;
      positions.push(x, y, z);
      // v = 0 at top of back (sa=1), v = 1 at bottom of belly (sa=-1) so coat gradient aligns!
      const v = 0.5 - sa * 0.5;
      uvs.push(u, 1 - v);
    }
  }
  const stride = segs + 1;
  for (let i = 0; i < slices.length - 1; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + j + 1;
      const d = i * stride + j + 1;
      indices.push(a, d, b, b, d, c);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geo.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Smooth tapered feline limb segment (LatheGeometry so joints flow seamlessly without cylinder caps).
function taperedLimb(rTop, rMid, rBot, len) {
  const pts = [
    new Vector2(0.01, -len),
    new Vector2(rBot, -len + 0.02),
    new Vector2(rMid, -len * 0.48),
    new Vector2(rTop, -0.02),
    new Vector2(0.01, 0.02),
  ];
  return new LatheGeometry(pts, 12);
}

function buildPaw(parent, coatMat, darkMat) {
  const paw = new Group();
  parent.add(paw);
  addPart(paw, new SphereGeometry(0.090, 12, 8), coatMat, [0, 0.044, 0.032], null, [1.05, 0.58, 1.38]);
  for (const tx of [-0.052, 0, 0.052]) {
    addPart(paw, new SphereGeometry(0.032, 8, 6), coatMat, [tx, 0.032, 0.118], null, [0.92, 0.78, 1.18]);
    addPart(paw, new SphereGeometry(0.013, 6, 5), darkMat, [tx, 0.020, 0.148]);
  }
  return paw;
}

// Smooth layered lush mane matching lion_turnaround_sheet.png (clean sculpted teardrop ruff, no bumpy balls).
function buildMane(neck, chest, maneMat) {
  const mane = new Group();
  neck.add(mane);

  // Main lush mane volume wrapping crown, cheeks, throat and sweeping smoothly over shoulders
  const mainGeo = sculptSphere(0.41, 0.47, 0.44, 28, 20, (x, y, z, nx, ny, nz) => {
    const angle = Math.atan2(y, x);
    // Soft painted fur ripples along outer edge (no discrete bumps)
    const furWave = 1 + Math.sin(angle * 13 + nz * 3) * 0.032 + Math.cos(angle * 8 - ny * 4) * 0.022;
    const faceCut = nz > 0.34 && ny > -0.22 ? 0.66 : 1;
    const sweepBack = nz < -0.18 ? 1.18 : 1;
    const droop = ny < 0 ? 1.15 : 0.98;
    return [x * furWave, y * droop * furWave, z * faceCut * sweepBack];
  });
  addPart(mane, mainGeo, maneMat, [0, 0.03, -0.02]);

  // Soft sculpted cheek/brow ruff framing the lion's face cleanly
  const innerRuff = sculptSphere(0.32, 0.36, 0.25, 22, 16, (x, y, z, nx, ny) => {
    const angle = Math.atan2(y, x);
    const wave = 1 + Math.sin(angle * 10) * 0.028;
    const droop = ny < 0 ? 1.12 : 0.96;
    return [x * wave, y * droop * wave, z];
  });
  addPart(mane, innerRuff, maneMat, [0, 0.05, 0.09]);

  // Deep chocolate-brown lower chest mane bib flowing smoothly down between front legs
  const bib = sculptSphere(0.32, 0.38, 0.33, 20, 14, (x, y, z, nx, ny) => {
    const taper = ny < 0 ? Math.max(0.42, 1 + ny * 0.54) : 1;
    return [x * taper, y, z * taper];
  });
  addPart(chest, bib, maneMat, [0, -0.14, 0.25], [0.22, 0, 0]);

  // Tapered mane mantle blending smoothly into the golden withers
  const mantle = sculptSphere(0.35, 0.31, 0.40, 20, 14, (x, y, z, nx, ny, nz) => {
    const taper = nz < 0 ? Math.max(0.38, 1 + nz * 0.58) : 1;
    return [x * taper, y * taper, z];
  });
  addPart(chest, mantle, maneMat, [0, 0.12, 0.05], [-0.14, 0, 0]);
}

export function createLion(scale = CHAR_SCALE) {
  const group = new Group();
  const rig = new Group();
  rig.scale.setScalar(scale);
  group.add(rig);

  // Materials matching lion_turnaround_sheet.png
  const coatMat = makeMat({ map: paintLionCoat(), roughness: 0.78 });
  const tawnyMat = makeMat({ color: 0xd08e42, roughness: 0.78 });
  const bellyMat = makeMat({ color: 0xe8cb98, roughness: 0.82 });
  const maneMat = makeMat({ map: paintLionMane(), roughness: 0.86 });
  const darkManeMat = makeMat({ color: 0x472512, roughness: 0.88 });
  const faceMat = makeMat({ map: paintLionFace(), roughness: 0.74 });
  const darkNose = makeMat({ color: 0x351c10, roughness: 0.65 });

  // Spine root at y = 0.90 m
  const body = new Group();
  body.position.set(0, 0.90, 0);
  rig.add(body);

  // ONE continuous seamless sculpted lion body (rump -> waist -> ribcage -> shoulders)
  const torsoMesh = addPart(body, buildTorsoGeo(), coatMat);
  torsoMesh.userData.noMerge = true;

  // Chest & pelvis joint anchors (for subtle spine sway and leg attachment)
  const chest = new Group();
  chest.position.set(0, 0.02, 0.34);
  body.add(chest);

  const pelvis = new Group();
  pelvis.position.set(0, 0.02, -0.58);
  body.add(pelvis);

  // Neck, Lush Mane, and Sculpted Noble Lion Head
  const neck = new Group();
  neck.position.set(0, 0.16, 0.38);
  chest.add(neck);

  buildMane(neck, chest, maneMat);

  const head = new Group();
  head.position.set(0, 0.06, 0.26);
  neck.add(head);

  // Noble feline cranium with painted face
  const cranium = sculptSphere(0.185, 0.19, 0.21, 20, 16, (x, y, z, nx, ny, nz) => {
    const brow = nz > 0.25 && ny > 0.12 ? 1.07 : 1;
    const jaw = ny < -0.2 ? 0.88 : 1;
    return [x * brow * jaw, y, z];
  });
  addPart(head, cranium, faceMat, [0, 0.02, 0], [0, -Math.PI / 2, 0]);

  // Prominent noble feline muzzle / snout & pale cream whisker pads + chin
  addPart(head, new CylinderGeometry(0.086, 0.118, 0.24, 12), tawnyMat, [0, -0.025, 0.19], [Math.PI / 2 + 0.12, 0, 0], [0.96, 1.0, 0.86]);
  addPart(head, new SphereGeometry(0.066, 10, 8), bellyMat, [-0.048, -0.068, 0.255], null, [1.0, 0.80, 1.15]);
  addPart(head, new SphereGeometry(0.066, 10, 8), bellyMat, [0.048, -0.068, 0.255], null, [1.0, 0.80, 1.15]);
  addPart(head, new SphereGeometry(0.060, 10, 8), bellyMat, [0, -0.112, 0.225], null, [1.08, 0.70, 1.18]);
  addPart(head, new SphereGeometry(0.045, 8, 8), darkNose, [0, -0.028, 0.312], null, [1.22, 0.82, 0.72]);

  // Rounded tawny feline ears clearly visible at the upper crown of the mane (lion_turnaround_sheet.png)
  for (const side of [-1, 1]) {
    addPart(head, new SphereGeometry(0.072, 10, 8), tawnyMat, [side * 0.195, 0.215, 0.01], [0, side * 0.18, -side * 0.25], [0.85, 0.95, 0.50]);
    addPart(head, new SphereGeometry(0.044, 8, 6), darkManeMat, [side * 0.195, 0.215, -0.015], null, [0.78, 0.85, 0.38]);
  }

  // Seamless Articulated Front Legs
  function buildFrontLeg(side) {
    const hip = new Group();
    hip.position.set(side * 0.20, -0.06, 0.12);
    chest.add(hip);

    // Smooth blended shoulder muscle & tapered upper foreleg
    addPart(hip, new SphereGeometry(0.115, 10, 8), tawnyMat, [0, 0.0, 0], null, [0.85, 1.15, 1.05]);
    addPart(hip, taperedLimb(0.105, 0.088, 0.074, 0.42), tawnyMat, [0, 0.02, 0], [0.14, 0, 0]);

    const knee = new Group();
    knee.position.set(0, -0.39, -0.05);
    hip.add(knee);

    // Smooth elbow blend & tapered forearm
    addPart(knee, new SphereGeometry(0.075, 10, 8), tawnyMat);
    addPart(knee, taperedLimb(0.076, 0.066, 0.062, 0.44), tawnyMat, [0, 0.01, 0], [-0.08, 0, 0]);
    const ankle = new Group();
    ankle.position.set(0, -0.43, 0.04);
    knee.add(ankle);
    buildPaw(ankle, tawnyMat, darkNose);

    return { hip, knee, ankle, isHind: false };
  }

  // Seamless Articulated Hind Legs (muscular haunch -> feline hock -> lower leg -> paw)
  function buildHindLeg(side) {
    const hip = new Group();
    hip.position.set(side * 0.195, -0.05, -0.04);
    pelvis.add(hip);

    // Sculpted muscular haunch blending cleanly into pelvis
    addPart(hip, sculptSphere(0.118, 0.24, 0.165, 14, 10), tawnyMat, [0, -0.15, 0.01], [-0.20, 0, 0]);

    const knee = new Group();
    knee.position.set(0, -0.37, -0.05);
    hip.add(knee);

    // Smooth feline hock & tapered lower hind leg
    addPart(knee, new SphereGeometry(0.070, 10, 8), tawnyMat);
    addPart(knee, taperedLimb(0.072, 0.062, 0.058, 0.46), tawnyMat, [0, 0.01, 0], [-0.14, 0, 0]);
    const ankle = new Group();
    ankle.position.set(0, -0.44, 0.05);
    knee.add(ankle);
    buildPaw(ankle, tawnyMat, darkNose);

    return { hip, knee, ankle, isHind: true };
  }

  const legLF = buildFrontLeg(1);
  const legRF = buildFrontLeg(-1);
  const legLH = buildHindLeg(1);
  const legRH = buildHindLeg(-1);

  // Articulated 4-segment curved lion tail with dark brown teardrop fur tuft
  const tailSegs = [];
  let tailParent = pelvis;
  const segLens = [0.24, 0.24, 0.22, 0.20];
  const segRads = [0.038, 0.032, 0.027, 0.023];
  for (let i = 0; i < segLens.length; i++) {
    const seg = new Group();
    seg.position.set(0, i === 0 ? 0.05 : 0, i === 0 ? -0.32 : -segLens[i - 1]);
    tailParent.add(seg);
    addPart(seg, new CapsuleGeometry(segRads[i], segLens[i], 5, 8), tawnyMat, [0, 0, -segLens[i] * 0.5], [Math.PI / 2, 0, 0]);
    tailSegs.push(seg);
    tailParent = seg;
  }
  addPart(tailParent, new SphereGeometry(0.068, 10, 8), darkManeMat, [0, 0.01, -0.24], null, [0.85, 0.85, 1.5]);

  enableShadows(group);

  let yaw = 0;
  let walkPhase = 0;
  let idleTime = 0;
  let moveBlend = 0;

  function poseLeg(leg, cycle, blend, strideAmp) {
    let hipX = 0;
    let kneeX = 0;
    let ankleX = 0;
    if (cycle < 0.64) {
      const u = cycle / 0.64;
      hipX = MathUtils.lerp(-strideAmp, strideAmp, u);
      kneeX = leg.isHind ? 0.12 - u * 0.18 : 0.06 + u * 0.10;
      ankleX = -hipX * 0.45;
    } else {
      const u = (cycle - 0.64) / 0.36;
      const lift = Math.sin(u * Math.PI);
      hipX = MathUtils.lerp(strideAmp, -strideAmp, MathUtils.smoothstep(u, 0, 1));
      kneeX = leg.isHind ? -0.1 + lift * 0.78 : 0.15 + lift * 0.88;
      ankleX = lift * (leg.isHind ? -0.45 : -0.55);
    }
    leg.hip.rotation.x = hipX * blend;
    leg.knee.rotation.x = kneeX * blend;
    leg.ankle.rotation.x = ankleX * blend;
  }

  function setPose(poseName, t = 0) {
    const breath = Math.sin(t * 1.9);
    body.position.set(0, 0.90, 0);
    body.rotation.set(0, 0, 0);
    torsoMesh.scale.set(1 + breath * 0.022, 1 + breath * 0.018, 1);
    neck.rotation.set(breath * 0.02, Math.sin(t * 0.7) * 0.04, 0);
    head.rotation.set(-0.04, 0, 0);

    for (const leg of [legLF, legRF, legLH, legRH]) {
      leg.hip.rotation.set(0, 0, 0);
      leg.knee.rotation.set(0, 0, 0);
      leg.ankle.rotation.set(0, 0, 0);
    }

    const swish = poseName === "turnaround" ? 0 : Math.sin(t * 1.6);
    tailSegs[0].rotation.set(-1.12, swish * 0.16, 0);
    tailSegs[1].rotation.set(-0.22, swish * 0.18, 0);
    tailSegs[2].rotation.set(0.45, swish * 0.22, 0);
    tailSegs[3].rotation.set(0.75, swish * 0.24, 0);
  }

  setPose("idle", 0);

  return {
    group,
    setPose,
    update(lion, dt) {
      idleTime += dt;
      const speed = Math.hypot(lion.vx, lion.vy);
      if (lion.yaw !== undefined) yaw = dampAngle(yaw, lion.yaw, 7, dt);
      else if (speed > 0.05) yaw = dampAngle(yaw, Math.atan2(lion.vx, lion.vy), 5, dt);

      group.position.set(lion.x, 0, lion.y);
      group.rotation.y = yaw;

      const movingTarget = MathUtils.clamp((speed - 0.03) / 0.18, 0, 1);
      moveBlend += (movingTarget - moveBlend) * (1 - Math.exp(-8 * dt));

      const strideAmp = 0.44;
      const worldLegLen = 0.82 * scale;
      const strideLen = 2 * worldLegLen * Math.sin(strideAmp) * 1.45;
      if (speed > 0.02) walkPhase = (walkPhase + (speed * dt / strideLen) * TAU) % TAU;

      setPose("idle", idleTime + lion.phase);

      if (moveBlend > 0.005) {
        const base = walkPhase / TAU;
        poseLeg(legLH, (base + PHASE_LH) % 1, moveBlend, strideAmp);
        poseLeg(legLF, (base + PHASE_LF) % 1, moveBlend, strideAmp);
        poseLeg(legRH, (base + PHASE_RH) % 1, moveBlend, strideAmp);
        poseLeg(legRF, (base + PHASE_RF) % 1, moveBlend, strideAmp);

        body.position.y = 0.90 + Math.sin(walkPhase * 2) * 0.022 * moveBlend;
        body.rotation.z = Math.sin(walkPhase) * 0.045 * moveBlend;
        chest.rotation.y = Math.sin(walkPhase) * 0.05 * moveBlend;
        pelvis.rotation.y = -Math.sin(walkPhase) * 0.05 * moveBlend;
        neck.rotation.x = 0.08 * moveBlend + Math.cos(walkPhase * 2) * 0.03 * moveBlend;
        neck.rotation.y = -chest.rotation.y * 0.7;

        const sway = Math.cos(walkPhase) * 0.24 * moveBlend;
        tailSegs[0].rotation.set(-0.92, sway, 0);
        tailSegs[1].rotation.set(-0.18, sway * 1.1, 0);
        tailSegs[2].rotation.set(0.42, sway * 1.2, 0);
        tailSegs[3].rotation.set(0.68, sway * 1.3, 0);
      }
    },
  };
}
