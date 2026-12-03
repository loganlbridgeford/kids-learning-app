const REST_Z = 0.2;

function clothMap(THREE) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = "#1a468f";
  g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 48; i++) {
    g.fillStyle = "rgba(255,255,255,0.035)";
    g.fillRect((i * 41) % 120, (i * 67) % 248, 22, 5);
  }
  g.strokeStyle = "#e2b54e";
  g.lineWidth = 8;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(64, 28);
  g.lineTo(64, 214);
  g.moveTo(30, 96);
  g.lineTo(98, 96);
  g.stroke();
  g.strokeStyle = "#f6e7b0";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(64, 40);
  g.lineTo(64, 200);
  g.stroke();
  g.strokeStyle = "#c9a24a";
  g.lineWidth = 4;
  g.setLineDash([7, 5]);
  g.strokeRect(10, 10, 108, 236);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function shieldMap(THREE) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 160;
  const g = canvas.getContext("2d");
  g.clearRect(0, 0, 128, 160);
  g.fillStyle = "#1e4f9a";
  g.beginPath();
  g.moveTo(64, 8);
  g.lineTo(116, 48);
  g.lineTo(104, 108);
  g.quadraticCurveTo(64, 152, 24, 108);
  g.lineTo(12, 48);
  g.closePath();
  g.fill();
  g.strokeStyle = "#e8c56a";
  g.lineWidth = 8;
  g.stroke();
  g.strokeStyle = "#f0d078";
  g.lineWidth = 7;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(64, 36);
  g.lineTo(64, 118);
  g.moveTo(36, 74);
  g.lineTo(92, 74);
  g.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function metal(THREE, color, roughness, metalness, emissive, emissiveIntensity) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: emissive == null ? 0x000000 : emissive,
    emissiveIntensity: emissiveIntensity == null ? 1 : emissiveIntensity
  });
}

function mesh(THREE, geo, material, parent) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = false;
  parent.add(m);
  return m;
}

function leg(THREE, side, leather, steel, bootMat) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.13, 0.78, 0);
  const thigh = mesh(THREE, new THREE.CapsuleGeometry(0.09, 0.22, 4, 8), leather, hip);
  thigh.position.y = -0.18;
  const knee = new THREE.Group();
  knee.position.y = -0.36;
  const shin = mesh(THREE, new THREE.CapsuleGeometry(0.07, 0.2, 4, 8), steel, knee);
  shin.position.y = -0.16;
  const footPivot = new THREE.Group();
  footPivot.position.y = -0.3;
  const boot = mesh(THREE, new THREE.BoxGeometry(0.15, 0.09, 0.26), bootMat, footPivot);
  boot.position.set(0, -0.02, 0.05);
  const toe = mesh(THREE, new THREE.BoxGeometry(0.13, 0.06, 0.1), bootMat, footPivot);
  toe.position.set(0, -0.03, 0.18);
  knee.add(footPivot);
  hip.add(knee);
  hip.userData.knee = knee;
  hip.userData.foot = footPivot;
  return hip;
}

