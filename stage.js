import { loadGltf, createActor, mountEnemy, PACK } from "./pack.js";

const FANTASY_HIDE = new Set([
  "Barbarian_Hat", "1H_Axe", "1H_Axe_Offhand", "2H_Axe", "Barbarian_Round_Shield", "Mug",
  "Mage_Hat", "Spellbook", "Spellbook_open", "1H_Wand", "2H_Staff",
  "Knife", "Knife_Offhand", "1H_Crossbow", "2H_Crossbow", "Throwable"
]);

export function hideMeshes(root) {
  root.traverse((obj) => { if (obj.isMesh) obj.visible = false; });
}

export async function loadPack(keys) {
  const rows = await Promise.all(keys.map(async (key) => [key, await loadGltf(PACK[key])]));
  return Object.fromEntries(rows);
}

export function stripProps(actor, keep) {
  const keepSet = new Set(keep || []);
  actor.model.traverse((obj) => {
    if (obj.name && FANTASY_HIDE.has(obj.name) && !keepSet.has(obj.name)) obj.visible = false;
  });
}

export function tintActor(actor, colorHex, emissiveHex, emissiveIntensity, clearMap) {
  actor.model.traverse((obj) => {
    if (!obj.isMesh || !obj.material || Array.isArray(obj.material)) return;
    const mat = obj.material.clone();
    if (clearMap) {
      mat.map = null;
      if (colorHex != null && mat.color) mat.color.setHex(colorHex);
    } else if (colorHex != null && mat.color) {
      mat.color.multiply(new mat.color.constructor(colorHex));
    }
    if (emissiveHex != null && mat.emissive) {
      mat.emissive = mat.emissive.clone();
      mat.emissive.setHex(emissiveHex);
      mat.emissiveIntensity = emissiveIntensity == null ? 0.35 : emissiveIntensity;
    }
    mat.needsUpdate = true;
    obj.material = mat;
  });
}

export function graft(THREE, root, gltf, scale, y, opts) {
  const o = opts || {};
  hideMeshes(root);
  const actor = createActor(THREE, gltf, { scale, y: y || 0 });
  if (o.strip !== false) stripProps(actor, o.keep);
  if (o.angel) {
    tintActor(actor, 0xfff6e0, 0x6b4e16, 0.36, true);
  } else if (o.tint || o.emissive != null) {
    tintActor(actor, o.tint, o.emissive, o.emissiveIntensity, o.clearMap);
  }
  if (o.beard != null) {
    const bMat = new THREE.MeshStandardMaterial({ color: o.beard, roughness: 0.85 });
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 7), bMat);
    beard.scale.set(1.05, 1.3, 0.72);
    beard.position.set(0, 1.32, 0.28);
    actor.model.add(beard);
  }
  if (o.headcloth != null) {
    const cMat = new THREE.MeshStandardMaterial({ color: o.headcloth, roughness: 0.9 });
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.2, 12), cMat);
    wrap.position.set(0, 1.98, -0.02);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.2), cMat);
    tail.position.set(0, 1.66, -0.26);
    actor.model.add(wrap, tail);
  }
  if (o.staff) {
    const sMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 });
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.25, 7), sMat);
    staff.position.set(0.48, 1.15, 0.22);
    staff.rotation.z = -0.08;
    actor.model.add(staff);
  }
  if (o.mallet) {
    const grp = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x6a3e20, roughness: 0.88 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.75, 7), wood);
    handle.position.y = 0.25;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0x4b2a14, roughness: 0.85 }));
    head.rotation.z = Math.PI / 2;
    head.position.y = 0.58;
    grp.add(handle, head);
    grp.position.set(0.55, 1.1, 0.32);
    actor.model.add(grp);
    actor.mallet = grp;
  }
  if (o.angel) {
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffefad, transparent: true, opacity: 0.95 });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 22), glowMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 2.34, 0);
    actor.model.add(halo);
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, emissive: 0xffdf94, emissiveIntensity: 0.65, roughness: 0.35, side: THREE.DoubleSide });
    for (const side of [-1, 1]) {
      const wGrp = new THREE.Group();
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.32, 0.07), wingMat);
      upper.position.set(side * 0.45, 0.22, 0);
      upper.rotation.z = side * 0.28;
      const mid = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.26, 0.06), wingMat);
      mid.position.set(side * 0.38, -0.04, -0.02);
      mid.rotation.z = side * 0.05;
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.05), wingMat);
      lower.position.set(side * 0.28, -0.28, -0.04);
      lower.rotation.z = side * -0.18;
      wGrp.add(upper, mid, lower);
      wGrp.position.set(side * 0.22, 1.48, -0.28);
      wGrp.rotation.y = side * -0.38;
      actor.model.add(wGrp);
    }
  }
  actor.play(o.startClip || "Idle", 0);
  actor.tick(0.016);
  root.add(actor.model);
  root.userData.actor = actor;
  return actor;
}

