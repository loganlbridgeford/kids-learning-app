const TAU = Math.PI * 2;

function canvasTex(THREE, canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function hex(n) {
  return "#" + n.toString(16).padStart(6, "0");
}

function shade(n, amt) {
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return (r << 16) | (g << 8) | b;
}

export function clothMaterial(THREE, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = hex(color);
  g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = "rgba(255,255,255,0.07)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(8 + i * 14, 0);
    g.bezierCurveTo(16 + i * 14, 70, 2 + i * 14, 150, 12 + i * 14, 256);
    g.stroke();
    g.strokeStyle = "rgba(40,24,12,0.16)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(12 + i * 14, 0);
    g.bezierCurveTo(6 + i * 14, 90, 18 + i * 14, 170, 8 + i * 14, 256);
    g.stroke();
  }
  g.fillStyle = hex(shade(color, -28));
  g.fillRect(0, 228, 128, 28);
  g.fillStyle = hex(shade(color, 36));
  g.fillRect(8, 232, 112, 6);
  const mat = new THREE.MeshStandardMaterial({
    map: canvasTex(THREE, canvas),
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.02
  });
  return mat;
}

export function furMaterial(THREE, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext("2d");
  g.fillStyle = hex(color);
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 180; i++) {
    const x = (i * 47) % 128;
    const y = (i * 29) % 128;
    g.strokeStyle = i % 3 === 0 ? "rgba(255,255,255,0.14)" : "rgba(40,20,8,0.22)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 2, y + 7);
    g.stroke();
  }
  return new THREE.MeshStandardMaterial({
    map: canvasTex(THREE, canvas),
    color: 0xffffff,
    roughness: 0.78
  });
}

export function woodMaterial(THREE, color, repeat) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const g = canvas.getContext("2d");
  g.fillStyle = hex(color);
  g.fillRect(0, 0, 256, 128);
  const boards = 5;
  for (let i = 0; i < boards; i++) {
    const y = (i * 128) / boards;
    g.fillStyle = hex(shade(color, i % 2 === 0 ? 18 : -22));
    g.fillRect(0, y + 1, 256, 128 / boards - 3);
    g.strokeStyle = "rgba(40,22,8,0.35)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, y + 128 / boards - 2);
    g.lineTo(256, y + 128 / boards - 2);
    g.stroke();
    g.strokeStyle = "rgba(90,50,20,0.25)";
    g.beginPath();
    for (let x = 0; x < 256; x += 8) {
      g.moveTo(x, y + 4);
      g.lineTo(x + Math.sin(i + x) * 3, y + 128 / boards - 6);
    }
    g.stroke();
    g.fillStyle = "#3a2414";
    g.beginPath();
    g.arc(28, y + 10, 2.2, 0, TAU);
    g.arc(220, y + 16, 2.2, 0, TAU);
    g.fill();
  }
  const tex = canvasTex(THREE, canvas);
  tex.repeat.set(repeat || 2, repeat || 1);
  return new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.9 });
}

export function sandMaterial(THREE, wet) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = wet ? "#6a5436" : "#c4a574";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    g.fillStyle = i % 4 === 0 ? "rgba(255,255,255,0.12)" : "rgba(40,24,8,0.16)";
    g.fillRect(x, y, i % 5 === 0 ? 4 : 2, i % 5 === 0 ? 3 : 1);
  }
  if (wet) {
    g.fillStyle = "rgba(80,140,170,0.18)";
    g.beginPath();
    g.ellipse(80, 140, 70, 28, 0.4, 0, TAU);
    g.ellipse(180, 70, 50, 18, -0.3, 0, TAU);
    g.fill();
  }
  const tex = canvasTex(THREE, canvas);
  tex.repeat.set(4, 4);
  return new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: wet ? 0.55 : 0.95 });
}