export function mountKnightRig(THREE, knight) {
  const steel = metal(THREE, 0xd5dee6, 0.38, 0.55, 0x6a7884, 0.22);
  const steelDark = metal(THREE, 0xb7c3ce, 0.45, 0.4, 0x5c6872, 0.16);
  const gold = metal(THREE, 0xe0b44a, 0.34, 0.62, 0x8a6418, 0.28);
  const skin = metal(THREE, 0xf0c9a0, 0.72, 0.02, 0x5c4638, 0.12);
  const leather = metal(THREE, 0x6b4428, 0.82, 0.02);
  const bootMat = metal(THREE, 0x3a2a22, 0.7, 0.06);
  const cloth = new THREE.MeshStandardMaterial({
    map: clothMap(THREE),
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.02,
    emissive: 0x102448,
    emissiveIntensity: 0.18
  });
  const capeMat = new THREE.MeshStandardMaterial({
    color: 0x1a3f86,
    roughness: 0.8,
    side: THREE.DoubleSide,
    emissive: 0x102040,
    emissiveIntensity: 0.2
  });
  const plumeMat = metal(THREE, 0xf7fafc, 0.6, 0.02);

  const visual = new THREE.Group();
  knight.add(visual);

  const legL = leg(THREE, -1, leather, steelDark, bootMat);
  const legR = leg(THREE, 1, leather, steel, bootMat);
  visual.add(legL, legR);

  const spine = new THREE.Group();
  spine.position.y = 0.78;
  visual.add(spine);

  const pelvis = mesh(THREE, new THREE.BoxGeometry(0.36, 0.16, 0.24), leather, spine);
  const torso = mesh(THREE, new THREE.BoxGeometry(0.46, 0.42, 0.28), steel, spine);
  torso.position.y = 0.28;
  const tabard = mesh(THREE, new THREE.BoxGeometry(0.34, 0.5, 0.04), cloth, spine);
  tabard.position.set(0, 0.26, 0.16);
  const belt = mesh(THREE, new THREE.BoxGeometry(0.5, 0.08, 0.3), gold, spine);
  belt.position.y = 0.04;
  const buckle = mesh(THREE, new THREE.BoxGeometry(0.1, 0.1, 0.04), gold, spine);
  buckle.position.set(0, 0.04, 0.18);

  const cape = mesh(THREE, new THREE.PlaneGeometry(0.62, 0.78, 1, 4), capeMat, spine);
  cape.position.set(0, 0.22, -0.18);
  cape.rotation.x = 0.22;
  const capeHem = mesh(THREE, new THREE.PlaneGeometry(0.5, 0.28), capeMat, spine);
  capeHem.position.set(0, -0.16, -0.22);
  capeHem.rotation.x = 0.4;

  function pauldron(side) {
    const p = mesh(THREE, new THREE.SphereGeometry(0.13, 10, 8), steel, spine);
    p.scale.set(1.25, 0.62, 1);
    p.position.set(side * 0.28, 0.5, 0);
    const rim = mesh(THREE, new THREE.TorusGeometry(0.1, 0.018, 6, 10), gold, spine);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(side * 0.28, 0.5, 0.02);
    return p;
  }
  pauldron(-1);
  pauldron(1);

  const head = new THREE.Group();
  head.position.y = 0.72;
  spine.add(head);
  mesh(THREE, new THREE.SphereGeometry(0.2, 16, 12), skin, head).scale.set(1, 1.05, 0.92);
  const helm = mesh(THREE, new THREE.SphereGeometry(0.21, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), steel, head);
  helm.position.y = 0.04;
  const band = mesh(THREE, new THREE.TorusGeometry(0.16, 0.02, 6, 16), gold, head);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.02;
  const nasal = mesh(THREE, new THREE.BoxGeometry(0.035, 0.12, 0.04), steelDark, head);
  nasal.position.set(0, -0.02, 0.18);
  function eye(x) {
    const e = mesh(THREE, new THREE.SphereGeometry(0.035, 8, 6), metal(THREE, 0x2f74d0, 0.2, 0.05, 0x163e86, 0.4), head);
    e.position.set(x, 0.02, 0.16);
    const pupil = mesh(THREE, new THREE.SphereGeometry(0.016, 6, 5), metal(THREE, 0x10243a, 0.4, 0), head);
    pupil.position.set(x, 0.02, 0.19);
  }
  eye(-0.07);
  eye(0.07);
  const smile = mesh(THREE, new THREE.TorusGeometry(0.045, 0.008, 4, 8, Math.PI), metal(THREE, 0xc9957a, 0.6, 0), head);
  smile.position.set(0, -0.06, 0.16);
  smile.rotation.x = Math.PI;
  const plume = new THREE.Group();
  plume.position.set(0, 0.16, -0.02);
  head.add(plume);
  for (let i = 0; i < 3; i++) {
    const feather = mesh(THREE, new THREE.SphereGeometry(0.05, 8, 6), plumeMat, plume);
    feather.scale.set(0.45, 2.4 - i * 0.25, 0.35);
    feather.position.set((i - 1) * 0.03, 0.16 + i * 0.02, -0.02 * i);
    feather.rotation.x = -0.35;
  }

  const armL = new THREE.Group();
  armL.position.set(0.34, 0.48, 0);
  const upperL = mesh(THREE, new THREE.CapsuleGeometry(0.065, 0.16, 3, 8), steel, armL);
  upperL.position.y = -0.14;
  const foreL = new THREE.Group();
  foreL.position.y = -0.28;
  mesh(THREE, new THREE.CapsuleGeometry(0.052, 0.14, 3, 8), steelDark, foreL).position.y = -0.12;
  armL.add(foreL);
  spine.add(armL);

  const shield = new THREE.Group();
  shield.position.set(0.02, -0.28, 0.08);
  const plate = mesh(
    THREE,
    new THREE.PlaneGeometry(0.46, 0.62),
    new THREE.MeshStandardMaterial({
      map: shieldMap(THREE),
      transparent: true,
      roughness: 0.55,
      metalness: 0.15,
      emissive: 0x102040,
      emissiveIntensity: 0.15,
      side: THREE.DoubleSide
    }),
    shield
  );
  plate.position.z = 0.02;
  foreL.add(shield);

  const swordGrp = new THREE.Group();
  swordGrp.position.set(-0.34, 0.48, 0);
  swordGrp.rotation.z = REST_Z;
  const upperR = mesh(THREE, new THREE.CapsuleGeometry(0.065, 0.16, 3, 8), steel, swordGrp);
  upperR.position.y = -0.14;
  const foreR = new THREE.Group();
  foreR.position.y = -0.28;
  mesh(THREE, new THREE.CapsuleGeometry(0.052, 0.14, 3, 8), steel, foreR).position.y = -0.12;
  const hand = mesh(THREE, new THREE.SphereGeometry(0.055, 8, 6), skin, foreR);
  hand.position.y = -0.26;
  const sword = new THREE.Group();
  sword.position.set(0, -0.24, 0.04);
  sword.rotation.z = 0.12;
  const blade = mesh(THREE, new THREE.BoxGeometry(0.045, 0.72, 0.02), metal(THREE, 0xf6e7a8, 0.22, 0.72, 0xf2d48a, 0.45), sword);
  blade.position.y = -0.4;
  const edge = mesh(THREE, new THREE.BoxGeometry(0.012, 0.66, 0.008), metal(THREE, 0xfff6d4, 0.15, 0.8, 0xfff1c2, 0.7), sword);
  edge.position.set(0.02, -0.4, 0);
  const cross = mesh(THREE, new THREE.BoxGeometry(0.22, 0.04, 0.045), gold, sword);
  cross.position.y = -0.02;
  const grip = mesh(THREE, new THREE.CylinderGeometry(0.025, 0.028, 0.14, 8), leather, sword);
  grip.position.y = 0.08;
  const pommel = mesh(THREE, new THREE.SphereGeometry(0.04, 8, 6), gold, sword);
  pommel.position.y = 0.18;
  foreR.add(sword);
  swordGrp.add(foreR);
  spine.add(swordGrp);

  const shadow = mesh(
    THREE,
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({ color: 0x120e0c, transparent: true, opacity: 0.35 }),
    visual
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;

  const fill = new THREE.PointLight(0xfff4e4, 4.5, 2.2, 2);
  fill.position.set(0, 1.5, -0.85);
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

  let phase = 0;
  let walkBlend = 0;
  let time = 0;
  let hit = 0;
  let lastHp = null;
  const rig = { legL, legR, armL, foreL, swordGrp, cape, capeHem, spine, head, plume, visual, shield };

  function poseLeg(joint, sidePhase, amount) {
    const s = Math.sin(sidePhase * Math.PI * 2);
    const lift = Math.max(0, s);
    joint.rotation.x = -s * 1.15 * amount;
    joint.userData.knee.rotation.x = (0.12 + lift * 1.25 + Math.max(0, -s) * 0.2) * amount;
    joint.userData.foot.rotation.x = -joint.rotation.x * 0.65 - joint.userData.knee.rotation.x * 0.35;
  }

  function update(dt, state) {
    const moving = !!(state && state.moving);
    const blocking = !!(state && state.blocking);
    const downed = !!(state && state.downed);
    time += dt;
    if (state && typeof state.hp === "number") {
      if (lastHp == null) lastHp = state.hp;
      if (state.hp < lastHp - 0.01) hit = 0.34;
      lastHp = state.hp;
    }
    if (hit > 0) hit = Math.max(0, hit - dt);
    walkBlend += ((moving ? 1 : 0) - walkBlend) * Math.min(1, dt * 7);
    if (state && typeof state.phase === "number") {
      phase = state.phase;
      if (moving) walkBlend = 1;
    } else if (moving) {
      phase += dt * 1.45;
    }
    const breath = Math.sin(time * 1.7);
    rig.spine.scale.y = 1 + breath * 0.02 * (1 - walkBlend);
    rig.visual.position.y = moving ? Math.abs(Math.sin(phase * Math.PI * 2)) * 0.045 * walkBlend : breath * 0.012;
    poseLeg(legL, phase, walkBlend);
    poseLeg(legR, phase + 0.5, walkBlend);
    if (walkBlend < 0.04) {
      legL.rotation.x = breath * 0.03;
      legR.rotation.x = -breath * 0.03;
      legL.userData.knee.rotation.x = 0.06;
      legR.userData.knee.rotation.x = 0.06;
      legL.userData.foot.rotation.x = 0;
      legR.userData.foot.rotation.x = 0;
    }
    const swung = Math.abs(swordGrp.rotation.x) > 0.05 || Math.abs(swordGrp.rotation.z - REST_Z) > 0.08;
    const armOpp = -Math.sin(phase * Math.PI * 2);
    if (!swung && !downed) {
      swordGrp.rotation.z = REST_Z + armOpp * 0.28 * walkBlend;
      swordGrp.rotation.x = 0.08 + (moving ? armOpp * 0.12 : breath * 0.04);
    }
    if (blocking) {
      armL.rotation.set(-1.05, 0.15, 1.15);
      foreL.rotation.set(-1.25, 0, -0.35);
      shield.rotation.set(2.15, -0.15, -0.45);
      shield.position.set(-0.12, -0.12, 0.2);
      shield.scale.set(1.55, 1.7, 1.55);
    } else {
      shield.rotation.set(0, 0, 0);
      shield.position.set(0.02, -0.28, 0.08);
      shield.scale.set(1, 1, 1);
      armL.rotation.set(0.12 - armOpp * 0.45 * walkBlend + (1 - walkBlend) * breath * 0.05, 0, 0.18);
      foreL.rotation.set(0.2 * walkBlend, 0, 0);
    }
    const capeSwing = moving ? Math.sin(phase * Math.PI * 2) * 0.18 : breath * 0.06;
    cape.rotation.x = 0.2 + capeSwing + (blocking ? 0.08 : 0);
    capeHem.rotation.x = 0.35 + capeSwing * 1.4;
    capeHem.rotation.z = capeSwing * 0.2;
    head.rotation.x = breath * 0.05 + (swung ? -swordGrp.rotation.x * 0.15 : 0);
    head.rotation.z = hit * 0.25;
    plume.rotation.z = Math.sin(time * 2.4) * 0.08 + (moving ? armOpp * 0.12 : 0);
    spine.rotation.x = (swung ? swordGrp.rotation.x * 0.12 : breath * 0.02) + hit * 0.45;
    spine.rotation.z = hit * -0.18 + (swung ? -0.12 : 0);
    knight.userData.pose = {
      phase,
      walkBlend,
      sx: swordGrp.rotation.x,
      sz: swordGrp.rotation.z,
      moving
    };
    if (downed) {
      visual.rotation.z += (1.15 - visual.rotation.z) * Math.min(1, dt * 3);
      visual.position.y += (0.15 - visual.position.y) * Math.min(1, dt * 3);
    } else {
      visual.rotation.z += (0 - visual.rotation.z) * Math.min(1, dt * 6);
    }
  }

  return {
    swordGrp,
    shieldMesh: shield,
    skin,
    gold,
    rig,
    update
  };
}