export function place(gltf, parent, x, y, z, scale, yaw) {
  const model = gltf.scene.clone(true);
  model.position.set(x, y, z);
  model.scale.setScalar(scale);
  model.rotation.y = yaw || 0;
  model.traverse((obj) => { if (obj.isMesh) obj.frustumCulled = false; });
  parent.add(model);
  return model;
}

export function drive(actor, clip, dt, fade) {
  if (!actor) return;
  actor.play(clip, fade == null ? 0.16 : fade);
  actor.tick(dt || 0.016);
}

export function makeWispRig(THREE, baseMat, coreMat, eyeMat) {
  const root = new THREE.Group();
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.05, 7, 1, true), baseMat);
  cloak.position.y = -0.05;
  root.add(cloak);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), baseMat);
  hood.scale.set(1, 1.15, 0.95);
  hood.position.y = 0.42;
  root.add(hood);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), coreMat);
  core.position.y = 0.14;
  root.add(core);
  const hornGeo = new THREE.ConeGeometry(0.07, 0.34, 5);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(hornGeo, baseMat);
    horn.position.set(s * 0.18, 0.68, -0.02);
    horn.rotation.z = s * -0.45;
    horn.rotation.x = -0.25;
    root.add(horn);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 6), eyeMat);
    eye.position.set(s * 0.11, 0.43, 0.24);
    root.add(eye);
  }
  const tendrils = [];
  const tGeo = new THREE.ConeGeometry(0.09, 0.48, 5);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const t = new THREE.Mesh(tGeo, baseMat);
    t.position.set(Math.cos(a) * 0.26, -0.48, Math.sin(a) * 0.26);
    t.rotation.x = Math.PI;
    root.add(t);
    tendrils.push(t);
  }
  const skin = mountEnemy(THREE, "shadow_wisp");
  root.add(skin.model);
  root.userData.wisp = { core, tendrils, baseY: 0.78, skin, veil: baseMat, t: null };
  return root;
}

function groundSkin(mesh, skin, dt) {
  for (const part of mesh.children) if (part !== skin.model) part.visible = !skin.ready;
  skin.model.position.y = -mesh.position.y / mesh.scale.y;
  skin.tick(dt);
}

export function stepWispRig(mesh, t, seed, targetX, targetZ) {
  const w = mesh.userData.wisp;
  if (!w) return;
  const dt = w.t == null ? 0 : Math.min(0.1, t - w.t);
  w.t = t;
  mesh.position.y = w.baseY + Math.sin(t * 4.2 + seed) * 0.12;
  const aim = Math.atan2(targetX - mesh.position.x, targetZ - mesh.position.z);
  mesh.rotation.y += Math.atan2(Math.sin(aim - mesh.rotation.y), Math.cos(aim - mesh.rotation.y)) * (dt ? 1 - Math.exp(-dt * 8) : 1);
  w.skin.play(Math.hypot(targetX - mesh.position.x, targetZ - mesh.position.z) < 1.1 ? "attack" : "move");
  w.skin.fade(w.veil.opacity);
  groundSkin(mesh, w.skin, dt);
  w.core.rotation.y = t * 2.8 + seed;
  w.core.scale.setScalar(0.9 + Math.sin(t * 6 + seed) * 0.15);
  w.tendrils.forEach((tr, i) => {
    tr.rotation.z = Math.sin(t * 5.2 + seed + i * 1.4) * 0.28;
  });
}