export function stoneMaterial(THREE, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = hex(color);
  g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 6; row++) {
    const y = row * 42;
    const shift = row % 2 === 0 ? 0 : 28;
    for (let col = -1; col < 6; col++) {
      const x = col * 56 + shift;
      g.fillStyle = hex(shade(color, ((row + col) % 3) * 14 - 16));
      g.fillRect(x + 2, y + 2, 50, 36);
      g.strokeStyle = "rgba(20,12,8,0.45)";
      g.strokeRect(x + 2, y + 2, 50, 36);
    }
  }
  const tex = canvasTex(THREE, canvas);
  tex.repeat.set(2, 2);
  return new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.92 });
}

function matte(THREE, color, roughness) {
  return new THREE.MeshStandardMaterial({ color, roughness: roughness == null ? 0.8 : roughness });
}

function mesh(THREE, geo, material, parent) {
  const m = new THREE.Mesh(geo, material);
  parent.add(m);
  return m;
}

function lathe(THREE, radii, material, parent) {
  const pts = radii.map((pair) => new THREE.Vector2(pair[0], pair[1]));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), material);
  if (parent) parent.add(m);
  return m;
}

function limb(THREE, side, leather, hoof) {
  const hip = new THREE.Group();
  hip.position.x = side * 0.12;
  const thigh = lathe(THREE, [[0.09, 0], [0.1, 0.06], [0.07, 0.28]], leather, hip);
  thigh.rotation.x = Math.PI;
  const knee = new THREE.Group();
  knee.position.y = -0.28;
  const shin = lathe(THREE, [[0.065, 0], [0.055, 0.08], [0.045, 0.26]], leather, knee);
  shin.rotation.x = Math.PI;
  const foot = mesh(THREE, new THREE.SphereGeometry(0.07, 8, 6), hoof, knee);
  foot.scale.set(1.1, 0.45, 1.6);
  foot.position.set(0, -0.28, 0.05);
  hip.add(knee);
  hip.userData.knee = knee;
  return hip;
}

function arm(THREE, side, cloth, skinMat) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.22, 0.92, 0);
  const upper = lathe(THREE, [[0.055, 0], [0.06, 0.05], [0.045, 0.22]], cloth, shoulder);
  upper.rotation.x = Math.PI;
  const elbow = new THREE.Group();
  elbow.position.y = -0.22;
  const fore = lathe(THREE, [[0.045, 0], [0.04, 0.16]], cloth, elbow);
  fore.rotation.x = Math.PI;
  const hand = mesh(THREE, new THREE.SphereGeometry(0.045, 8, 6), skinMat, elbow);
  hand.position.y = -0.2;
  shoulder.add(elbow);
  shoulder.userData.elbow = elbow;
  return shoulder;
}

function eyePair(THREE, parent, y, forward, spread, iris, alongX, size) {
  const white = matte(THREE, 0xfff8f0, 0.4);
  const color = matte(THREE, iris, 0.35);
  const dark = matte(THREE, 0x1a120c, 0.4);
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  if (size == null) size = alongX ? 0.055 : 0.045;
  for (const side of [-spread, spread]) {
    const at = (depth) => alongX
      ? [forward + depth, y, side]
      : [side, y, forward + depth];
    const sclera = mesh(THREE, new THREE.SphereGeometry(size, 8, 6), white, parent);
    sclera.scale.set(alongX ? 0.7 : 1.15, 1, alongX ? 1.15 : 0.7);
    sclera.position.set(at(0)[0], at(0)[1], at(0)[2]);
    const ball = mesh(THREE, new THREE.SphereGeometry(size * 0.52, 8, 6), color, parent);
    const b = at(size * 0.45);
    ball.position.set(b[0], b[1], b[2]);
    const pupil = mesh(THREE, new THREE.SphereGeometry(size * 0.26, 6, 5), dark, parent);
    const p = at(size * 0.7);
    pupil.position.set(p[0], p[1], p[2]);
    const glint = mesh(THREE, new THREE.SphereGeometry(size * 0.14, 4, 4), catchMat, parent);
    const c = at(size * 0.82);
    glint.position.set(c[0] + size * 0.15, c[1] + size * 0.2, c[2]);
  }
}

