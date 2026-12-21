import {
  paintContactShadow,
  canvasTex,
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
  g.fillStyle = "#5c432c";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 12 + rand() * 70;
    g.fillStyle = i % 4 === 0 ? "rgba(78, 56, 34, 0.46)" : i % 4 === 1 ? "rgba(154, 116, 72, 0.34)" : i % 4 === 2 ? "rgba(62, 46, 30, 0.4)" : "rgba(176, 138, 88, 0.26)";
    g.beginPath();
    g.ellipse(x, y, r, r * (0.55 + rand() * 0.4), rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 36; i++) {
    const x = rand() * size;
    const y = rand() * size;
    g.fillStyle = "rgba(168, 142, 104, 0.2)";
    g.beginPath();
    g.ellipse(x, y, 16 + rand() * 28, 10 + rand() * 16, rand() * 2, 0, Math.PI * 2);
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
  g.fillStyle = "rgba(36, 24, 16, 0.42)";
  for (let i = 0; i < 2800; i++) {
    g.beginPath();
    g.arc(rand() * size, rand() * size, 0.5 + rand() * 1.8, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "rgba(198, 168, 118, 0.4)";
  for (let i = 0; i < 520; i++) {
    g.beginPath();
    g.ellipse(rand() * size, rand() * size, 1.1 + rand() * 3.2, 0.7 + rand() * 2.0, rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "rgba(48, 34, 22, 0.28)";
  g.lineWidth = 1.4;
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 8 + rand() * 16, y + (rand() - 0.5) * 10, x + 18 + rand() * 22, y + (rand() - 0.5) * 8);
    g.stroke();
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
    roughness: 0.94,
    metalness: 0.01,
    emissive: 0x3a2a1c,
    emissiveMap: tex,
    emissiveIntensity: 0.12
  });
}

function dressCamp(THREE, scene, solid, plantSceneryShadow) {
  const dressing = [];
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x6d5c4c, roughness: 0.96 });
  const rockDark = new THREE.MeshStandardMaterial({ color: 0x4e4338, roughness: 0.97 });
  for (const [x, z, s, dark] of [
    [-9.4, 6.2, 1.15, 0], [8.8, 6.6, 0.95, 1], [-11.2, -1.4, 1.35, 1], [10.6, -1.8, 1.2, 0],
    [-8.2, -8.4, 0.85, 0], [9.4, -8.1, 1.05, 1], [-13.5, 3.2, 1.5, 0], [13.2, 2.6, 1.4, 1]
  ]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), dark ? rockDark : rockMat);
    rock.position.set(x, s * 0.38, z);
    rock.scale.set(1.15, 0.62, 0.95);
    rock.rotation.y = x * 0.2;
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
    dressing.push(rock);
    solid(x, z, s * 0.7);
    plantSceneryShadow(x, z, s * 0.85);
  }
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x8a7358, roughness: 0.95 });
  const pebbleDark = new THREE.MeshStandardMaterial({ color: 0x5c4a38, roughness: 0.96 });
  for (const [x, z, s, dark] of [
    [-1.1, -3.4, 0.09, 0], [1.6, -3.1, 0.07, 1], [-0.4, 0.8, 0.08, 1], [2.2, 0.4, 0.06, 0],
    [-2.8, -1.6, 0.1, 0], [3.4, -1.8, 0.08, 1], [0.9, 2.4, 0.07, 0], [-3.2, 0.2, 0.09, 1],
    [4.1, 0.6, 0.08, 0], [-4.4, -0.6, 0.07, 1], [1.1, -4.6, 0.1, 1], [-1.8, 3.1, 0.08, 0]
  ]) {
    const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), dark ? pebbleDark : pebbleMat);
    pebble.position.set(x, s * 0.35, z);
    pebble.scale.set(1.3, 0.45, 1.05);
    pebble.rotation.y = x;
    pebble.receiveShadow = true;
    scene.add(pebble);
    dressing.push(pebble);
  }
  const scrubMat = new THREE.MeshStandardMaterial({ color: 0x6a6238, roughness: 0.9 });
  for (const [x, z] of [[-7.2, 5.4], [7.6, 5.1], [-8.8, 0.6], [8.4, 0.2], [-3.4, -7.2], [4.2, -7.4], [-10.4, -5.2], [11.1, -4.6]]) {
    const tuft = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.42 + (i % 3) * 0.08, 4), scrubMat);
      blade.position.set((i - 2) * 0.08, 0.2, ((i % 2) - 0.5) * 0.1);
      blade.rotation.z = (i - 2) * 0.12;
      tuft.add(blade);
    }
    tuft.position.set(x, 0, z);
    scene.add(tuft);
    dressing.push(tuft);
  }
  const rugMat = new THREE.MeshStandardMaterial({ color: 0x7a3a32, roughness: 0.88 });
  const rugTrim = new THREE.MeshStandardMaterial({ color: 0xc4a46a, roughness: 0.8 });
  for (const [x, z, yaw] of [[-3.3, -3.6, 0.3], [3.5, -3.4, -0.25]]) {
    const rug = new THREE.Mesh(new THREE.CircleGeometry(0.85, 18), rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.rotation.z = yaw;
    rug.position.set(x, 0.025, z);
    rug.receiveShadow = true;
    scene.add(rug);
    dressing.push(rug);
    const trim = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.85, 18), rugTrim);
    trim.rotation.x = -Math.PI / 2;
    trim.position.set(x, 0.03, z);
    scene.add(trim);
    dressing.push(trim);
  }
  const clay = new THREE.MeshStandardMaterial({ color: 0x8a5436, roughness: 0.72 });
  const clayDark = new THREE.MeshStandardMaterial({ color: 0x5c3824, roughness: 0.78 });
  for (const [x, z, h] of [[-5.6, 2.2, 0.42], [5.8, 1.9, 0.36], [-2.2, 5.4, 0.48], [2.6, 5.2, 0.4]]) {
    const jar = new THREE.Mesh(new THREE.SphereGeometry(h * 0.55, 10, 8), clay);
    jar.scale.set(1, 1.25, 1);
    jar.position.set(x, h * 0.55, z);
    jar.castShadow = true;
    scene.add(jar);
    dressing.push(jar);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.16, h * 0.22, h * 0.28, 8), clayDark);
    neck.position.set(x, h * 1.15, z);
    scene.add(neck);
    dressing.push(neck);
    plantSceneryShadow(x, z, 0.28);
  }
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4528, roughness: 0.86 });
  const sack = new THREE.MeshStandardMaterial({ color: 0xb08958, roughness: 0.9 });
  for (const [x, z] of [[-6.8, -2.6], [7.1, -2.4]]) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.48), wood);
    crate.position.set(x, 0.21, z);
    crate.castShadow = true;
    scene.add(crate);
    dressing.push(crate);
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), sack);
    bag.scale.set(1.15, 0.7, 0.9);
    bag.position.set(x + 0.42, 0.16, z + 0.1);
    scene.add(bag);
    dressing.push(bag);
    plantSceneryShadow(x, z, 0.4);
  }
  return dressing;
}