export function createFx(THREE, scene) {
  const list = [];
  const geo = new THREE.SphereGeometry(0.08, 6, 5);
  function burst(x, y, z, color, count, speed, gravity) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
    for (let i = 0; i < (count || 8); i++) {
      const m = new THREE.Mesh(geo, mat.clone());
      m.position.set(x, y, z);
      const a = (i / (count || 8)) * Math.PI * 2 + Math.random() * 0.5;
      const spd = (speed || 2.8) * (0.55 + Math.random() * 0.65);
      scene.add(m);
      list.push({
        m,
        vx: Math.cos(a) * spd,
        vy: 1.2 + Math.random() * 2.4,
        vz: Math.sin(a) * spd,
        g: gravity == null ? -7.5 : gravity,
        life: 0.35 + Math.random() * 0.28,
        max: 0.62
      });
    }
  }
  function tick(dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= dt;
      p.vy += p.g * dt;
      p.m.position.x += p.vx * dt;
      p.m.position.y = Math.max(0.04, p.m.position.y + p.vy * dt);
      p.m.position.z += p.vz * dt;
      const k = Math.max(0, p.life / p.max);
      p.m.scale.setScalar(0.35 + k * 0.9);
      p.m.material.opacity = k;
      if (p.life <= 0) {
        scene.remove(p.m);
        p.m.material.dispose();
        list.splice(i, 1);
      }
    }
  }
  return { burst, tick };
}

export function createPooledFx(THREE, scene, cap = 96) {
  const geo = new THREE.SphereGeometry(0.08, 6, 5);
  const pool = [];
  for (let i = 0; i < cap; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false;
    m.frustumCulled = false;
    scene.add(m);
    pool.push({ m, life: 0, max: 0.62, vx: 0, vy: 0, vz: 0, g: -7.5 });
  }
  let cursor = 0;
  function burst(x, y, z, color, count, speed, gravity) {
    const n = count || 8;
    for (let i = 0; i < n; i++) {
      const p = pool[cursor];
      cursor = (cursor + 1) % cap;
      p.m.visible = true;
      p.m.position.set(x, y, z);
      p.m.material.color.setHex(color);
      p.m.material.opacity = 0.95;
      const a = (i / n) * Math.PI * 2;
      const spd = (speed || 2.8) * (0.55 + (i % 3) * 0.2);
      p.vx = Math.cos(a) * spd;
      p.vy = 1.2 + (i % 4) * 0.5;
      p.vz = Math.sin(a) * spd;
      p.g = gravity == null ? -7.5 : gravity;
      p.life = 0.42 + (i % 3) * 0.08;
      p.max = 0.62;
    }
  }
  function tick(dt) {
    for (const p of pool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.vy += p.g * dt;
      p.m.position.x += p.vx * dt;
      p.m.position.y = Math.max(0.04, p.m.position.y + p.vy * dt);
      p.m.position.z += p.vz * dt;
      const k = Math.max(0, p.life / p.max);
      p.m.scale.setScalar(0.35 + k * 0.9);
      p.m.material.opacity = k;
      if (p.life <= 0) p.m.visible = false;
    }
  }
  return { burst, tick };
}