export function makePerson(THREE, opts) {
  const o = opts || {};
  const root = new THREE.Group();
  const robe = clothMaterial(THREE, o.robe == null ? 0xc4a574 : o.robe);
  const skinMat = matte(THREE, o.skin == null ? 0xe8b890 : o.skin, 0.62);
  const hairMat = matte(THREE, o.hair == null ? 0x3a2418 : o.hair, 0.7);
  const sandal = matte(THREE, 0x4a3020, 0.8);
  lathe(
    THREE,
    [
      [0.05, 0.02],
      [0.34, 0.06],
      [0.3, 0.28],
      [0.2, 0.55],
      [0.16, 0.72],
      [0.26, 0.98],
      [0.18, 1.12],
      [0.07, 1.18]
    ],
    robe,
    root
  );
  const sash = lathe(THREE, [[0.17, 0], [0.2, 0.04], [0.17, 0.08]], matte(THREE, o.sash == null ? 0x6a2e24 : o.sash, 0.7), root);
  sash.position.y = 0.7;
  const head = new THREE.Group();
  head.position.y = 1.36;
  const skull = mesh(THREE, new THREE.SphereGeometry(0.16, 14, 12), skinMat, head);
  skull.scale.set(1, 1.08, 0.92);
  const nose = mesh(THREE, new THREE.SphereGeometry(0.035, 6, 5), skinMat, head);
  nose.scale.set(0.8, 0.7, 1.2);
  nose.position.set(0, -0.01, 0.14);
  eyePair(THREE, head, 0.03, 0.12, 0.055, o.iris == null ? 0x3a5a28 : o.iris);
  const browL = mesh(THREE, new THREE.SphereGeometry(0.03, 6, 4), hairMat, head);
  browL.scale.set(1.6, 0.35, 0.4);
  browL.position.set(-0.055, 0.1, 0.12);
  const browR = browL.clone();
  browR.position.x = 0.05;
  head.add(browR);
  if (o.beard) {
    const beard = mesh(THREE, new THREE.SphereGeometry(0.12, 10, 8), hairMat, head);
    beard.scale.set(0.82, 0.7, 0.48);
    beard.position.set(0, -0.18, 0.07);
  } else {
    const mouth = mesh(THREE, new THREE.TorusGeometry(0.035, 0.008, 4, 8, Math.PI), matte(THREE, 0xa85a48, 0.6), head);
    mouth.position.set(0, -0.06, 0.13);
    mouth.rotation.x = Math.PI;
  }
  const hair = mesh(THREE, new THREE.SphereGeometry(0.17, 12, 10), hairMat, head);
  hair.scale.set(1.05, o.longHair ? 0.85 : 0.4, 1.02);
  hair.position.y = o.longHair ? 0.02 : 0.14;
  if (o.longHair) {
    const lock = mesh(THREE, new THREE.SphereGeometry(0.08, 8, 6), hairMat, head);
    lock.scale.set(0.7, 2.2, 0.5);
    lock.position.set(0.12, -0.12, -0.02);
    const lock2 = lock.clone();
    lock2.position.x = -0.12;
    head.add(lock2);
  }
  root.add(head);
  const legL = limb(THREE, -1, robe, sandal);
  const legR = limb(THREE, 1, robe, sandal);
  legL.position.y = 0.34;
  legR.position.y = 0.34;
  root.add(legL, legR);
  const armL = arm(THREE, -1, robe, skinMat);
  const armR = arm(THREE, 1, robe, skinMat);
  root.add(armL, armR);
  root.userData.rig = { legL, legR, armL, armR, head };
  return root;
}

