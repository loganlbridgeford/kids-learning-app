import {
  paintContactShadow,
  canvasTex,
  paintGlowHalo,
  seeded
} from "../storybook-paint.js";
import {
  addSkyDome,
  makeStoneHouse
} from "../stage.js";

function paintCampGround(THREE) {
  const size = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  const rand = seeded(21);
  const world = 116;
  const toPx = (x, z) => [((x + world / 2) / world) * size, ((z + world / 2) / world) * size];
  const img = g.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = rand();
      const grain = (n - 0.5) * 34;
      const ripple = Math.sin(x * 0.055 + y * 0.018) * 9 + Math.sin(y * 0.041 + x * 0.01) * 6;
      const pack = Math.sin(x * 0.011 + y * 0.007) * Math.cos(y * 0.009 - x * 0.006) * 10;
      const i = (y * size + x) * 4;
      data[i] = 168 + grain + ripple + pack;
      data[i + 1] = 128 + grain * 0.78 + ripple * 0.72 + pack * 0.7;
      data[i + 2] = 78 + grain * 0.42 + ripple * 0.32 + pack * 0.35;
      data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = "rgba(150, 112, 70, 0.16)";
  g.lineWidth = 1.2;
  for (let i = 0; i < 180; i++) {
    const y = rand() * size;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(size * 0.3, y + (rand() - 0.5) * 18, size * 0.7, y + (rand() - 0.5) * 18, size, y + (rand() - 0.5) * 10);
    g.stroke();
  }
  const path = g.createLinearGradient(...toPx(0, -8), ...toPx(0.4, 8));
  path.addColorStop(0, "rgba(108, 82, 52, 0)");
  path.addColorStop(0.4, "rgba(118, 90, 56, 0.28)");
  path.addColorStop(1, "rgba(108, 82, 52, 0)");
  g.strokeStyle = path;
  g.lineWidth = 92;
  g.lineCap = "round";
  g.beginPath();
  const [px0, py0] = toPx(0, -7.5);
  const [px1, py1] = toPx(0.15, 1.2);
  const [px2, py2] = toPx(0.4, 7.5);
  g.moveTo(px0, py0);
  g.quadraticCurveTo(px1, py1, px2, py2);
  g.stroke();
  for (let i = 0; i < 1400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.4 + rand() * 4.8;
    g.fillStyle = i % 3 === 0 ? "rgba(78, 60, 42, 0.78)" : i % 3 === 1 ? "rgba(186, 154, 108, 0.62)" : "rgba(58, 44, 30, 0.7)";
    g.beginPath();
    g.ellipse(x, y, r, r * (0.45 + rand() * 0.45), rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "rgba(72, 88, 42, 0.72)";
  g.lineWidth = 2.1;
  for (let i = 0; i < 720; i++) {
    const x = rand() * size;
    const y = rand() * size;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rand() - 0.5) * 7, y - 7 - rand() * 11);
    g.stroke();
  }
  g.fillStyle = "rgba(48, 34, 22, 0.35)";
  for (let i = 0; i < 9000; i++) {
    g.fillRect(rand() * size, rand() * size, 1, 1);
  }
  const tex = canvasTex(THREE, canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.96,
    metalness: 0.01,
    emissive: 0x3a2818,
    emissiveMap: tex,
    emissiveIntensity: 0.04
  });
}

function rugTexture(THREE, a, b) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const g = canvas.getContext("2d");
  g.fillStyle = a;
  g.fillRect(0, 0, 256, 160);
  g.fillStyle = b;
  g.fillRect(0, 0, 256, 14);
  g.fillRect(0, 146, 256, 14);
  g.fillRect(0, 0, 14, 160);
  g.fillRect(242, 0, 14, 160);
  for (let y = 28; y < 140; y += 16) {
    g.fillStyle = y % 32 === 28 ? "rgba(232, 206, 150, 0.35)" : "rgba(40, 18, 12, 0.22)";
    g.fillRect(22, y, 212, 6);
  }
  for (let x = 36; x < 220; x += 28) {
    g.fillStyle = "rgba(212, 168, 88, 0.28)";
    g.fillRect(x, 24, 8, 112);
  }
  return canvasTex(THREE, canvas);
}