export function addSkyDome(THREE, scene, opts) {
  const o = opts || {};
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  function paint(top, mid, horizon) {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top);
    gr.addColorStop(0.58, mid);
    gr.addColorStop(1, horizon);
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);
  }
  paint(o.top || "#091020", o.mid || "#15233c", o.horizon || "#2a3548");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(95, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
  );
  scene.add(dome);
  const starPos = [];
  for (let i = 0; i < 160; i++) {
    const th = (i * 2.39996) % (Math.PI * 2);
    const ph = 0.18 + ((i * 37) % 100) / 100 * 1.15;
    starPos.push(Math.cos(th) * Math.cos(ph) * 84, Math.sin(ph) * 84 + 4, Math.sin(th) * Math.cos(ph) * 84);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xf4ecdc, size: 0.9, transparent: true, opacity: 0.85, fog: false }));
  scene.add(stars);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 16, 12),
    new THREE.MeshBasicMaterial({ color: o.moonColor || 0xf6ebd0, fog: false })
  );
  moon.position.set(o.moonX ?? -26, o.moonY ?? 34, o.moonZ ?? 48);
  scene.add(moon);
  return {
    dome, stars, moon,
    setMood(top, mid, horizon, starAlpha) {
      paint(top, mid, horizon);
      tex.needsUpdate = true;
      stars.material.opacity = starAlpha == null ? 0.85 : starAlpha;
    }
  };
}

export function makeGroundTex(THREE, base, patch, accent, cobble) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  if (cobble) {
    const tones = [base, patch, accent];
    let rowY = 0;
    let row = 0;
    while (rowY < 256) {
      const h = row % 2 === 0 ? 32 : 28;
      let colX = (row % 2) * -18;
      let col = 0;
      while (colX < 256) {
        const w = 34 + ((row * 17 + col * 11) % 3) * 10;
        g.fillStyle = tones[(row * 5 + col * 3) % 3];
        g.fillRect(colX + 2, rowY + 2, w - 4, h - 4);
        g.strokeStyle = "rgba(14,10,8,0.42)";
        g.lineWidth = 2;
        g.strokeRect(colX + 2, rowY + 2, w - 4, h - 4);
        colX += w;
        col++;
      }
      rowY += h;
      row++;
    }
    for (let i = 0; i < 120; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(210,185,148,0.08)" : "rgba(15,10,6,0.12)";
      g.beginPath();
      g.arc((i * 59) % 256, (i * 83) % 256, 2 + (i % 5), 0, Math.PI * 2);
      g.fill();
    }
  } else {
    for (let i = 0; i < 180; i++) {
      const x = (i * 73) % 256;
      const y = (i * 41) % 256;
      g.fillStyle = i % 3 === 0 ? patch : accent;
      g.globalAlpha = 0.28;
      g.beginPath();
      g.ellipse(x, y, 8 + (i % 14), 5 + (i % 9), (i % 5) * 0.4, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(cobble ? 14 : 9, cobble ? 14 : 9);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 });
}

export function makeStoneHouse(THREE, w, h, d, opts) {
  const o = opts || {};
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: o.color || 0x7b654c, roughness: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: o.trim || 0x584432, roughness: 0.88 });
  const winMat = new THREE.MeshBasicMaterial({ color: o.lit === false ? 0x26201a : 0xffcf7a });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h / 2;
  g.add(body);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.28, d + 0.16), trimMat);
  parapet.position.y = h + 0.12;
  g.add(parapet);
  const winCols = Math.max(1, Math.floor(w / 2.2));
  for (let i = 0; i < winCols; i++) {
    const wx = ((i + 0.5) / winCols - 0.5) * (w - 1.0);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.12), trimMat);
    frame.position.set(wx, h * 0.58, d / 2 + 0.03);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.68), winMat);
    pane.position.set(wx, h * 0.58, d / 2 + 0.1);
    g.add(frame, pane);
  }
  return g;
}

export function sculptTerrain(THREE, radius, mat, hillScale) {
  const geo = new THREE.CircleGeometry(radius, 64, 0, Math.PI * 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, y);
    const edge = Math.min(1, Math.max(0, (r - 12.5) / 10));
    const h = (Math.sin(x * 0.34) * Math.cos(y * 0.28) * 0.55 + edge * 1.65) * (hillScale == null ? 1 : hillScale) * edge;
    pos.setZ(i, h);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  return mesh;
}