function quadLeg(THREE, x, z, fur, hoof, long) {
  const hip = new THREE.Group();
  hip.position.set(x, long ? 0.72 : 0.48, z);
  const len = long ? 0.42 : 0.22;
  const thigh = lathe(THREE, [[0.09, 0], [0.1, 0.04], [0.07, len]], fur, hip);
  thigh.rotation.x = Math.PI;
  const knee = new THREE.Group();
  knee.position.y = -len;
  const shin = lathe(THREE, [[0.05, 0], [0.04, len * 0.85]], fur, knee);
  shin.rotation.x = Math.PI;
  const paw = mesh(THREE, new THREE.SphereGeometry(0.06, 8, 6), hoof, knee);
  paw.scale.set(1.15, 0.45, 1.45);
  paw.position.set(0, -len * 0.9, 0.03);
  hip.add(knee);
  hip.userData.knee = knee;
  return hip;
}

export function makeLion(THREE) {
  const root = new THREE.Group();
  const fur = furMaterial(THREE, 0xd08a3c);
  const maneMat = furMaterial(THREE, 0x6e3412);
  const dark = matte(THREE, 0x2a160e, 0.7);
  const torso = mesh(THREE, new THREE.SphereGeometry(0.36, 16, 12), fur, root);
  torso.scale.set(1.65, 0.78, 0.72);
  torso.position.set(0.02, 0.74, 0);
  const haunch = mesh(THREE, new THREE.SphereGeometry(0.28, 12, 10), fur, root);
  haunch.scale.set(0.9, 0.85, 0.75);
  haunch.position.set(-0.42, 0.72, 0);
  const chest = mesh(THREE, new THREE.SphereGeometry(0.26, 12, 10), fur, root);
  chest.scale.set(0.9, 0.85, 0.78);
  chest.position.set(0.4, 0.8, 0);
  const head = new THREE.Group();
  head.position.set(0.78, 0.96, 0);
  const skull = mesh(THREE, new THREE.SphereGeometry(0.28, 14, 12), fur, head);
  skull.scale.set(1.05, 0.9, 0.95);
  const muzzle = mesh(THREE, new THREE.SphereGeometry(0.14, 10, 8), fur, head);
  muzzle.scale.set(1.25, 0.7, 0.75);
  muzzle.position.set(0.3, -0.08, 0);
  const nose = mesh(THREE, new THREE.SphereGeometry(0.05, 8, 6), dark, head);
  nose.position.set(0.44, -0.02, 0);
  eyePair(THREE, head, 0.06, 0.28, 0.11, 0xe2a020, true, 0.052);
  for (const z of [-0.08, 0.08]) {
    const ear = mesh(THREE, new THREE.SphereGeometry(0.07, 8, 6), fur, head);
    ear.scale.set(0.45, 1, 0.7);
    ear.position.set(-0.02, 0.24, z);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const tuft = mesh(THREE, new THREE.SphereGeometry(0.13, 8, 6), maneMat, head);
    tuft.scale.set(0.65, 1.05, 0.8);
    tuft.position.set(-0.1, Math.sin(a) * 0.24, Math.cos(a) * 0.26);
  }
  const chin = mesh(THREE, new THREE.SphereGeometry(0.1, 8, 6), maneMat, head);
  chin.scale.set(0.7, 0.8, 1.3);
  chin.position.set(0.02, -0.2, 0);
  root.add(head);
  const legs = [
    quadLeg(THREE, 0.28, 0.22, fur, dark, false),
    quadLeg(THREE, 0.28, -0.22, fur, dark, false),
    quadLeg(THREE, -0.42, 0.2, fur, dark, false),
    quadLeg(THREE, -0.42, -0.2, fur, dark, false)
  ];
  legs.forEach((leg) => root.add(leg));
  const tail = new THREE.Group();
  tail.position.set(-0.85, 0.78, 0);
  const tailMesh = lathe(THREE, [[0.035, 0], [0.03, 0.35], [0.02, 0.6]], fur, tail);
  tailMesh.rotation.z = Math.PI / 2;
  const tuft = mesh(THREE, new THREE.SphereGeometry(0.08, 8, 6), maneMat, tail);
  tuft.position.x = -0.62;
  root.add(tail);
  root.userData.rig = { legs, head, tail, paw: legs[0] };
  return root;
}

