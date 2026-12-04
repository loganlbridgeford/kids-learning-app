import { closeStand } from "./game-art.js";

const CLIP = {
  idle: { row: 0, frames: 8, fps: 8, loop: true },
  walk: { row: 1, frames: 8, fps: 10, loop: true, stride: 0.62 },
  attack: { row: 2, frames: 8, fps: 14, loop: false, windupFrames: 2 },
  hit: { row: 3, frames: 8, fps: 22, loop: false }
};

function actor(file, worldHeight, stride) {
  const clips = {
    idle: Object.assign({}, CLIP.idle),
    walk: Object.assign({}, CLIP.walk, { stride: stride || CLIP.walk.stride }),
    attack: Object.assign({}, CLIP.attack),
    hit: Object.assign({}, CLIP.hit)
  };
  return {
    file,
    facing: "right",
    worldHeight,
    pixelHeight: 120,
    cols: 8,
    rows: 4,
    clips
  };
}

export function sideCastManifest() {
  return {
    replace: false,
    actors: {
      knight: Object.assign(actor("/assets/game-art/knight/knight.webp", 1.528, 0.691), {
        clips: {
          idle: { row: 0, frames: 8, fps: 8, loop: true },
          walk: { row: 1, frames: 8, fps: 10, loop: true, stride: 0.691 },
          attack: { row: 2, frames: 8, fps: 16, loop: false, windupFrames: 4 },
          hit: { row: 3, frames: 8, fps: 26.67, loop: false }
        }
      }),
      shadow: actor("/assets/game-art/lot/shadow_loader.webp", 1.08, 0.172),
      spearman: actor("/assets/game-art/lot/spearman_loader.webp", 1.501, 0.549),
      shieldman: actor("/assets/game-art/lot/shieldman_loader.webp", 1.502, 0.55),
      adam: actor("/assets/game-art/intro/adam_loader.webp", 1.5, 0.55),
      eve: actor("/assets/game-art/intro/eve_loader.webp", 1.399, 0.76),
      noah: actor("/assets/game-art/noah/noah_loader.webp", 1.468, 0.62),
      lot: actor("/assets/game-art/lot/lot_loader.webp", 1.488, 0.809),
      abram: actor("/assets/game-art/lot/abram_loader.webp", 1.48, 0.809),
      elder: actor("/assets/game-art/lot/elder_loader.webp", 1.499, 0.6),
      child: actor("/assets/game-art/intro/abel_loader.webp", 1.18, 0.45)
    }
  };
}

const PALETTES = {
  redsea: { sky: ["#8ec8e6", "#d7f0ea"], ground: ["#c4a36a", "#8d6a3e"], water: true },
  jordan: { sky: ["#b7d0dc", "#e7f0e4"], ground: ["#d2b98a", "#a68458"], river: true },
  jericho: { sky: ["#e4c99a", "#f3e2c0"], ground: ["#c6a36e", "#8d6b42"], wall: true },
  rahab: { sky: ["#c49a74", "#6e5344"], ground: ["#a68462", "#6e5340"], city: true },
  moses: { sky: ["#c5dde4", "#e7f2ea"], ground: ["#7aaa6a", "#c4b48a"], reeds: true },
  sodom: { sky: ["#241820", "#6a4030"], ground: ["#3a322c", "#2a221c"], fire: true },
  hagar: { sky: ["#f0d2a4", "#e7c48a"], ground: ["#e0b56a", "#c4924a"], dunes: true },
  joseph: { sky: ["#f2d7a8", "#e8c48a"], ground: ["#d2a86a", "#a67c48"], pit: true },
  darkness: { sky: ["#0c1018", "#1a2433"], ground: ["#1a1814", "#12100e"], night: true },
  amalek: { sky: ["#e6c898", "#f0ddb8"], ground: ["#c9a36a", "#8d6840"], dunes: true },
  serpents: { sky: ["#e7c49a", "#f3e0c0"], ground: ["#c9a36e", "#8a6844"], dunes: true }
};