function dressCamp(THREE, scene, solid, plantSceneryShadow) {
  const dressing = [];
  const rockMats = [
    new THREE.MeshStandardMaterial({ color: 0x8a6a4c, roughness: 0.94 }),
    new THREE.MeshStandardMaterial({ color: 0x6e5340, roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ color: 0xa07a56, roughness: 0.93 })
  ];
  for (const [x, z, s] of [
    [-9.4, 6.2, 1.15], [8.8, 6.6, 0.95], [-11.2, -1.4, 1.35], [10.6, -1.8, 1.2],
    [-8.2, -8.4, 0.85], [9.4, -8.1, 1.05], [-13.5, 3.2, 1.5], [13.2, 2.6, 1.4]
  ]) {
    const outcrop = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s * (0.42 - i * 0.03), 0), rockMats[i % 3]);
      rock.scale.set(1.15, 0.62 + (i % 3) * 0.08, 0.9);
      rock.position.set((i - 2.5) * s * 0.26, s * (0.18 + (i % 3) * 0.16), ((i % 2) - 0.5) * s * 0.28);
      rock.rotation.set(i * 0.2, x * 0.12 + i * 0.4, (i % 2 ? 0.12 : -0.1));
      rock.castShadow = true;
      rock.receiveShadow = true;
      outcrop.add(rock);
    }
    outcrop.position.set(x, 0, z);
    scene.add(outcrop);
    dressing.push(outcrop);
    solid(x, z, s * 0.7);
    plantSceneryShadow(x, z, s * 0.9);
  }
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x8a7358, roughness: 0.95 });
  for (const [x, z, s] of [
    [-1.1, -3.4, 0.09], [1.6, -3.1, 0.07], [-0.4, 0.8, 0.08], [2.2, 0.4, 0.06],
    [-2.8, -1.6, 0.1], [3.4, -1.8, 0.08], [0.9, 2.4, 0.07], [-3.2, 0.2, 0.09]
  ]) {
    const pebble = new THREE.Mesh(new THREE.SphereGeometry(s, 7, 5), pebbleMat);
    pebble.position.set(x, s * 0.28, z);
    pebble.scale.set(1.35, 0.42, 1.1);
    pebble.receiveShadow = true;
    scene.add(pebble);
    dressing.push(pebble);
  }
  const scrubMat = new THREE.MeshStandardMaterial({ color: 0x6a6238, roughness: 0.9 });
  const palmTrunk = new THREE.MeshStandardMaterial({ color: 0x6a4a2c, roughness: 0.88 });
  const palmLeaf = new THREE.MeshStandardMaterial({ color: 0x3f7a34, roughness: 0.78, side: THREE.DoubleSide });
  for (const [x, z] of [[-7.2, 5.4], [7.6, 5.1], [-8.8, 0.6], [8.4, 0.2], [-3.4, -7.2], [4.2, -7.4], [-10.4, -5.2], [11.1, -4.6]]) {
    const tuft = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.38 + (i % 3) * 0.08, 4), scrubMat);
      blade.position.set((i - 2.5) * 0.07, 0.18, ((i % 2) - 0.5) * 0.08);
      blade.rotation.z = (i - 2.5) * 0.14;
      tuft.add(blade);
    }
    tuft.position.set(x, 0, z);
    scene.add(tuft);
    dressing.push(tuft);
  }
  for (const [x, z, h] of [[-12.4, 7.8, 3.4], [16.4, 4.2, 3.1], [-14.2, -6.8, 2.8], [16.8, -5.2, 3.0], [-9.6, 9.4, 2.6], [16.2, 13.4, 2.7], [-12.2, -12.4, 2.9], [12.6, -12.6, 3.0]]) {
    const palm = makePalm(THREE, palmTrunk, palmLeaf, h);
    palm.position.set(x, 0, z);
    scene.add(palm);
    dressing.push(palm);
    solid(x, z, 0.35);
    plantSceneryShadow(x, z, 0.7);
  }
  for (const [x, z] of [[-5.6, -4.8], [5.8, -4.6], [-4.6, -2.2], [4.8, -1.6], [-1.6, 2.8], [2.1, 3.1], [-5.2, 0.4], [5.4, 0.8], [6.4, -3.2], [-3.6, 3.6]]) {
    const tuft = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.42 + (i % 3) * 0.1, 4), scrubMat);
      blade.position.set((i - 3) * 0.06, 0.2, ((i % 2) - 0.5) * 0.07);
      blade.rotation.z = (i - 3) * 0.16;
      tuft.add(blade);
    }
    tuft.position.set(x, 0, z);
    scene.add(tuft);
    dressing.push(tuft);
  }
  const rugs = [
    [-3.3, -3.6, 0.3, "#7a342c", "#d4b06a"],
    [3.5, -3.4, -0.25, "#6a3a28", "#c8a45e"]
  ];
  for (const [x, z, yaw, a, b] of rugs) {
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.05),
      new THREE.MeshStandardMaterial({ map: rugTexture(THREE, a, b), roughness: 0.9 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.rotation.z = yaw;
    rug.position.set(x, 0.02, z);
    rug.receiveShadow = true;
    scene.add(rug);
    dressing.push(rug);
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

function makePavilion(THREE, cloth, trim) {
  const g = new THREE.Group();
  const clothMat = new THREE.MeshStandardMaterial({ color: cloth, roughness: 0.9, side: THREE.DoubleSide });
  const trimMat = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.78, side: THREE.DoubleSide });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.86 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd8c49a, roughness: 0.74 });
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.07, 2.95), clothMat);
  roofL.position.set(-0.62, 1.78, 0);
  roofL.rotation.z = 0.72;
  roofL.castShadow = true;
  g.add(roofL);
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.07, 2.95), clothMat);
  roofR.position.set(0.62, 1.78, 0);
  roofR.rotation.z = -0.72;
  roofR.castShadow = true;
  g.add(roofR);
  const eaveL = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.05, 0.16), trimMat);
  eaveL.position.set(-0.7, 1.22, 1.42);
  eaveL.rotation.z = 0.72;
  g.add(eaveL);
  const eaveR = eaveL.clone();
  eaveR.position.x = 0.7;
  eaveR.rotation.z = -0.72;
  g.add(eaveR);
  const valance = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.22, 0.05), trimMat);
  valance.position.set(0, 1.28, 1.46);
  g.add(valance);
  const interior = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x2a1810, roughness: 1, emissive: 0x8a4a1c, emissiveIntensity: 0.7 })
  );
  interior.position.set(0, 0.68, 1.2);
  g.add(interior);
  const doorwayGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffc878 })
  );
  doorwayGlow.position.set(0, 0.92, 1.28);
  g.add(doorwayGlow);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.22, 2.45), clothMat);
  wallL.position.set(-1.22, 0.64, 0);
  wallL.castShadow = true;
  g.add(wallL);
  const wallR = wallL.clone();
  wallR.position.x = 1.22;
  g.add(wallR);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.22, 0.06), clothMat);
  back.position.set(0, 0.64, -1.28);
  g.add(back);
  const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.7), trimMat);
  flapL.position.set(-0.52, 0.64, 1.34);
  flapL.rotation.y = 0.62;
  g.add(flapL);
  const flapR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.7), trimMat);
  flapR.position.set(0.52, 0.64, 1.34);
  flapR.rotation.y = -0.62;
  g.add(flapR);
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.15, 7), poleMat);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.y = 2.38;
  ridge.castShadow = true;
  g.add(ridge);
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.06), trimMat);
  band.position.set(0, 1.16, 1.3);
  g.add(band);
  for (const [x, z, h] of [[0, 1.22, 2.42], [0, -1.22, 2.42], [-1.22, 1.22, 1.28], [1.22, 1.22, 1.28], [-1.22, -1.22, 1.22], [1.22, -1.22, 1.22]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, h, 7), poleMat);
    pole.position.set(x, h / 2, z);
    pole.castShadow = true;
    g.add(pole);
  }
  for (const [x, z] of [[-1.95, 1.82], [1.95, 1.82], [-1.95, -1.78], [1.95, -1.78]]) {
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 0.38, 6), poleMat);
    stake.position.set(x, 0.14, z);
    stake.rotation.z = x > 0 ? -0.18 : 0.18;
    g.add(stake);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.72, 5), ropeMat);
    rope.position.set((x + Math.sign(x) * 1.22) * 0.5, 0.78, (z + Math.sign(z) * 1.22) * 0.5);
    rope.lookAt(new THREE.Vector3(x, 0.08, z));
    rope.rotateX(Math.PI / 2);
    g.add(rope);
  }
  const lantern = new THREE.PointLight(0xffc078, 4.2, 6.2, 2);
  lantern.position.set(0, 1.2, 0.15);
  g.add(lantern);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd090 })
  );
  glow.position.set(0, 1.08, 0.2);
  g.add(glow);
  return g;
}