function stakeTents(THREE, scene, tents) {
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xcbb892, roughness: 0.8 });
  const stakeMat = new THREE.MeshStandardMaterial({ color: 0x4a301c, roughness: 0.9 });
  const extras = [];
  for (const tent of tents) {
    for (const side of [-1, 1]) {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.28, 5), stakeMat);
      const sx = tent.position.x + Math.cos(tent.rotation.y) * side * 1.7;
      const sz = tent.position.z - Math.sin(tent.rotation.y) * side * 1.7;
      stake.position.set(sx, 0.12, sz);
      scene.add(stake);
      extras.push(stake);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.55, 4), ropeMat);
      rope.position.set((tent.position.x + sx) / 2, 0.72, (tent.position.z + sz) / 2);
      rope.lookAt(sx, 0.08, sz);
      rope.rotateX(Math.PI / 2);
      scene.add(rope);
      extras.push(rope);
    }
    const spill = new THREE.PointLight(0xffc078, 3.2, 5.5, 2);
    spill.position.set(tent.position.x, 1.1, tent.position.z);
    scene.add(spill);
    extras.push(spill);
  }
  return extras;
}

function emberFire(THREE, fire, haloMap) {
  const flames = [];
  fire.userData.fire.outer.visible = false;
  fire.userData.fire.inner.visible = false;
  for (const [y, s, color] of [[0.38, 0.95, 0xff6a1e], [0.62, 0.72, 0xff9a32], [0.88, 0.5, 0xffd078], [1.12, 0.32, 0xfff3c8]]) {
    const wisp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloMap, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9
    }));
    wisp.position.y = y;
    wisp.scale.set(s, s * 1.55, 1);
    fire.add(wisp);
    flames.push(wisp);
  }
  fire.userData.embers = flames;
  return flames;
}

function desertHills(THREE, scene) {
  const hills = [];
  const mat = new THREE.MeshStandardMaterial({ color: 0x8a6a52, roughness: 1, emissive: 0x3a2a20, emissiveIntensity: 0.35 });
  const far = new THREE.MeshStandardMaterial({ color: 0x6a584c, roughness: 1, emissive: 0x2a2420, emissiveIntensity: 0.28 });
  const near = new THREE.MeshStandardMaterial({ color: 0x7a5c46, roughness: 1, emissive: 0x34261c, emissiveIntensity: 0.3 });
  for (const [x, z, sx, sy, kind] of [
    [-10, -13.5, 6.2, 2.6, 2], [0.4, -14.8, 7.4, 3.1, 2], [9.2, -13.2, 5.6, 2.4, 2],
    [-16, -20, 9, 3.2, 0], [2, -24, 12, 4.1, 1], [18, -19, 8, 2.8, 0]
  ]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), kind === 1 ? far : kind === 2 ? near : mat);
    hill.scale.set(sx, sy, sx * 0.7);
    hill.position.set(x, sy * 0.22, z);
    scene.add(hill);
    hills.push(hill);
  }
  return hills;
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

