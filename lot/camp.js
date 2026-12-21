import {
  paintContactShadow,
  canvasTex,
  createFlameMaterial,
  paintGlowHalo,
  seeded
} from "../storybook-paint.js";
import {
  makeBedouinTent,
  makeCampfire,
  stepCampfire,
  addSkyDome,
  makeStoneHouse
} from "../stage.js";

function paintCampGround(THREE) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  const rand = seeded(21);
  const world = 116;
  const toPx = (x, z) => [((x + world / 2) / world) * size, ((z + world / 2) / world) * size];
  g.fillStyle = "#4a3828";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 140; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 28 + rand() * 110;
    g.fillStyle = i % 3 === 0 ? "rgba(62, 46, 32, 0.28)" : i % 3 === 1 ? "rgba(86, 64, 42, 0.22)" : "rgba(54, 42, 34, 0.2)";
    g.beginPath();
    g.ellipse(x, y, r, r * 0.72, rand() * 2, 0, Math.PI * 2);
    g.fill();
  }
  const path = g.createLinearGradient(...toPx(0, -8), ...toPx(0.4, 8));
  path.addColorStop(0, "rgba(92, 70, 46, 0)");
  path.addColorStop(0.35, "rgba(108, 82, 52, 0.5)");
  path.addColorStop(0.7, "rgba(98, 74, 48, 0.38)");
  path.addColorStop(1, "rgba(82, 62, 42, 0)");
  g.strokeStyle = path;
  g.lineWidth = 78;
  g.lineCap = "round";
  g.beginPath();
  const [px0, py0] = toPx(0, -7.5);
  const [px1, py1] = toPx(0.15, 1.2);
  const [px2, py2] = toPx(0.4, 7.5);
  g.moveTo(px0, py0);
  g.quadraticCurveTo(px1, py1, px2, py2);
  g.stroke();
  for (const [fx, fz] of [[-1.6, 0.3], [-4.8, 1.6], [4.6, 1.4], [0.2, 0.6]]) {
    const [cx, cy] = toPx(fx, fz);
    const glow = g.createRadialGradient(cx, cy, 8, cx, cy, 92);
    glow.addColorStop(0, "rgba(232, 168, 86, 0.5)");
    glow.addColorStop(0.45, "rgba(186, 118, 58, 0.22)");
    glow.addColorStop(1, "rgba(186, 118, 58, 0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(cx, cy, 92, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "rgba(38, 28, 20, 0.28)";
  for (let i = 0; i < 520; i++) {
    g.beginPath();
    g.arc(rand() * size, rand() * size, 0.8 + rand() * 1.8, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "rgba(72, 58, 36, 0.35)";
  g.lineWidth = 1.2;
  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rand() - 0.5) * 7, y - 4 - rand() * 6);
    g.stroke();
  }
  g.fillStyle = "rgba(92, 78, 58, 0.45)";
  for (let i = 0; i < 90; i++) {
    g.beginPath();
    g.ellipse(rand() * size, rand() * size, 1.4 + rand() * 2.4, 1.1 + rand() * 1.6, rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
  const tex = canvasTex(THREE, canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.9,
    metalness: 0.02,
    emissive: 0x3a2a1c,
    emissiveMap: tex,
    emissiveIntensity: 0.16
  });
}

function contactBlob(THREE, map, r) {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(r, 18),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.92 })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  mesh.renderOrder = 1;
  return mesh;
}

function makeTorch(THREE, flameMat, haloMap) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.06, 1.55, 7),
    new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.9 })
  );
  pole.position.y = 0.78;
  pole.castShadow = true;
  g.add(pole);
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.07, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.7, metalness: 0.2 })
  );
  cup.position.y = 1.58;
  g.add(cup);
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.52), flameMat);
  flame.position.y = 1.86;
  g.add(flame);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(1.4, 1.4, 1);
  halo.position.y = 1.82;
  g.add(halo);
  const light = new THREE.PointLight(0xff9a42, 8, 11, 1.8);
  light.position.y = 1.7;
  g.add(light);
  g.userData.torch = { flame, light, phase: Math.random() * 6 };
  return g;
}