export function makeBedouinTent(THREE, colorHex, stripeHex) {
  const g = new THREE.Group();
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = colorHex || "#9b6b43";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = stripeHex || "#d8b98a";
  for (let y = 14; y < 128; y += 30) ctx.fillRect(0, y, 128, 10);
  ctx.fillStyle = "rgba(40,22,10,0.22)";
  for (let y = 24; y < 128; y += 30) ctx.fillRect(0, y, 128, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  const cloth = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x56351c, roughness: 0.9 });
  const roofL = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.85), cloth);
  roofL.position.set(0, 1.32, 0.65); roofL.rotation.x = -0.68;
  const roofR = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.85), cloth);
  roofR.position.set(0, 1.32, -0.65); roofR.rotation.x = 0.68;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.05), cloth);
  back.position.set(0, 0.52, -1.25);
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.7, 6), poleMat);
  ridge.rotation.z = Math.PI / 2; ridge.position.y = 1.9;
  g.add(roofL, roofR, back, ridge);
  for (const sx of [-1.22, 1.22]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.0, 6), poleMat);
    pole.position.set(sx, 1.0, 0);
    g.add(pole);
  }
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffcf7a }));
  lantern.position.set(0, 1.55, 0.35);
  g.add(lantern);
  return g;
}

export function makeCampfire(THREE, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5d5248, roughness: 0.95 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), rockMat);
    stone.position.set(Math.cos(a) * 0.45, 0.09, Math.sin(a) * 0.45);
    stone.scale.set(1.1, 0.65, 1);
    g.add(stone);
  }
  const logMat = new THREE.MeshStandardMaterial({ color: 0x4b2a16, roughness: 0.92 });
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.85, 6), logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = (i / 3) * Math.PI;
    log.position.y = 0.08;
    g.add(log);
  }
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 6), new THREE.MeshBasicMaterial({ color: 0xff7b28 }));
  outer.position.y = 0.4;
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.46, 5), new THREE.MeshBasicMaterial({ color: 0xffe07a }));
  inner.position.y = 0.32;
  g.add(outer, inner);
  const light = new THREE.PointLight(0xff9b42, 12, 13, 1.8);
  light.position.set(0, 0.9, 0);
  g.add(light);
  g.userData.fire = { outer, inner, light };
  return g;
}

export function stepCampfire(fireGroup, t, fx) {
  const f = fireGroup.userData.fire;
  if (!f) return;
  const flick = Math.sin(t * 13 + fireGroup.position.x) * 0.14 + Math.cos(t * 19 + fireGroup.position.z) * 0.08;
  f.outer.scale.set(1 - flick * 0.3, 0.95 + flick, 1 - flick * 0.3);
  f.inner.scale.set(1, 0.95 - flick * 0.8, 1);
  f.light.intensity = 11.5 + flick * 9;
  if (fx && Math.random() < 0.08) {
    fx.burst(fireGroup.position.x, 0.65, fireGroup.position.z, 0xffc864, 1, 0.45, 1.8);
  }
}

export function pushCircle(pos, x, z, r) {
  const dx = pos.x - x;
  const dz = pos.z - z;
  const dist = Math.hypot(dx, dz);
  if (dist >= r) return false;
  if (dist < 1e-5) {
    pos.z -= r;
    return true;
  }
  const push = (r - dist) / dist;
  pos.x += dx * push;
  pos.z += dz * push;
  return true;
}

export function pushBox(pos, box, pad) {
  const gap = pad || 0.06;
  const minX = box.minX - gap;
  const maxX = box.maxX + gap;
  const minZ = box.minZ - gap;
  const maxZ = box.maxZ + gap;
  if (pos.x <= minX || pos.x >= maxX || pos.z <= minZ || pos.z >= maxZ) return false;
  const left = pos.x - minX;
  const right = maxX - pos.x;
  const near = pos.z - minZ;
  const far = maxZ - pos.z;
  const min = Math.min(left, right, near, far);
  if (min === left) pos.x = minX;
  else if (min === right) pos.x = maxX;
  else if (min === near) pos.z = minZ;
  else pos.z = maxZ;
  return true;
}