function frondGeometry(THREE) {
  const seg = 8;
  const pos = [];
  const idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const z = 0.08 + t * 1.65;
    const y = 0.34 * Math.sin(t * 1.05) - t * t * 0.95;
    const w = 0.03 + Math.sin(t * Math.PI) * 0.22;
    pos.push(-w, y, z, w, y, z);
  }
  for (let i = 0; i < seg; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
function makePalm(THREE, trunkMat, leafMat, h) {
  const palm = new THREE.Group();
  const rings = 5;
  for (let i = 0; i < rings; i++) {
    const seg = h / rings;
    const top = Math.max(0.045, 0.15 - (i + 1) * 0.02);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(top, 0.15 - i * 0.02, seg, 7), trunkMat);
    trunk.position.set(Math.sin(0.08) * i * 0.04, seg * (i + 0.5), 0);
    trunk.castShadow = true;
    palm.add(trunk);
  }
  const frond = frondGeometry(THREE);
  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.Mesh(frond, leafMat);
    leaf.position.y = h - 0.05;
    leaf.rotation.y = (i / 8) * Math.PI * 2 + 0.15;
    leaf.rotation.z = i % 2 ? 0.12 : -0.1;
    leaf.castShadow = true;
    palm.add(leaf);
  }
  return palm;
}