function paintPlate(palette) {
  const spec = PALETTES[palette] || PALETTES.hagar;
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, spec.sky[0]);
  sky.addColorStop(1, spec.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 768, 560);
  if (spec.night) {
    ctx.fillStyle = "#f4efe2";
    for (let i = 0; i < 40; i++) {
      const x = (i * 97) % 740 + 10;
      const y = (i * 53) % 420 + 16;
      ctx.globalAlpha = 0.35 + (i % 5) * 0.1;
      ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = spec.ground[0];
  ctx.fillRect(0, 520, 768, 504);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = i % 2 ? spec.ground[1] : spec.ground[0];
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, 540 + i * 26, 768, 10 + (i % 3) * 4);
  }
  ctx.globalAlpha = 1;
  if (spec.fire) {
    const glow = ctx.createRadialGradient(590, 500, 8, 560, 520, 210);
    glow.addColorStop(0, "rgba(255, 168, 48, 0.95)");
    glow.addColorStop(0.35, "rgba(190, 64, 16, 0.55)");
    glow.addColorStop(1, "rgba(40, 12, 8, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(340, 320, 428, 320);
    ctx.fillStyle = "#4a3024";
    ctx.fillRect(548, 534, 78, 18);
    ctx.fillStyle = "#ffb04a";
    ctx.beginPath();
    ctx.ellipse(587, 530, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff7a28";
    ctx.beginPath();
    ctx.ellipse(587, 522, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (spec.water) {
    function wall(x, width, flip) {
      const grad = ctx.createLinearGradient(x, 0, x + width, 0);
      const deep = "#0c5c62";
      const mid = "#16867c";
      const foam = "#e7f7f2";
      if (flip) {
        grad.addColorStop(0, foam);
        grad.addColorStop(0.08, mid);
        grad.addColorStop(1, deep);
      } else {
        grad.addColorStop(0, deep);
        grad.addColorStop(0.92, mid);
        grad.addColorStop(1, foam);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, 140, width, 620);
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 4;
      const edge = flip ? x + 10 : x + width - 14;
      for (let i = 0; i < 9; i++) {
        const y = 170 + i * 62;
        ctx.beginPath();
        ctx.moveTo(edge, y);
        ctx.quadraticCurveTo(edge + (flip ? 16 : -16), y + 18, edge, y + 36);
        ctx.stroke();
      }
    }
    wall(0, 248, false);
    wall(520, 248, true);
    const gap = ctx.createLinearGradient(0, 140, 0, 520);
    gap.addColorStop(0, "#7eb8d4");
    gap.addColorStop(1, "#d7efe4");
    ctx.fillStyle = gap;
    ctx.fillRect(240, 140, 288, 380);
  }
  if (spec.river) {
    ctx.fillStyle = "#3e8eb0";
    ctx.fillRect(0, 470, 768, 90);
    ctx.fillStyle = "#d5eef6";
    ctx.fillRect(0, 500, 768, 8);
  }
  if (spec.wall) {
    ctx.fillStyle = "#6e5a48";
    ctx.fillRect(20, 430, 728, 180);
    ctx.fillStyle = "#8d7360";
    for (let i = 0; i < 14; i++) ctx.fillRect(28 + i * 52, 398, 32, 40);
  }
  if (spec.reeds) {
    ctx.strokeStyle = "#2f6a3a";
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const x = 40 + i * 46;
      ctx.beginPath();
      ctx.moveTo(x, 620);
      ctx.quadraticCurveTo(x + 10, 500, x - 6, 440);
      ctx.stroke();
    }
    ctx.fillStyle = "#2f86a8";
    ctx.fillRect(0, 560, 768, 70);
  }
  if (spec.dunes) {
    ctx.fillStyle = spec.ground[1];
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.quadraticCurveTo(180, 470, 380, 540);
    ctx.quadraticCurveTo(560, 600, 768, 500);
    ctx.lineTo(768, 620);
    ctx.lineTo(0, 620);
    ctx.fill();
  }
  if (!spec.water) {
    const horizon = ctx.createLinearGradient(0, 500, 0, 560);
    horizon.addColorStop(0, "rgba(255,255,255,0)");
    horizon.addColorStop(0.5, "rgba(255,244,220,0.35)");
    horizon.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 500, 768, 70);
  }
  return canvas;
}

function paintGround(palette) {
  const spec = PALETTES[palette] || PALETTES.hagar;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = spec.ground[0];
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = i % 2 ? spec.ground[1] : spec.ground[0];
    ctx.globalAlpha = 0.45;
    ctx.fillRect((i * 37) % 480, (i * 19) % 240, 80 + (i % 5) * 12, 6);
  }
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 512, 18);
  ctx.globalAlpha = 1;
  if (spec.pit) {
    ctx.fillStyle = "#3a2a1c";
    ctx.beginPath();
    ctx.ellipse(256, 210, 36, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1c120c";
    ctx.beginPath();
    ctx.ellipse(256, 210, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

function fillApron(image, band) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const sw = image.width;
  const sh = image.height;
  const sx = Math.floor(band.u0 * sw);
  const sy = Math.floor(band.v0 * sh);
  const sW = Math.max(8, Math.floor((band.u1 - band.u0) * sw));
  const sH = Math.max(8, Math.floor((band.v1 - band.v0) * sh));
  const tileW = 170;
  const tileH = Math.max(72, Math.round(tileW * (sH / sW)));
  for (let y = 0; y < 512; y += tileH) {
    for (let x = 0; x < 512; x += tileW) {
      ctx.drawImage(image, sx, sy, sW, sH, x, y, tileW + 1, tileH + 1);
    }
  }
  const shade = ctx.createLinearGradient(0, 0, 0, 512);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(30,16,0,0.18)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 512, 512);
  return canvas;
}

function playBand(hud, hint) {
  const top = hud ? Math.ceil(hud.getBoundingClientRect().bottom) + 2 : 96;
  const hintTop = hint ? hint.getBoundingClientRect().top : window.innerHeight * 0.72;
  const bottom = Math.floor(hintTop) - 4;
  const height = Math.max(120, bottom - top);
  return { top, bottom: top + height, height };
}

export function createSideStage(THREE, opts) {
  const { scene, camera, knightPos, levelArt, palette, knight } = opts;
  scene.fog = null;
  const sky = (PALETTES[palette] || PALETTES.hagar).sky[0];
  scene.background = new THREE.Color(sky);

  const plate = new THREE.CanvasTexture(paintPlate(palette));
  plate.colorSpace = THREE.SRGBColorSpace;
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: plate, depthWrite: false, side: THREE.DoubleSide })
  );
  backdrop.userData.stage = true;
  backdrop.renderOrder = -2;
  scene.add(backdrop);

  const groundMap = new THREE.CanvasTexture(paintGround(palette));
  groundMap.colorSpace = THREE.SRGBColorSpace;
  groundMap.wrapS = THREE.RepeatWrapping;
  groundMap.wrapT = THREE.RepeatWrapping;
  groundMap.repeat.set(palette === "joseph" ? 1 : 4, palette === "joseph" ? 1 : 3);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 14),
    new THREE.MeshBasicMaterial({ map: groundMap })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.userData.stage = true;
  ground.renderOrder = -1;
  scene.add(ground);

  const painted = [];
  let plateOrigin = null;
  const plateNdc = new THREE.Vector3();
  const plateLook = new THREE.Vector3();
  const plateRight = new THREE.Vector3();
  const plateUp = new THREE.Vector3();
  const plateAnchor = new THREE.Vector3();
  if (opts.painted) {
    backdrop.visible = false;
    ground.visible = !!opts.painted.apron;
    scene.background = new THREE.Color(opts.painted.sand || "#ce8436");
    const loader = new THREE.TextureLoader();
    opts.painted.layers.forEach((layer, index) => {
      const tex = loader.load(layer.url);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      mesh.userData.stage = true;
      mesh.userData.parallax = layer.parallax;
      mesh.userData.depth = layer.depth;
      mesh.userData.fit = layer.fit || "";
      mesh.userData.focus = layer.focus;
      mesh.userData.pan = layer.pan || 0;
      mesh.userData.lift = layer.lift || 0;
      mesh.userData.zoom = layer.zoom || 1;
      mesh.userData.span = layer.span || 1.08;
      mesh.renderOrder = layer.depth != null && layer.depth < 4 ? 4 : -8 + index;
      scene.add(mesh);
      painted.push(mesh);
    });
  }

  if (opts.painted && opts.painted.apron) {
    ground.scale.set(2.2, 0.38, 1);
    ground.renderOrder = 1;
    ground.material.color.set(opts.painted.apron.bottom || "#8a5a30");
    const band = opts.painted.apron.band;
    if (band && opts.painted.apron.url) {
      const loader = new THREE.TextureLoader();
      loader.load(opts.painted.apron.url, (tex) => {
        const baked = fillApron(tex.image, band);
        const map = new THREE.CanvasTexture(baked);
        map.colorSpace = THREE.SRGBColorSpace;
        map.wrapS = THREE.RepeatWrapping;
        map.wrapT = THREE.RepeatWrapping;
        map.repeat.set(3, 2);
        ground.material.map = map;
        ground.material.color.set(0xffffff);
        ground.material.needsUpdate = true;
      });
    }
  }

  let swept = false;
  const anchors = new Map();

  function hideBulk() {
    if (swept) return;
    swept = true;
    scene.traverse((obj) => {
      if (!obj.isMesh || obj.userData.stage) return;
      if (!obj.geometry) return;
      if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
      const radius = obj.geometry.boundingSphere.radius * Math.max(obj.scale.x, obj.scale.y, obj.scale.z);
      const flat = Math.abs(Math.abs(obj.rotation.x) - Math.PI / 2) < 0.35;
      if (flat && radius > 2.5) obj.visible = false;
      else if (obj.parent === scene && radius > 2.4) obj.visible = false;
    });
  }

  function hideRings() {
    scene.traverse((obj) => {
      if (!obj.isMesh || obj.userData.stage || !obj.material || !obj.material.color) return;
      const color = obj.material.color;
      const arrow = color.r > 0.85 && color.g > 0.7 && color.b > 0.5 && color.g < 0.92;
      if (arrow) return;
      obj.visible = false;
    });
  }

  function sheetFor(foe) {
    if (foe._sheet) return foe._sheet;
    foe._sheet = "shadow";
    return "shadow";
  }

  function hideTelegraphs() {
    scene.traverse((obj) => {
      if (obj.userData.stage || !obj.material || !obj.material.color) return;
      if (!obj.isMesh && !obj.isLine) return;
      const color = obj.material.color;
      const red = color.r > 0.7 && color.g < 0.4 && color.b < 0.45 && color.r > color.g + 0.25;
      if (red) obj.visible = false;
    });
  }

  function laneOf(list) {
    const slots = [
      { x: -1.35, z: -0.4 },
      { x: 1.4, z: -0.55 },
      { x: -0.45, z: -0.9 },
      { x: 0.55, z: -1.05 }
    ];
    const queued = list.filter((foe) => foe && (foe.pos || foe.position));
    const shown = queued.slice(0, 4);
    shown.forEach((foe, index) => {
      const pos = foe.pos || foe.position;
      const slot = slots[index];
      pos.x = knightPos.x + slot.x;
      pos.z = knightPos.z + slot.z;
      if (pos.y > 0.4) pos.y = 0;
      if (!anchors.has(foe)) {
        const anchor = new THREE.Group();
        scene.add(anchor);
        anchors.set(foe, anchor);
        levelArt.adopt(sheetFor(foe), anchor);
      }
      const anchor = anchors.get(foe);
      anchor.position.set(pos.x, 0, pos.z);
      anchor.userData.attacking = !!(foe.windup > 0 || foe.swing > 0 || foe._attack);
      anchor.userData.hurting = !!(foe.stagger > 0 || foe.alive === false);
      if (foe.mesh) foe.mesh.visible = false;
      if (foe.figure) foe.figure.visible = false;
      if (foe.arc) foe.arc.visible = false;
      if (foe.rim) foe.rim.visible = false;
      if (foe.visible !== undefined && foe.isMesh) foe.visible = false;
    });
    queued.forEach((foe) => {
      if (shown.includes(foe)) return;
      if (foe.mesh) foe.mesh.visible = false;
      if (foe.figure) foe.figure.visible = false;
      if (foe.visible !== undefined && foe.isMesh) foe.visible = false;
    });
    const live = new Set(shown);
    for (const [foe, anchor] of anchors) {
      if (live.has(foe)) continue;
      scene.remove(anchor);
      levelArt.drop(anchor);
      anchors.delete(foe);
    }
  }

  function layoutBack(back) {
    const rooted = [];
    const loose = [];
    for (const person of back) {
      if (!person || !person.group) continue;
      if (person.group.parent && person.group.parent !== scene) rooted.push(person);
      else loose.push(person);
    }
    const parents = new Set(rooted.map((person) => person.group.parent));
    parents.forEach((parent) => {
      parent.position.set(knightPos.x, 0, knightPos.z + 3.15);
      if (parent.scale.x > 1.2) parent.scale.set(1, 1, 1);
    });
    rooted.forEach((person, index) => {
      const x = person.x == null ? (index - (rooted.length - 1) / 2) * 0.92 : person.x;
      const z = person.z == null ? 0.1 : person.z;
      person.group.position.set(x, 0, z);
    });
    loose.forEach((person, index) => {
      const x = person.x == null ? (index - (loose.length - 1) / 2) * 0.92 : person.x;
      const z = person.z == null ? 3.15 : person.z;
      person.group.position.set(knightPos.x + x, 0, knightPos.z + z);
    });
  }

  function present(dt) {
    knightPos.y = 0;
    if (knight) knight.position.y = 0;
    hideBulk();
    hideRings();
    if (opts.hide) {
      for (const obj of opts.hide()) {
        if (obj) obj.visible = false;
      }
    }
    const lane = opts.lane ? opts.lane() : [];
    laneOf(lane);
    layoutBack(opts.back ? opts.back() : []);
    const props = opts.props ? opts.props() : [];
    props.forEach((prop) => {
      if (!prop || !prop.group) return;
      const y = prop.keepY ? prop.group.position.y : (prop.y || 0);
      if (prop.group.parent && prop.group.parent !== scene && prop.reparent) scene.attach(prop.group);
      prop.group.position.x = knightPos.x + (prop.x || 0);
      prop.group.position.z = knightPos.z + (prop.z == null ? 4.05 : prop.z);
      if (!prop.keepY) prop.group.position.y = y;
    });
    const stand = closeStand(camera, playBand(opts.hud, opts.hint).height, window.innerHeight);
    const dist = stand.back + 5.4;
    const half = ((camera.fov || 68) * Math.PI / 180) / 2;
    const viewH = 2 * dist * Math.tan(half);
    const viewW = viewH * (camera.aspect || 0.46);
    backdrop.scale.set(viewW * 1.2, viewH * 1.15, 1);
    backdrop.position.set(knightPos.x, viewH * 0.22, knightPos.z + 5.2);
    backdrop.lookAt(camera.position.x, backdrop.position.y, camera.position.z - 1);
    ground.position.set(knightPos.x, 0, knightPos.z + (opts.painted && opts.painted.apron ? -3.5 : 1.1));
    if (painted.length) {
      camera.position.set(knightPos.x, stand.height, knightPos.z - stand.back);
      camera.lookAt(knightPos.x, 0.95, knightPos.z + 0.35);
      camera.updateMatrixWorld(true);
      plateNdc.set(knightPos.x, 0, knightPos.z).project(camera);
      const ndcX = Math.min(0.4, Math.max(-0.4, plateNdc.x));
      const ndcY = Math.min(0.15, Math.max(-0.82, plateNdc.y));
      const aspect = opts.painted.aspect;
      const footFrac = opts.painted.footFrac;
      const focusU = opts.painted.focusU;
      const half = ((camera.fov || 68) * Math.PI / 180) / 2;
      camera.getWorldDirection(plateLook);
      plateRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
      plateUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
      if (plateOrigin == null) plateOrigin = knightPos.x;
      const slide = knightPos.x - plateOrigin;
      painted.forEach((mesh, index) => {
        const gap = mesh.userData.depth == null ? 8.4 + (painted.length - 1 - index) * 0.55 : mesh.userData.depth;
        const dist = Math.max(1.2, stand.back + gap);
        const viewH = 2 * dist * Math.tan(half);
        const viewW = viewH * (camera.aspect || 0.46);
        let planeH = viewH * (1 - ndcY) / (2 * footFrac);
        let planeW = planeH * aspect;
        if (mesh.userData.fit === "width") {
          planeW = viewW * 0.92;
          planeH = planeW / aspect;
        } else if (mesh.userData.fit === "frame") {
          planeW = viewW * (mesh.userData.span || 1.08);
          planeH = planeW / aspect;
        }
        planeW *= mesh.userData.zoom;
        planeH *= mesh.userData.zoom;
        const focus = mesh.userData.focus == null ? focusU : mesh.userData.focus;
        mesh.scale.set(planeW, planeH, 1);
        plateAnchor.copy(camera.position).addScaledVector(plateLook, dist);
        plateAnchor.addScaledVector(plateRight, ndcX * viewW * 0.5);
        plateAnchor.addScaledVector(plateUp, ndcY * viewH * 0.5);
        mesh.position.copy(plateAnchor);
        mesh.position.addScaledVector(plateRight, (0.5 - focus) * planeW);
        mesh.position.addScaledVector(plateRight, mesh.userData.pan * planeW);
        mesh.position.addScaledVector(plateUp, -(0.5 - footFrac) * planeH);
        mesh.position.addScaledVector(plateUp, mesh.userData.lift * planeH);
        mesh.position.x -= slide * mesh.userData.parallax;
        mesh.quaternion.copy(camera.quaternion);
      });
    }
    hideTelegraphs();
    if (opts.onPresent) opts.onPresent(dt || 0);
  }

  function placeCamera() {
    const band = playBand(opts.hud, opts.hint);
    const stand = closeStand(camera, band.height, window.innerHeight);
    camera.position.set(knightPos.x, stand.height, knightPos.z - stand.back);
    camera.lookAt(knightPos.x, 0.95, knightPos.z + 0.35);
  }

  return { present, placeCamera };
}