function slideAlong(x, z, nx, nz, gap, margin, side) {
  const into = x * nx + z * nz;
  if (into >= 0) return null;
  const w = gap <= 0 ? 1 : 1 - gap / margin;
  const tx = -nz;
  const tz = nx;
  const along = x * tx + z * tz;
  const dir = side || (along < 0 ? -1 : 1);
  const tang = dir * Math.max(along * dir, w);
  const keep = into * (1 - w);
  return [tx * tang + nx * keep, tz * tang + nz * keep];
}

// Which way round a box to go: the turn that swings the body toward the target about the box centre, so the
// choice holds steady along a face and round its corners; a dead-centre approach takes the nearer end.
function boxSide(pos, box, nx, nz, target) {
  const cx = (box.minX + box.maxX) / 2;
  const cz = (box.minZ + box.maxZ) / 2;
  if (target) {
    const turn = (pos.x - cx) * (target.z - cz) - (pos.z - cz) * (target.x - cx);
    const scale = Math.hypot(pos.x - cx, pos.z - cz) * Math.hypot(target.x - cx, target.z - cz);
    if (Math.abs(turn) > scale * 1e-3) return turn > 0 ? 1 : -1;
  }
  const alongX = Math.abs(nz) >= Math.abs(nx);
  const up = (alongX ? pos.x - cx : pos.z - cz) >= 0 ? 1 : -1;
  const tangentAxis = alongX ? -nz : nx;
  return up * (tangentAxis >= 0 ? 1 : -1);
}

// Bend a walk direction (unit dirX, dirZ) around round and box colliders: within `margin` of an obstacle the
// part heading into it fades out, and a head-on approach slides along it instead of stalling. Boxes are rounded
// the way that turns toward `target`, so a body never flips back and forth along a long face.
export function steer(pos, dirX, dirZ, solids, boxes, opts) {
  const o = opts || {};
  const pad = o.pad || 0;
  const margin = o.margin || 0.6;
  let x = dirX;
  let z = dirZ;
  for (const s of solids || []) {
    const dx = pos.x - s.x;
    const dz = pos.z - s.z;
    const d = Math.hypot(dx, dz);
    const gap = d - s.r - pad;
    if (gap > margin) continue;
    const nx = d > 1e-6 ? dx / d : 0;
    const nz = d > 1e-6 ? dz / d : -1;
    const next = slideAlong(x, z, nx, nz, gap, margin, 0);
    if (next) [x, z] = next;
  }
  for (const b of boxes || []) {
    const px = Math.max(b.minX, Math.min(b.maxX, pos.x));
    const pz = Math.max(b.minZ, Math.min(b.maxZ, pos.z));
    let dx = pos.x - px;
    let dz = pos.z - pz;
    let d = Math.hypot(dx, dz);
    let gap = d - pad;
    if (d < 1e-6) {
      const faces = [[pos.x - b.minX, -1, 0], [b.maxX - pos.x, 1, 0], [pos.z - b.minZ, 0, -1], [b.maxZ - pos.z, 0, 1]];
      faces.sort((p, q) => p[0] - q[0]);
      [, dx, dz] = faces[0];
      d = 1;
      gap = -faces[0][0] - pad;
    }
    if (gap > margin) continue;
    const nx = dx / d;
    const nz = dz / d;
    const next = slideAlong(x, z, nx, nz, gap, margin, boxSide(pos, b, nx, nz, o.target));
    if (next) [x, z] = next;
  }
  const len = Math.hypot(x, z);
  return len > 1e-6 ? { x: x / len, z: z / len } : { x: dirX, z: dirZ };
}