function brickTexture(THREE, base, mortar) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = mortar;
  g.lineWidth = 4;
  for (let y = 0; y <= 256; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y);
    g.stroke();
    const off = ((y / 32) % 2) * 28;
    for (let x = off; x < 256; x += 56) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 32);
      g.stroke();
    }
  }
  const tex = canvasTex(THREE, canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 1.2);
  return tex;
}

function makeStoneFire(THREE, x, z, haloMap) {
  const fire = new THREE.Group();
  fire.position.set(x, 0, z);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6a5a4c, roughness: 0.95 });
  const stoneDark = new THREE.MeshStandardMaterial({ color: 0x4a3e34, roughness: 0.96 });
  const logMat = new THREE.MeshStandardMaterial({ color: 0x1a120e, roughness: 0.94 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xff6a22, emissive: 0xff4a10, emissiveIntensity: 0.85, roughness: 0.7 });
  const stoneSpec = [
    [0.46, 0.04, 0.14, 0.1], [-0.38, 0.18, 0.12, 0.16], [0.12, 0.44, 0.16, 0.11],
    [-0.2, -0.42, 0.13, 0.15], [0.4, -0.28, 0.11, 0.12], [-0.46, -0.08, 0.15, 0.1],
    [0.22, -0.46, 0.1, 0.14], [-0.08, 0.4, 0.12, 0.09]
  ];
  for (let i = 0; i < stoneSpec.length; i++) {
    const [sx, sz, sw, sd] = stoneSpec[i];
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), i % 2 ? stoneDark : stoneMat);
    stone.scale.set(sw / 0.09, 0.78, sd / 0.09);
    stone.position.set(sx * 1.2, 0.12, sz * 1.2);
    stone.rotation.y = i * 0.7;
    stone.castShadow = true;
    fire.add(stone);
  }
  for (const [yaw, y, len] of [[0.35, 0.1, 0.42], [-0.85, 0.12, 0.38], [1.55, 0.09, 0.36], [2.4, 0.11, 0.34]]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, len, 6), logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = yaw;
    log.position.y = y;
    log.castShadow = true;
    fire.add(log);
  }
  const ember = new THREE.Mesh(new THREE.CircleGeometry(0.2, 10), emberMat);
  ember.rotation.x = -Math.PI / 2;
  ember.position.y = 0.045;
  fire.add(ember);
  const flames = [];
  for (const [y, s, color] of [[0.42, 0.52, 0xff6a1e], [0.72, 0.38, 0xff9a32], [1.02, 0.26, 0xffd078], [1.28, 0.16, 0xfff3c8]]) {
    const wisp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloMap, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.92
    }));
    wisp.position.y = y;
    wisp.scale.set(s * 0.78, s * 1.85, 1);
    fire.add(wisp);
    flames.push(wisp);
  }
  const light = new THREE.PointLight(0xff9a42, 10, 9, 1.7);
  light.position.y = 0.7;
  fire.add(light);
  fire.userData.embers = flames;
  fire.userData.light = light;
  return fire;
}