function makeTorch(THREE, haloMap) {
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
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloMap, color: 0xff8a32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9
  }));
  flame.position.y = 1.86;
  flame.scale.set(0.42, 0.7, 1);
  g.add(flame);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloMap, color: 0xffe2a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8
  }));
  core.position.y = 1.92;
  core.scale.set(0.22, 0.38, 1);
  g.add(core);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(1.4, 1.4, 1);
  halo.position.y = 1.82;
  g.add(halo);
  const light = new THREE.PointLight(0xff9a42, 8, 11, 1.8);
  light.position.y = 1.7;
  g.add(light);
  g.userData.torch = { flame, core, light, phase: Math.random() * 6 };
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
    const weave = document.createElement("canvas");
    weave.width = weave.height = 128;
    const wg = weave.getContext("2d");
    wg.fillStyle = c1;
    wg.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 3) {
      wg.fillStyle = y % 6 === 0 ? "rgba(255, 230, 190, 0.16)" : "rgba(40, 22, 12, 0.14)";
      wg.fillRect(0, y, 128, 1);
    }
    for (let x = 0; x < 128; x += 4) {
      wg.fillStyle = "rgba(30, 16, 8, 0.1)";
      wg.fillRect(x, 0, 1, 128);
    }
    const weaveTex = new THREE.CanvasTexture(weave);
    weaveTex.colorSpace = THREE.SRGBColorSpace;
    weaveTex.wrapS = THREE.RepeatWrapping;
    weaveTex.wrapT = THREE.RepeatWrapping;
    tg.traverse((obj) => {
      if (!obj.isMesh || !obj.material || !obj.material.map) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.material.map = weaveTex;
      obj.material.roughness = 0.96;
      obj.material.needsUpdate = true;
    });
    scene.add(tg);
    tents.push(tg);
    solid(tx, tz, 1.25);
    plantSceneryShadow(tx, tz, 1.35);
  }

  const campfires = [];
  const haloMap = paintGlowHalo(THREE);
  for (const [fx, fz] of [[-1.6, 0.3], [-3.6, 1.8], [3.7, 1.6]]) {
    const cf = makeCampfire(THREE, fx, fz);
    emberFire(THREE, cf, haloMap);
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
    const torch = makeTorch(THREE, haloMap);
    torch.position.set(tx, 0, tz);
    scene.add(torch);
    torches.push(torch);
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

  const dressing = dressCamp(THREE, scene, solid, plantSceneryShadow);
  const tentGear = stakeTents(THREE, scene, tents);
  const hills = desertHills(THREE, scene);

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
    for (const cf of campfires) {
      stepCampfire(cf, t, fxSys);
      const flick = Math.sin(t * 12 + cf.position.x) * 0.12;
      for (const wisp of cf.userData.embers || []) {
        wisp.material.opacity = 0.62 + flick;
        wisp.scale.y = wisp.scale.x * (1.25 + flick);
      }
    }
    for (const torch of torches) {
      const flick = Math.sin(t * 11 + torch.userData.torch.phase) * 0.18;
      torch.userData.torch.light.intensity = 7.4 + flick * 3.2;
      torch.userData.torch.flame.material.opacity = 0.72 + flick;
      torch.userData.torch.core.material.opacity = 0.62 + flick * 0.6;
      torch.userData.torch.flame.scale.y = 0.62 + flick * 0.4;
    }
  }

  function setNight() {
    skyDome.setMood("#0b1220", "#1c2a40", "#4a3428", 0.85);
    hemi.intensity = 0.72;
    moon.intensity = 1.02;
    babel.visible = true;
    for (const obj of [...tents, ...campfires, ...houses, ...torches, ...sceneryBlobs, ...dressing, ...tentGear, ...hills]) obj.visible = true;
  }

  function setFight() {
    skyDome.setMood("#0b1220", "#1c2a40", "#4a3428", 0.85);
    hemi.intensity = 0.72;
    moon.intensity = 1.02;
    babel.visible = false;
    babelBeam.visible = false;
    for (const obj of [...tents, ...campfires, ...houses, ...torches, ...sceneryBlobs, ...dressing, ...tentGear]) obj.visible = true;
    for (const hill of hills) hill.visible = false;
  }

  function setVictory() {
    skyDome.setMood("#243656", "#8a6a52", "#e0b070", 0.08);
    hemi.intensity = 1.05;
    moon.intensity = 1.15;
    babel.visible = false;
    babelBeam.visible = false;
    for (const obj of [...tents, ...campfires, ...houses, ...torches, ...sceneryBlobs, ...dressing, ...tentGear]) obj.visible = false;
    for (const hill of hills) hill.visible = true;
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