export function resolveBodies(knightPos, meleeSpirits, solids, boxes) {
  for (const s of solids) pushCircle(knightPos, s.x, s.z, s.r);
  for (const b of boxes || []) pushBox(knightPos, b, 0.1);
  const alive = meleeSpirits.filter((sp) => sp.alive);
  for (let i = 0; i < alive.length; i++) {
    const a = alive[i];
    const minSep = Math.max(0.92, 0.46 + (a.radius || 0));
    const dx = knightPos.x - a.pos.x;
    const dz = knightPos.z - a.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < minSep) {
      const nx = d > 1e-4 ? dx / d : 0;
      const nz = d > 1e-4 ? dz / d : -1;
      const overlap = (minSep - d) * 0.5;
      knightPos.x += nx * overlap;
      knightPos.z += nz * overlap;
      a.pos.x -= nx * overlap;
      a.pos.z -= nz * overlap;
    }
    for (let j = i + 1; j < alive.length; j++) {
      const b = alive[j];
      const sdx = a.pos.x - b.pos.x;
      const sdz = a.pos.z - b.pos.z;
      const sd = Math.hypot(sdx, sdz);
      const gap = Math.max(0.88, (a.radius || 0) + (b.radius || 0));
      if (sd < gap && sd > 1e-4) {
        const push = (gap - sd) * 0.5 / sd;
        a.pos.x += sdx * push; a.pos.z += sdz * push;
        b.pos.x -= sdx * push; b.pos.z -= sdz * push;
      }
    }
    for (const s of solids) pushCircle(a.pos, s.x, s.z, s.r + 0.12);
    for (const b of boxes || []) pushBox(a.pos, b, 0.18);
    a.mesh.position.copy(a.pos);
    if (a.skin) a.skin.model.position.set(a.pos.x, a.skin.model.position.y, a.pos.z);
  }
  for (const s of solids) pushCircle(knightPos, s.x, s.z, s.r);
  for (const b of boxes || []) pushBox(knightPos, b, 0.1);
}

export function sinkDead(list, dt, scene, fx) {
  for (let i = list.length - 1; i >= 0; i--) {
    const item = list[i];
    if (item.alive) continue;
    const skin = item.mesh.userData.wisp?.skin;
    if (!item.popped) {
      item.popped = true;
      if (fx) fx.burst(item.pos.x, 0.8, item.pos.z, skin ? 0xd01810 : 0xc880ff, 9, 3.2, -3.5);
    }
    item.fade = (item.fade == null ? (skin?.ready ? 2 : 0.42) : item.fade) - dt;
    if (skin?.ready) {
      skin.play("defeat", 0.06);
      groundSkin(item.mesh, skin, dt);
      if (item.fade <= 0) {
        scene.remove(item.mesh);
        list.splice(i, 1);
      }
      continue;
    }
    item.mesh.position.y -= dt * 1.9;
    item.mesh.rotation.y += dt * 7;
    const next = Math.max(0.04, item.mesh.scale.x * (1 - dt * 2.1));
    item.mesh.scale.setScalar(next);
    if (item.fade <= 0) {
      scene.remove(item.mesh);
      list.splice(i, 1);
    }
  }
}

function smooth(u) {
  return u * u * (3 - 2 * u);
}

export function mixKeys(keys, t) {
  if (!keys.length) return null;
  if (t <= keys[0][0]) return keys[0];
  const tail = keys[keys.length - 1];
  if (t >= tail[0]) return tail;
  let a = keys[0];
  let b = tail;
  for (let i = 0; i < keys.length - 1; i++) {
    if (t >= keys[i][0] && t <= keys[i + 1][0]) {
      a = keys[i];
      b = keys[i + 1];
      break;
    }
  }
  const u = smooth((t - a[0]) / ((b[0] - a[0]) || 1));
  const out = [t];
  for (let i = 1; i < a.length; i++) {
    const av = a[i];
    const bv = b[i];
    out.push(typeof av === "number" && typeof bv === "number" ? av + (bv - av) * u : (u < 0.5 ? av : bv));
  }
  return out;
}

export function aimRig(camera, keys, t) {
  const key = mixKeys(keys, t);
  if (!key) return;
  camera.position.set(key[1], key[2], key[3]);
  camera.lookAt(key[4], key[5], key[6]);
}

export function moveRig(obj, keys, t, dt) {
  const key = mixKeys(keys, t);
  if (!key) return;
  obj.position.x = key[1];
  obj.position.z = key[2];
  obj.rotation.y = key[3];
  if (key[4]) drive(obj.userData.actor, key[4], dt, 0.16);
}