function desertHills(THREE, scene) {
  const hills = [];
  const dune = new THREE.MeshStandardMaterial({ color: 0xd2b48a, roughness: 1 });
  const far = new THREE.MeshStandardMaterial({ color: 0xc4a278, roughness: 1 });
  const geo = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, sx, sy, kind] of [
    [-14, -24, 7.2, 0.7, 0], [1.4, -25.2, 8.4, 0.85, 0], [13.2, -23.6, 6.6, 0.62, 0],
    [-18, -31, 9.5, 1.15, 1], [2, -33, 12, 1.35, 1], [20, -30, 8.6, 1.05, 1]
  ]) {
    const hill = new THREE.Mesh(geo, kind ? far : dune);
    hill.scale.set(sx, sy, sx * 0.62);
    hill.position.set(x, 0, z);
    scene.add(hill);
    hills.push(hill);
  }
  return hills;
}

function makeBabel(THREE) {
  const babel = new THREE.Group();
  babel.position.set(12.2, 0, 10.6);
  const mud = new THREE.MeshStandardMaterial({ map: brickTexture(THREE, "#c4784a", "rgba(92, 48, 28, 0.55)"), roughness: 0.9 });
  const sand = new THREE.MeshStandardMaterial({ map: brickTexture(THREE, "#d4a06a", "rgba(120, 72, 40, 0.5)"), roughness: 0.88 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xa05a38, roughness: 0.92 });
  const h = 1.15;
  for (let tier = 0; tier < 5; tier++) {
    const sz = 5.6 - tier * 0.82;
    const blk = new THREE.Mesh(new THREE.BoxGeometry(sz, h, sz), tier % 2 ? sand : mud);
    blk.position.y = tier * h + h / 2;
    blk.castShadow = true;
    blk.receiveShadow = true;
    babel.add(blk);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(sz + 0.22, 0.14, sz + 0.22), trim);
    lip.position.y = tier * h + h;
    babel.add(lip);
  }
  const rise = 0.32;
  const run = 0.34;
  const steps = 18;
  for (let step = 0; step < steps; step++) {
    const tier = Math.min(4, Math.floor((step * rise + 0.04) / h));
    const half = (5.6 - tier * 0.82) / 2;
    const top = (step + 1) * rise;
    const back = -half + 0.1;
    const front = back - 0.42 - (steps - 1 - step) * run;
    const stair = new THREE.Mesh(new THREE.BoxGeometry(1.72, top, back - front), sand);
    stair.position.set(0, top / 2, (front + back) / 2);
    stair.castShadow = true;
    stair.receiveShadow = true;
    babel.add(stair);
  }
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 1.5), sand);
  crown.position.y = 5 * 1.15 + 0.28;
  crown.castShadow = true;
  babel.add(crown);
  for (const [x, z] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) {
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.4, 0.42), trim);
    buttress.position.set(x, 1.2, z);
    buttress.castShadow = true;
    babel.add(buttress);
  }
  return babel;
}