export function makeHorse(THREE, color) {
  const root = new THREE.Group();
  const hide = furMaterial(THREE, color == null ? 0x6b3a22 : color);
  const dark = matte(THREE, 0x2a1810, 0.75);
  const mane = matte(THREE, 0x24140e, 0.8);
  const barrel = mesh(THREE, new THREE.SphereGeometry(0.38, 14, 12), hide, root);
  barrel.scale.set(1.35, 0.72, 0.62);
  barrel.position.set(0, 0.95, 0);
  const chest = mesh(THREE, new THREE.SphereGeometry(0.28, 12, 10), hide, root);
  chest.position.set(0.42, 1.02, 0);
  const neck = new THREE.Group();
  neck.position.set(0.55, 1.05, 0);
  neck.rotation.z = -0.9;
  const neckMesh = lathe(THREE, [[0.1, 0], [0.12, 0.12], [0.08, 0.42]], hide, neck);
  root.add(neck);
  const head = new THREE.Group();
  head.position.set(0.95, 1.42, 0);
  const skull = mesh(THREE, new THREE.SphereGeometry(0.16, 12, 10), hide, head);
  skull.scale.set(1.4, 0.85, 0.7);
  const muzzle = mesh(THREE, new THREE.SphereGeometry(0.08, 8, 6), hide, head);
  muzzle.scale.set(1.5, 0.7, 0.7);
  muzzle.position.x = 0.18;
  const nose = mesh(THREE, new THREE.SphereGeometry(0.03, 6, 5), dark, head);
  nose.position.x = 0.28;
  eyePair(THREE, head, 0.04, 0.1, 0.06, 0x3a2418, true);
  for (const z of [-0.06, 0.06]) {
    const ear = mesh(THREE, new THREE.ConeGeometry(0.035, 0.14, 5), hide, head);
    ear.position.set(-0.02, 0.16, z);
  }
  root.add(head);
  for (let i = 0; i < 5; i++) {
    const lock = mesh(THREE, new THREE.ConeGeometry(0.04, 0.16, 4), mane, root);
    lock.position.set(0.5 - i * 0.06, 1.28 - i * 0.06, 0);
    lock.rotation.z = 2.2;
  }
  const legs = [
    quadLeg(THREE, 0.38, 0.16, hide, dark, true),
    quadLeg(THREE, 0.38, -0.16, hide, dark, true),
    quadLeg(THREE, -0.34, 0.16, hide, dark, true),
    quadLeg(THREE, -0.34, -0.16, hide, dark, true)
  ];
  legs.forEach((leg) => root.add(leg));
  const tail = new THREE.Group();
  tail.position.set(-0.55, 1.05, 0);
  const hair = mesh(THREE, new THREE.SphereGeometry(0.06, 6, 5), mane, tail);
  hair.scale.set(1, 3.2, 0.5);
  hair.position.x = -0.12;
  hair.position.y = -0.12;
  root.add(tail);
  root.userData.rig = { legs, head, tail, neck };
  return root;
}