export function buildCamp(THREE, scene) {
  const solids = [];
  function solid(x, z, r) { solids.push({ x, z, r }); }

  const groundMat = paintCampGround(THREE);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(116, 116).rotateX(-Math.PI / 2), groundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  const skyDome = addSkyDome(THREE, scene, {
    top: "#070b16",
    mid: "#152038",
    horizon: "#3a2a22",
    moonColor: 0xf4e8c8,
    moonX: -24,
    moonY: 32,
    moonZ: 44
  });

  const shadowMap = paintContactShadow(THREE);
  const blobs = [];
  const sceneryBlobs = [];
  function plantShadow(x, z, r) {
    const blob = contactBlob(THREE, shadowMap, r);
    blob.position.set(x, 0.03, z);
    scene.add(blob);
    blobs.push(blob);
    return blob;
  }
  function plantSceneryShadow(x, z, r) {
    const blob = plantShadow(x, z, r);
    sceneryBlobs.push(blob);
    return blob;
  }

  const tents = [];
  const tentSpecs = [
    [-4.9, 3.8, 0.4, "#925734", "#d9b47a"],
    [5.1, 3.4, -0.5, "#6b4735", "#c8a16b"],
    [-6.4, -4.6, 1.1, "#4e5c78", "#d8c08c"],
    [6.5, -4.8, 0.3, "#8a4834", "#dec08e"]
  ];
  for (const [tx, tz, rot, c1, c2] of tentSpecs) {
    const tg = makeBedouinTent(THREE, c1, c2);
    tg.position.set(tx, 0, tz);
    tg.rotation.y = rot;
    tg.traverse((obj) => { if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; } });
    scene.add(tg);
    tents.push(tg);
    solid(tx, tz, 1.25);
    plantSceneryShadow(tx, tz, 1.35);
  }

  const campfires = [];
  const flameMats = [];
  const haloMap = paintGlowHalo(THREE);
  for (const [fx, fz] of [[-1.6, 0.3], [-3.6, 1.8], [3.7, 1.6]]) {
    const cf = makeCampfire(THREE, fx, fz);
    const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.05), createFlameMaterial(THREE, fx + fz));
    flame.position.y = 0.62;
    cf.add(flame);
    flameMats.push(flame.material);
    scene.add(cf);
    campfires.push(cf);
    solid(fx, fz, 0.55);
    plantSceneryShadow(fx, fz, 0.62);
  }

  const houses = [];
  for (const [hx, hz, hw, hh, hd, col, yaw] of [
    [-14.2, 11.6, 4.4, 3.8, 3.8, 0x7a654f, 0.5],
    [14.0, 11.2, 4.2, 3.6, 3.6, 0x705b46, -0.45]
  ]) {
    const sh = makeStoneHouse(THREE, hw, hh, hd, { color: col, trim: 0x4d3c2e });
    sh.position.set(hx, 0, hz);
    sh.rotation.y = yaw;
    scene.add(sh);
    houses.push(sh);
    solid(hx, hz, 2.2);
  }

  const torches = [];
  for (const [tx, tz] of [[-2.8, -0.8], [3.1, -0.6], [-5.4, 1.6], [5.5, 1.4]]) {
    const torch = makeTorch(THREE, createFlameMaterial(THREE, tx * 3 + tz), haloMap);
    torch.position.set(tx, 0, tz);
    scene.add(torch);
    torches.push(torch);
    flameMats.push(torch.userData.torch.flame.material);
    solid(tx, tz, 0.22);
    plantSceneryShadow(tx, tz, 0.28);
  }

  const babel = new THREE.Group();
  babel.position.set(12.2, 0, 10.6);
  const bStone = new THREE.MeshStandardMaterial({ color: 0x8a7052, roughness: 0.9 });
  const bTrim = new THREE.MeshStandardMaterial({ color: 0x624d38, roughness: 0.92 });
  for (let tier = 0; tier < 4; tier++) {
    const sz = 4.4 - tier * 0.92;
    const h = 1.45;
    const blk = new THREE.Mesh(new THREE.BoxGeometry(sz, h, sz), tier % 2 ? bTrim : bStone);
    blk.position.y = tier * h + h / 2;
    blk.castShadow = true;
    babel.add(blk);
  }
  const babelBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 1.85, 18, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffdf96, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
  );
  babelBeam.position.y = 14;
  babelBeam.visible = false;
  babel.add(babelBeam);
  scene.add(babel);

  const hemi = new THREE.HemisphereLight(0x8aa0c8, 0x3a2a20, 0.78);
  scene.add(hemi);
  scene.add(new THREE.AmbientLight(0x2a2430, 0.28));
  const fill = new THREE.DirectionalLight(0xffc898, 0.38);
  fill.position.set(3, 9, 7);
  scene.add(fill);
  const campGlow = new THREE.PointLight(0xffb060, 22, 18, 1.6);
  campGlow.position.set(0, 2.4, 0.4);
  scene.add(campGlow);
  const moon = new THREE.DirectionalLight(0xc8d4ee, 1.08);
  moon.position.set(-7, 14, -5);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.left = -22;
  moon.shadow.camera.right = 22;
  moon.shadow.camera.top = 22;
  moon.shadow.camera.bottom = -22;
  moon.shadow.camera.near = 1;
  moon.shadow.camera.far = 50;
  moon.shadow.bias = -0.00035;
  moon.shadow.normalBias = 0.045;
  moon.shadow.radius = 3;
  scene.add(moon);
  scene.add(moon.target);

  function tick(t, fxSys) {
    for (const cf of campfires) stepCampfire(cf, t, fxSys);
    for (const mat of flameMats) mat.uniforms.uTime.value = t;
    for (const torch of torches) {
      const flick = Math.sin(t * 11 + torch.userData.torch.phase) * 0.18;
      torch.userData.torch.light.intensity = 7.4 + flick * 3.2;
      torch.userData.torch.flame.rotation.y = t * 0.4;
    }
  }

  function setNight() {
    skyDome.setMood("#0b1220", "#1c2a40", "#4a3428", 0.85);
    hemi.intensity = 0.72;
    moon.intensity = 1.02;
    babel.visible = true;
    for (const obj of [...tents, ...campfires, ...houses, ...torches, ...sceneryBlobs]) obj.visible = true;
  }

  function setFight() {
    skyDome.setMood("#0b1220", "#1c2a40", "#4a3428", 0.85);
    hemi.intensity = 0.72;
    moon.intensity = 1.02;
    babel.visible = false;
    babelBeam.visible = false;
    for (const obj of [...tents, ...campfires, ...houses, ...torches, ...sceneryBlobs]) obj.visible = true;
  }

  function setVictory() {
    skyDome.setMood("#243656", "#8a6a52", "#e0b070", 0.08);
    hemi.intensity = 1.05;
    moon.intensity = 1.15;
    babel.visible = false;
    babelBeam.visible = false;
    for (const obj of [...tents, ...campfires, ...houses, ...torches, ...sceneryBlobs]) obj.visible = false;
  }

  return {
    ground,
    skyDome,
    campfires,
    tents,
    houses,
    torches,
    babel,
    babelBeam,
    hemi,
    moon,
    solids,
    blobs,
    plantShadow,
    tick,
    setNight,
    setFight,
    setVictory
  };
}