function makeOffering(THREE) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4528, roughness: 0.84 });
  const bread = new THREE.MeshStandardMaterial({ color: 0xd8b06a, roughness: 0.78 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe0b84a, roughness: 0.32, metalness: 0.55, emissive: 0x8a6418, emissiveIntensity: 0.18 });
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.62), wood);
  table.position.y = 0.42;
  table.castShadow = true;
  g.add(table);
  for (const x of [-0.46, 0.46]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.08), wood);
    leg.position.set(x, 0.2, 0);
    g.add(leg);
  }
  for (const [x, z] of [[-0.28, 0.08], [-0.08, -0.1], [0.12, 0.06]]) {
    const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), bread);
    loaf.scale.set(1.25, 0.55, 0.85);
    loaf.position.set(x, 0.52, z);
    g.add(loaf);
  }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.16, 10), gold);
  cup.position.set(0.34, 0.54, 0.02);
  g.add(cup);
  const pitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 10), gold);
  pitcher.position.set(0.42, 0.57, -0.14);
  g.add(pitcher);
  g.scale.setScalar(1.45);
  g.visible = false;
  return g;
}

function contactBlob(THREE, map, r) {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(r, 18),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.4 })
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
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }));
  halo.scale.set(0.72, 0.72, 1);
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
  const boxes = [];
  function solid(x, z, r) { solids.push({ x, z, r }); }
  function tentBox(x, z, rot, scale) {
    const hx = 1.48 * scale + 0.28;
    const hz = 1.68 * scale + 0.28;
    const c = Math.abs(Math.cos(rot));
    const s = Math.abs(Math.sin(rot));
    const ex = hx * c + hz * s;
    const ez = hx * s + hz * c;
    boxes.push({ minX: x - ex, maxX: x + ex, minZ: z - ez, maxZ: z + ez });
  }

  const groundMat = paintCampGround(THREE);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(116, 116).rotateX(-Math.PI / 2), groundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  const skyDome = addSkyDome(THREE, scene, {
    top: "#1a2438",
    mid: "#6a4a48",
    horizon: "#c48458",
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
    const blob = plantShadow(x, z, Math.min(r, 0.28));
    blob.material.opacity = 0.12;
    sceneryBlobs.push(blob);
    return blob;
  }

  const tents = [];
  const tentSpecs = [
    [-5.8, 4.6, 0.4 + Math.PI, "#925734", "#d9b47a"],
    [6.0, 4.2, -0.5 + Math.PI, "#6b4735", "#c8a16b"],
    [-7.2, -5.4, 1.1 + Math.PI, "#4e5c78", "#d8c08c"],
    [12.6, -9.4, 0.3 + Math.PI, "#8a4834", "#dec08e"]
  ];
  for (const [tx, tz, rot, c1, c2] of tentSpecs) {
    const tg = makePavilion(THREE, c1, c2);
    tg.position.set(tx, 0, tz);
    tg.rotation.y = rot;
    tg.scale.setScalar(1.16);
    scene.add(tg);
    tents.push(tg);
    tentBox(tx, tz, rot, 1.16);
    plantSceneryShadow(tx, tz, 1.35);
  }

  const campfires = [];
  const haloMap = paintGlowHalo(THREE);
  for (const [fx, fz] of [[-3.8, 1.4], [-2.2, 2.8], [3.9, 1.8]]) {
    const cf = makeStoneFire(THREE, fx, fz, haloMap);
    scene.add(cf);
    campfires.push(cf);
    solid(fx, fz, 1.35);
    plantSceneryShadow(fx, fz, 0.62);
  }

  const houses = [];
  for (const [hx, hz, hw, hh, hd, col, yaw] of [
    [-17.4, 13.2, 4.4, 3.8, 3.8, 0x7a654f, 0.5],
    [18.2, 13.6, 4.2, 3.6, 3.6, 0x705b46, -0.45]
  ]) {
    const sh = makeStoneHouse(THREE, hw, hh, hd, { color: col, trim: 0x4d3c2e });
    sh.position.set(hx, 0, hz);
    sh.rotation.y = yaw;
    scene.add(sh);
    houses.push(sh);
    solid(hx, hz, 2.2);
  }

  const torches = [];
  for (const [tx, tz] of [[-4.4, 0.6], [3.6, 0.8], [-5.4, 1.6], [5.5, 1.4]]) {
    const torch = makeTorch(THREE, haloMap);
    torch.position.set(tx, 0, tz);
    scene.add(torch);
    torches.push(torch);
    solid(tx, tz, 0.22);
    plantSceneryShadow(tx, tz, 0.28);
  }

  const babel = makeBabel(THREE);
  const babelBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.2, 6),
    new THREE.MeshBasicMaterial({ color: 0xffdf96, transparent: true, opacity: 0, depthWrite: false })
  );
  babelBeam.visible = false;
  babel.add(babelBeam);
  scene.add(babel);

  const dressing = dressCamp(THREE, scene, solid, plantSceneryShadow);
  const tentGear = [];
  const hills = desertHills(THREE, scene);
  const offering = makeOffering(THREE);
  offering.position.set(0.05, 0, -1.58);
  scene.add(offering);

  const victorySet = [];
  const victoryTent = makePavilion(THREE, "#8a4a32", "#e0c088");
  victoryTent.position.set(0.1, 0, 4.55);
  victoryTent.rotation.y = Math.PI;
  victoryTent.scale.setScalar(1.05);
  scene.add(victoryTent);
  victorySet.push(victoryTent);
  const palmTrunk = new THREE.MeshStandardMaterial({ color: 0x6a4a2c, roughness: 0.88 });
  const palmLeaf = new THREE.MeshStandardMaterial({ color: 0x3f7a34, roughness: 0.78, side: THREE.DoubleSide });
  for (const [x, z, h] of [[-2.7, 3.5, 3.2], [2.9, 3.7, 3.0]]) {
    const palm = makePalm(THREE, palmTrunk, palmLeaf, h);
    palm.position.set(x, 0, z);
    scene.add(palm);
    victorySet.push(palm);
  }
  const victoryHill = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xc49262, roughness: 1, emissive: 0x6a4428, emissiveIntensity: 0.2 })
  );
  victoryHill.scale.set(9, 2.2, 5);
  victoryHill.position.set(0.4, 0.4, 11.5);
  scene.add(victoryHill);
  victorySet.push(victoryHill);
  for (const obj of victorySet) obj.visible = false;

  const hemi = new THREE.HemisphereLight(0xc8b090, 0x4a3424, 0.86);
  scene.add(hemi);
  scene.add(new THREE.AmbientLight(0x3a2c28, 0.32));
  const fill = new THREE.DirectionalLight(0xffc898, 0.42);
  fill.position.set(3, 9, 7);
  scene.add(fill);
  const campGlow = new THREE.PointLight(0xffb060, 18, 18, 1.6);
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

  function showCamp(on) {
    for (const obj of [...tents, ...campfires, ...houses, ...torches, ...sceneryBlobs, ...dressing, ...tentGear]) obj.visible = on;
  }

  function tick(t, fxSys) {
    for (const cf of campfires) {
      const flick = Math.sin(t * 12 + cf.position.x) * 0.12;
      for (const wisp of cf.userData.embers || []) {
        wisp.material.opacity = 0.62 + flick;
        wisp.scale.y = wisp.scale.x * (1.25 + flick);
      }
      if (cf.userData.light) cf.userData.light.intensity = 9.2 + flick * 4;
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
    skyDome.setMood("#243656", "#c47858", "#f0b070", 0.18);
    hemi.intensity = 1.02;
    moon.intensity = 1.05;
    babel.visible = true;
    offering.visible = false;
    showCamp(true);
    for (const hill of hills) hill.visible = true;
    for (const obj of victorySet) obj.visible = false;
  }

  function setFight() {
    skyDome.setMood("#0b1220", "#1c2a40", "#4a3428", 0.85);
    hemi.intensity = 0.72;
    moon.intensity = 1.02;
    babel.visible = false;
    babelBeam.visible = false;
    offering.visible = false;
    showCamp(true);
    for (const hill of hills) hill.visible = false;
    for (const obj of victorySet) obj.visible = false;
  }

  function setVictory() {
    skyDome.setMood("#4e78b0", "#f0c078", "#ffe0a0", 0.02);
    hemi.intensity = 1.12;
    moon.intensity = 1.2;
    babel.visible = false;
    babelBeam.visible = false;
    offering.visible = true;
    showCamp(true);
    for (const hill of hills) hill.visible = true;
    for (const obj of victorySet) obj.visible = true;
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
    offering,
    hemi,
    moon,
    solids,
    boxes,
    blobs,
    plantShadow,
    tick,
    setNight,
    setFight,
    setVictory
  };
}