export function makeSheep(THREE) {
  const root = new THREE.Group();
  const wool = matte(THREE, 0xf7f4ee, 0.95);
  const face = matte(THREE, 0x2c241c, 0.7);
  for (const spot of [[0, 0.42, 0, 0.28], [-0.16, 0.4, 0, 0.18], [0.08, 0.48, 0.1, 0.16], [0.08, 0.48, -0.1, 0.16]]) {
    const puff = mesh(THREE, new THREE.SphereGeometry(spot[3], 10, 8), wool, root);
    puff.position.set(spot[0], spot[1], spot[2]);
  }
  const head = new THREE.Group();
  head.position.set(0.32, 0.48, 0);
  const skull = mesh(THREE, new THREE.SphereGeometry(0.1, 10, 8), face, head);
  skull.scale.set(1.15, 0.9, 0.85);
  const snout = mesh(THREE, new THREE.SphereGeometry(0.045, 8, 6), face, head);
  snout.scale.set(1.3, 0.7, 0.8);
  snout.position.set(0.1, -0.02, 0);
  eyePair(THREE, head, 0.03, 0.08, 0.045, 0xc4a060, true);
  for (const z of [-0.07, 0.07]) {
    const ear = mesh(THREE, new THREE.SphereGeometry(0.035, 6, 5), face, head);
    ear.scale.set(0.45, 1.3, 0.4);
    ear.position.set(-0.02, 0.09, z);
  }
  root.add(head);
  const legs = [
    quadLeg(THREE, 0.1, 0.11, face, face, false),
    quadLeg(THREE, 0.1, -0.11, face, face, false),
    quadLeg(THREE, -0.14, 0.11, face, face, false),
    quadLeg(THREE, -0.14, -0.11, face, face, false)
  ];
  legs.forEach((leg) => {
    leg.position.y = 0.22;
    root.add(leg);
  });
  root.userData.rig = { legs, head };
  return root;
}

export function makeElephant(THREE) {
  const root = new THREE.Group();
  const hide = matte(THREE, 0x8d9498, 0.82);
  const body = mesh(THREE, new THREE.SphereGeometry(0.48, 14, 12), hide, root);
  body.scale.set(1.25, 0.85, 0.8);
  body.position.set(-0.1, 0.78, 0);
  const head = new THREE.Group();
  head.position.set(0.55, 0.95, 0);
  mesh(THREE, new THREE.SphereGeometry(0.28, 12, 10), hide, head);
  for (const z of [-1, 1]) {
    const ear = mesh(THREE, new THREE.SphereGeometry(0.22, 10, 8), hide, head);
    ear.scale.set(0.28, 1, 0.12);
    ear.position.set(-0.02, 0.05, z * 0.22);
  }
  eyePair(THREE, head, 0.06, 0.18, 0.1, 0x4a4030, true);
  const trunk = new THREE.Group();
  trunk.position.set(0.22, -0.02, 0);
  for (let i = 0; i < 5; i++) {
    const seg = mesh(THREE, new THREE.SphereGeometry(0.07 - i * 0.008, 8, 6), hide, trunk);
    seg.position.set(0.08 + i * 0.07, -i * 0.07, 0);
  }
  head.add(trunk);
  root.add(head);
  const tuskMat = matte(THREE, 0xf4efe4, 0.45);
  for (const z of [-0.08, 0.08]) {
    const tusk = mesh(THREE, new THREE.ConeGeometry(0.03, 0.28, 6), tuskMat, head);
    tusk.position.set(0.24, -0.08, z);
    tusk.rotation.z = -1.15;
  }
  const legs = [
    quadLeg(THREE, 0.22, 0.22, hide, hide, true),
    quadLeg(THREE, 0.22, -0.22, hide, hide, true),
    quadLeg(THREE, -0.32, 0.22, hide, hide, true),
    quadLeg(THREE, -0.32, -0.22, hide, hide, true)
  ];
  legs.forEach((leg) => root.add(leg));
  root.userData.trunk = trunk;
  root.userData.rig = { legs, head, trunk };
  return root;
}

export function makeGiraffe(THREE) {
  const root = new THREE.Group();
  const hide = furMaterial(THREE, 0xe2b15a);
  const spot = matte(THREE, 0x6b3a16, 0.75);
  const body = mesh(THREE, new THREE.SphereGeometry(0.28, 12, 10), hide, root);
  body.scale.set(1.4, 0.7, 0.6);
  body.position.set(0, 0.95, 0);
  for (let i = 0; i < 6; i++) {
    const s = mesh(THREE, new THREE.SphereGeometry(0.06, 6, 5), spot, root);
    s.position.set(-0.15 + (i % 3) * 0.16, 0.95 + (i > 2 ? 0.08 : -0.04), 0.12);
  }
  const neck = lathe(THREE, [[0.12, 0], [0.1, 0.35], [0.08, 1.05]], hide, root);
  neck.position.set(0.22, 1.02, 0);
  neck.rotation.z = 0.15;
  for (let i = 0; i < 7; i++) {
    const mane = mesh(THREE, new THREE.ConeGeometry(0.035, 0.12, 4), spot, root);
    mane.position.set(0.18 + i * 0.03, 1.15 + i * 0.13, 0);
    mane.rotation.z = 0.4;
    const dot = mesh(THREE, new THREE.SphereGeometry(0.045, 6, 5), spot, root);
    dot.position.set(0.28, 1.2 + i * 0.12, 0.07);
  }
  const head = new THREE.Group();
  head.position.set(0.48, 2.05, 0);
  const skull = mesh(THREE, new THREE.SphereGeometry(0.12, 10, 8), hide, head);
  skull.scale.set(1.5, 0.8, 0.7);
  eyePair(THREE, head, 0.02, 0.08, 0.05, 0x3a2418, true);
  for (const z of [-0.04, 0.04]) {
    const horn = mesh(THREE, new THREE.ConeGeometry(0.018, 0.1, 5), spot, head);
    horn.position.set(-0.02, 0.12, z);
  }
  const oss = mesh(THREE, new THREE.SphereGeometry(0.025, 6, 5), spot, head);
  oss.position.set(0.02, 0.16, 0);
  root.add(head);
  const legs = [
    quadLeg(THREE, 0.18, 0.12, hide, hide, true),
    quadLeg(THREE, 0.18, -0.12, hide, hide, true),
    quadLeg(THREE, -0.22, 0.12, hide, hide, true),
    quadLeg(THREE, -0.22, -0.12, hide, hide, true)
  ];
  legs.forEach((leg) => {
    leg.scale.set(1, 1.35, 1);
    root.add(leg);
  });
  root.userData.rig = { legs, head };
  return root;
}

export function makeBird(THREE) {
  const root = new THREE.Group();
  const feather = matte(THREE, 0xf4f7f8, 0.55);
  const body = mesh(THREE, new THREE.SphereGeometry(0.1, 10, 8), feather, root);
  body.scale.set(1.5, 0.8, 0.75);
  body.position.y = 0.12;
  const head = new THREE.Group();
  head.position.set(0.12, 0.16, 0);
  mesh(THREE, new THREE.SphereGeometry(0.055, 8, 6), feather, head);
  eyePair(THREE, head, 0.01, 0.04, 0.02, 0x203040, true);
  const beak = mesh(THREE, new THREE.ConeGeometry(0.02, 0.08, 5), matte(THREE, 0xe2b15a, 0.5), head);
  beak.rotation.z = -Math.PI / 2;
  beak.position.x = 0.07;
  root.add(head);
  const wing = mesh(THREE, new THREE.SphereGeometry(0.08, 8, 6), feather, root);
  wing.scale.set(1.8, 0.35, 0.8);
  wing.position.set(-0.02, 0.14, 0.08);
  const wing2 = wing.clone();
  wing2.position.z = -0.08;
  root.add(wing2);
  root.userData.wings = [wing, wing2];
  root.userData.rig = { head, wings: [wing, wing2] };
  return root;
}

export function stepPerson(group, time, phase) {
  const rig = group.userData.rig;
  if (!rig || !rig.legL) return;
  const s = Math.sin(time * 2.6 + phase);
  rig.legL.rotation.x = s * 0.7;
  rig.legR.rotation.x = -s * 0.7;
  rig.legL.userData.knee.rotation.x = Math.max(0, -s) * 0.85;
  rig.legR.userData.knee.rotation.x = Math.max(0, s) * 0.85;
  rig.armL.rotation.x = -s * 0.45;
  rig.armR.rotation.x = s * 0.45;
  rig.head.rotation.z = Math.sin(time * 1.4 + phase) * 0.04;
  rig.head.rotation.x = Math.sin(time * 1.7 + phase) * 0.05;
}

export function stepQuadruped(group, time, phase) {
  const rig = group.userData.rig;
  if (!rig || !rig.legs) return;
  const s = Math.sin(time * 2.4 + phase);
  rig.legs.forEach((leg, i) => {
    const step = i === 0 || i === 3 ? s : -s;
    leg.rotation.x = step * 0.55;
    if (leg.userData.knee) leg.userData.knee.rotation.x = Math.max(0, -step) * 0.7;
  });
  if (rig.head) rig.head.rotation.y = Math.sin(time * 1.3 + phase) * 0.12;
  if (rig.tail) {
    rig.tail.rotation.y = Math.sin(time * 1.8 + phase) * 0.35;
    rig.tail.rotation.z = Math.sin(time * 1.5 + phase) * 0.15;
  }
}

export function makeRock(THREE, scale) {
  const g = new THREE.Group();
  const stone = stoneMaterial(THREE, 0x6a5e52);
  const a = mesh(THREE, new THREE.SphereGeometry(0.45, 8, 6), stone, g);
  a.scale.set(1.3, 0.7, 1);
  const b = mesh(THREE, new THREE.SphereGeometry(0.28, 7, 5), stone, g);
  b.position.set(0.35, 0.05, 0.1);
  b.scale.set(1, 0.6, 0.8);
  g.scale.setScalar(scale || 1);
  return g;
}

export function makeBarrel(THREE) {
  const wood = woodMaterial(THREE, 0x8a5a32, 1);
  const band = matte(THREE, 0x5c4030, 0.6);
  const g = new THREE.Group();
  lathe(THREE, [[0.22, 0], [0.28, 0.12], [0.3, 0.28], [0.22, 0.46]], wood, g);
  for (const y of [0.1, 0.34]) {
    const ring = mesh(THREE, new THREE.TorusGeometry(0.3, 0.015, 6, 12), band, g);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
  }
  return g;
}

export function makeHouse(THREE, opts) {
  const o = opts || {};
  const g = new THREE.Group();
  const wall = stoneMaterial(THREE, o.stone == null ? 0x8a7560 : o.stone);
  const wood = woodMaterial(THREE, 0x6a4428, 1);
  const body = mesh(THREE, new THREE.BoxGeometry(1.6, 1.5, 1.3), wall, g);
  body.position.y = 0.75;
  const door = mesh(THREE, new THREE.BoxGeometry(0.38, 0.7, 0.08), wood, g);
  door.position.set(0, 0.38, 0.64);
  const lintel = mesh(THREE, new THREE.BoxGeometry(0.7, 0.1, 0.12), matte(THREE, 0xc4a574, 0.7), g);
  lintel.position.set(0, 0.78, 0.66);
  for (const x of [-0.7, 0.7]) {
    for (const z of [-0.55, 0.55]) {
      const post = mesh(THREE, new THREE.BoxGeometry(0.16, 0.55, 0.16), wall, g);
      post.position.set(x, 1.7, z);
    }
  }
  const cap = mesh(THREE, new THREE.BoxGeometry(1.85, 0.12, 1.55), matte(THREE, 0x5c4030, 0.85), g);
  cap.position.y = 1.55;
  const torch = new THREE.PointLight(0xffa040, 4, 6, 2);
  torch.position.set(0.55, 1.3, 0.7);
  g.add(torch);
  const flame = mesh(THREE, new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffb060 }), g);
  flame.position.copy(torch.position);
  if (o.banner) {
    const cloth = clothMaterial(THREE, o.banner);
    const flag = mesh(THREE, new THREE.PlaneGeometry(0.45, 0.7), cloth, g);
    flag.position.set(0, 2.05, 0);
  }
  return g;
}
