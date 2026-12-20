import { closeStand, mountControlDock } from "./game-art.js";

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
          attack: {
            row: 2, frames: 8, fps: 16, loop: false, windupFrames: 3,
            beats: [0, 0.07, 0.095, 0.12, 0.19, 0.28, 0.35, 0.42]
          },
          hit: { row: 3, frames: 8, fps: 26.67, loop: false }
        }
      }),
      shadow: actor("/assets/game-art/lot/shadow_loader.webp", 1.08, 0.172),
      spearman: actor("/assets/game-art/lot/spearman_loader.webp", 1.476, 0.549),
      shieldman: actor("/assets/game-art/lot/shieldman_loader.webp", 1.502, 0.55),
      adam: actor("/assets/game-art/intro/adam_loader.webp", 1.5, 0.55),
      eve: actor("/assets/game-art/intro/eve_loader.webp", 1.395, 0.76),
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
    ground.visible = false;
    scene.background = new THREE.Color(opts.painted.sand || "#ce8436");
    const loader = new THREE.TextureLoader();
    opts.painted.layers.forEach((layer, index) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      const tex = loader.load(layer.url, () => {
        if (layer.feather) featherEdge(tex, layer.feather);
        if (layer.featherTop) featherTop(tex, layer.featherTop);
        if (layer.featherBottom) featherBottom(tex, layer.featherBottom);
        if (layer.extend) {
          const info = extendSides(tex, layer.extend);
          if (info) {
            mesh.userData.aspect = info.aspect;
            mesh.userData.padLeft = info.padLeft;
            mesh.userData.artSpan = info.artSpan;
          }
        }
        if (layer.groundSkirt) {
          if (layer.groundSkirt !== "flat") {
            const extra = layer.groundSkirt === true ? 0.35 : layer.groundSkirt;
            const keep = extendGround(tex, extra);
            mesh.userData.aspect = tex.image.width / tex.image.height;
            mesh.userData.skirtKeep = keep;
            if (mesh.userData.metres) mesh.userData.metres /= keep;
          }
          attachGroundSkirt(mesh, tex, layer.skirtColor, layer.groundPaint);
          if (layer.groundPaint === "torch") mesh.userData.skirtOverlap = 0.95;
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      mesh.material.map = tex;
      mesh.userData.stage = true;
      mesh.userData.parallax = layer.parallax;
      mesh.userData.depth = layer.depth;
      mesh.userData.fit = layer.fit || "";
      mesh.userData.focus = layer.focus;
      mesh.userData.pan = layer.pan || 0;
      mesh.userData.lift = layer.lift || 0;
      mesh.userData.zoom = layer.zoom || 1;
      mesh.userData.span = layer.span || 1.08;
      mesh.userData.metres = layer.metres || 0;
      mesh.userData.foot = layer.footFrac || 0;
      mesh.userData.cover = !!layer.cover;
      mesh.renderOrder = layer.depth != null && layer.depth < 4 ? 4 : -8 + index;
      scene.add(mesh);
      painted.push(mesh);
    });
  }

  function featherEdge(texture, fraction) {
    const image = texture.image;
    if (!image || !image.width) return;
    if (image.dataset && image.dataset.feathered) return;
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const fade = Math.max(8, Math.round(image.width * fraction));
    const grad = ctx.createLinearGradient(0, 0, fade, 0);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, fade, image.height);
    canvas.dataset.feathered = "1";
    texture.image = canvas;
    texture.needsUpdate = true;
  }

  function featherTop(texture, spec) {
    const image = texture.image;
    if (!image || !image.width) return;
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const reach = Math.round(image.width * (spec.left == null ? 1 : spec.left));
    const fade = Math.max(12, Math.round(image.height * (spec.fraction || 0.1)));
    const img = ctx.getImageData(0, 0, reach, fade);
    for (let x = 0; x < reach; x++) {
      const wave = fade * (0.28 + 0.72 * (0.5 + 0.5 * Math.sin(x * 0.041) * Math.cos(x * 0.017)));
      const edge = reach - x < 36 ? (reach - x) / 36 : 1;
      for (let y = 0; y < fade; y++) {
        const along = y / wave;
        const keep = along >= 1 ? 1 : along * along;
        const i = (y * reach + x) * 4 + 3;
        img.data[i] = Math.round(img.data[i] * (1 - edge + edge * keep));
      }
    }
    ctx.putImageData(img, 0, 0);
    texture.image = canvas;
    texture.needsUpdate = true;
  }

  function featherBottom(texture, fraction) {
    const image = texture.image;
    if (!image || !image.height) return;
    if (image.dataset && image.dataset.bottomed) return;
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const fade = Math.max(8, Math.round(image.height * fraction));
    const grad = ctx.createLinearGradient(0, image.height - fade, 0, image.height);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,1)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = grad;
    ctx.fillRect(0, image.height - fade, image.width, fade);
    canvas.dataset.bottomed = "1";
    texture.image = canvas;
    texture.needsUpdate = true;
  }

  function extendGround(texture, extra) {
    const image = texture.image;
    if (!image || !image.height || extra <= 0) return 1;
    const add = Math.round(image.height * extra);
    const band = Math.max(32, Math.round(image.height * 0.18));
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height + add;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    let y = image.height;
    let flip = false;
    while (y < canvas.height) {
      const slice = Math.min(band, canvas.height - y);
      ctx.save();
      if (flip) {
        ctx.translate(0, y + slice);
        ctx.scale(1, -1);
        ctx.drawImage(image, 0, image.height - band, image.width, slice, 0, 0, image.width, slice);
      } else {
        ctx.drawImage(image, 0, image.height - band, image.width, slice, 0, y, image.width, slice);
      }
      ctx.restore();
      y += slice;
      flip = !flip;
    }
    texture.image = canvas;
    texture.needsUpdate = true;
    return image.height / canvas.height;
  }

  function paintTorchGround(source) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    let base = [42, 36, 22];
    if (source && source.width) {
      const sample = document.createElement("canvas");
      sample.width = 8;
      sample.height = 8;
      const read = sample.getContext("2d", { willReadFrequently: true });
      read.drawImage(source, 0, source.height - 24, source.width, 24, 0, 0, 8, 8);
      const data = read.getImageData(0, 0, 8, 8).data;
      let red = 0;
      let green = 0;
      let blue = 0;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 200) continue;
        red += data[i];
        green += data[i + 1];
        blue += data[i + 2];
        count += 1;
      }
      if (count) base = [red / count, green / count, blue / count];
    }
    const wash = ctx.createLinearGradient(0, 0, 1024, 0);
    wash.addColorStop(0, "rgb(" + Math.round(base[0] + 38) + "," + Math.round(base[1] + 18) + "," + Math.round(base[2] + 4) + ")");
    wash.addColorStop(0.42, "rgb(" + Math.round(base[0] + 8) + "," + Math.round(base[1] + 6) + "," + Math.round(base[2]) + ")");
    wash.addColorStop(1, "rgb(" + Math.round(base[0] * 0.72) + "," + Math.round(base[1] * 0.8) + "," + Math.round(base[2] * 0.7) + ")");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 520; i++) {
      const x = (i * 97) % 1024;
      const y = (i * 53) % 512;
      const warm = x < 460;
      ctx.fillStyle = warm
        ? "rgba(" + (78 + (i % 24)) + "," + (52 + (i % 16)) + ",22,0.35)"
        : "rgba(" + (28 + (i % 14)) + "," + (36 + (i % 12)) + ",18,0.4)";
      ctx.beginPath();
      ctx.ellipse(x, y, 16 + (i % 36), 7 + (i % 12), (i % 6) * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 860; i++) {
      const x = (i * 41) % 1024;
      const y = 28 + (i * 17) % 470;
      ctx.strokeStyle = x < 420 ? (i % 3 ? "#6a5834" : "#3f4a2c") : (i % 2 ? "#314028" : "#24301c");
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (i % 5) - 2, y - 8, x + (i % 7) - 3, y - 14);
      ctx.stroke();
    }
    for (let i = 0; i < 54; i++) {
      const x = (i * 73 + 20) % 1024;
      const y = 48 + (i * 61) % 430;
      ctx.fillStyle = i % 2 ? "#5a4a38" : "#2a241c";
      ctx.beginPath();
      ctx.ellipse(x, y, 6 + (i % 9), 3 + (i % 4), 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    const img = ctx.getImageData(0, 0, 1024, 512);
    const edgeAt = (x) => 28 + 18 * Math.sin(x * 0.028) + 11 * Math.sin(x * 0.081) + 7 * Math.sin(x * 0.19);
    for (let x = 0; x < 1024; x++) {
      const wave = edgeAt(x);
      for (let y = 0; y < 140; y++) {
        const keep = y < wave - 8 ? 0 : y < wave + 10 ? (y - (wave - 8)) / 18 : 1;
        const i = (y * 1024 + x) * 4 + 3;
        img.data[i] = Math.round(img.data[i] * Math.max(0, Math.min(1, keep)));
      }
    }
    ctx.putImageData(img, 0, 0);
    for (let i = 0; i < 42; i++) {
      const x = (i * 24 + 8) % 1024;
      const wave = edgeAt(x);
      ctx.strokeStyle = x < 420 ? "#8a7044" : "#4a5a34";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, wave + 8);
      ctx.quadraticCurveTo(x - 5, wave - 10, x + 3, wave - 24);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 6, wave + 4);
      ctx.quadraticCurveTo(x + 10, wave - 8, x + 4, wave - 16);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = x < 420 ? "#6a5840" : "#3a342c";
        ctx.beginPath();
        ctx.ellipse(x + 10, wave - 2, 9, 5, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return canvas;
  }

  function attachGroundSkirt(host, texture, skirtColor, paint) {
    const image = texture.image;
    if (!image || !image.width || host.userData.skirtMesh) return;
    const rows = Math.max(8, Math.round(image.height * 0.015));
    const sample = document.createElement("canvas");
    sample.width = Math.min(64, image.width);
    sample.height = rows;
    const read = sample.getContext("2d", { willReadFrequently: true });
    const srcX = Math.round(image.width * 0.25);
    const srcW = Math.round(image.width * 0.5);
    read.drawImage(image, srcX, image.height - rows, srcW, rows, 0, 0, sample.width, sample.height);
    const data = read.getImageData(0, 0, sample.width, sample.height).data;
    let red = 0;
    let green = 0;
    let blue = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 200) continue;
      red += data[i];
      green += data[i + 1];
      blue += data[i + 2];
      count += 1;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 4;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = skirtColor || (count
      ? "rgb(" + Math.round(red / count) + "," + Math.round(green / count) + "," + Math.round(blue / count) + ")"
      : "#8a6844");
    ctx.fillRect(0, 0, 4, 4);
    const map = new THREE.CanvasTexture(paint === "torch" ? paintTorchGround(image) : canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.LinearFilter;
    map.minFilter = THREE.LinearFilter;
    map.generateMipmaps = false;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide })
    );
    mesh.userData.stage = true;
    mesh.renderOrder = paint === "torch" ? (host.renderOrder || 0) + 0.5 : (host.renderOrder || 0) - 0.5;
    mesh.visible = false;
    scene.add(mesh);
    host.userData.skirtMesh = mesh;
  }

  function extendSides(texture, pad) {
    const image = texture.image;
    if (!image || !image.width) return null;
    if (image.dataset && image.dataset.extended) return null;
    const left = Math.round(image.width * (pad.left || 0));
    const right = Math.round(image.width * (pad.right || 0));
    if (left + right < 2) return null;
    const canvas = document.createElement("canvas");
    canvas.width = image.width + left + right;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, left, 0);
    const strip = Math.min(180, Math.floor(image.width * 0.08));
    const paintPad = (span, destStart, fromRight) => {
      let filled = 0;
      let flip = true;
      while (filled < span) {
        const w = Math.min(strip, span - filled);
        const srcX = fromRight ? image.width - w : 0;
        const destX = fromRight ? destStart + filled : destStart - filled - w;
        ctx.save();
        if (flip) {
          ctx.translate(destX + w, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(image, srcX, 0, w, image.height, 0, 0, w, image.height);
        } else {
          ctx.drawImage(image, srcX, 0, w, image.height, destX, 0, w, image.height);
        }
        ctx.restore();
        filled += w;
        flip = !flip;
      }
    };
    if (left > 0) paintPad(left, left, false);
    if (right > 0) paintPad(right, left + image.width, true);
    canvas.dataset.extended = "1";
    texture.image = canvas;
    texture.needsUpdate = true;
    return {
      aspect: canvas.width / canvas.height,
      padLeft: left / canvas.width,
      artSpan: image.width / canvas.width
    };
  }

  const dockColor = (opts.painted && opts.painted.sand) || (PALETTES[palette] || PALETTES.hagar).ground[0];
  mountControlDock(dockColor);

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
      if (!obj.isMesh || obj.userData.stage || obj.userData.enemy || !obj.material || !obj.material.color) return;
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
      if (obj.userData.stage || obj.userData.enemy || !obj.material || !obj.material.color) return;
      if (!obj.isMesh && !obj.isLine) return;
      const color = obj.material.color;
      const red = color.r > 0.7 && color.g < 0.4 && color.b < 0.45 && color.r > color.g + 0.25;
      if (red) obj.visible = false;
    });
  }

  const glideHeight = { wisp: 0.15, archer: 0.11, sword: 0.09, spear: 0.1 };
  let shadowMap = null;
  function softShadow() {
    if (!shadowMap) {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 32;
      const ctx = canvas.getContext("2d");
      const grad = ctx.createRadialGradient(32, 16, 2, 32, 16, 16);
      grad.addColorStop(0, "rgba(24,16,28,0.5)");
      grad.addColorStop(1, "rgba(24,16,28,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 32);
      shadowMap = new THREE.CanvasTexture(canvas);
      shadowMap.colorSpace = THREE.SRGBColorSpace;
    }
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
      depthTest: false
    }));
    sprite.center.set(0.5, 0.5);
    sprite.scale.set(0.95, 0.32, 1);
    sprite.renderOrder = 1;
    sprite.userData.stage = true;
    return sprite;
  }

  function skinOf(foe) {
    const skin = foe.skin || foe.mesh?.userData.wisp?.skin || foe.userData?.actor;
    return skin?.ready && skin.model.userData.enemy ? skin : null;
  }

  function laneOf(list) {
    const slots = (opts.laneBox && opts.laneBox.slots) || [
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
      let x = knightPos.x + slot.x + (opts.laneShift || 0);
      let z = knightPos.z + slot.z;
      const box = opts.laneBox;
      if (box) {
        if (box.minX != null) x = Math.max(knightPos.x + box.minX, x);
        if (box.maxX != null) x = Math.min(knightPos.x + box.maxX, x);
        if (box.minZ != null) z = Math.max(knightPos.z + box.minZ, z);
        if (box.maxZ != null) z = Math.min(knightPos.z + box.maxZ, z);
      }
      pos.x = x;
      pos.z = z;
      if (pos.y > 0.4) pos.y = 0;
      const skin = skinOf(foe);
      if (skin) {
        skin.model.visible = true;
        if (foe.mesh) foe.mesh.visible = true;
        if (foe.arc) foe.arc.visible = false;
        if (foe.rim) foe.rim.visible = false;
        if (foe.isMesh) foe.visible = false;
        return;
      }
      if (!anchors.has(foe)) {
        const anchor = new THREE.Group();
        scene.add(anchor);
        anchors.set(foe, anchor);
        levelArt.adopt(sheetFor(foe), anchor);
      }
      const anchor = anchors.get(foe);
      const glide = glideHeight[sheetFor(foe)];
      const lift = glide ? glide + Math.sin(performance.now() / 520 + index * 1.4) * 0.04 : 0;
      anchor.position.set(pos.x, lift, pos.z);
      if (glide) {
        if (!anchor.userData.blob) {
          const blob = softShadow();
          scene.add(blob);
          anchor.userData.blob = blob;
        }
        anchor.userData.blob.position.set(pos.x, 0.03, pos.z);
        anchor.userData.blob.visible = true;
      } else if (anchor.userData.blob) anchor.userData.blob.visible = false;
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
      const skin = skinOf(foe);
      if (skin) skin.model.visible = false;
      if (foe.mesh) foe.mesh.visible = false;
      if (foe.figure) foe.figure.visible = false;
      if (foe.visible !== undefined && foe.isMesh) foe.visible = false;
    });
    const live = new Set(shown.filter((foe) => !skinOf(foe)));
    for (const [foe, anchor] of anchors) {
      if (live.has(foe)) continue;
      if (anchor.userData.blob) scene.remove(anchor.userData.blob);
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
      person.group.position.set(x, person.y || 0, z);
    });
    loose.forEach((person, index) => {
      const x = person.x == null ? (index - (loose.length - 1) / 2) * 0.92 : person.x;
      const z = person.z == null ? 3.15 : person.z;
      person.group.position.set(knightPos.x + x, person.y || 0, knightPos.z + z);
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
    ground.position.set(knightPos.x, 0, knightPos.z + 1.1);
    if (painted.length) {
      camera.position.set(knightPos.x, stand.height, knightPos.z - stand.back);
      camera.lookAt(knightPos.x, 0.95, knightPos.z + 0.35);
      camera.updateMatrixWorld(true);
      plateNdc.set(knightPos.x, 0, knightPos.z).project(camera);
      const ndcX = Math.min(0.4, Math.max(-0.4, plateNdc.x));
      const ndcY = Math.min(0.15, Math.max(-0.82, plateNdc.y));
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
        const aspect = mesh.userData.aspect || opts.painted.aspect;
        const foot = (mesh.userData.foot || footFrac) * (mesh.userData.skirtKeep || 1);
        let planeH = viewH * (1 - ndcY) / (2 * foot);
        let planeW = planeH * aspect;
        if (mesh.userData.metres) {
          planeH = mesh.userData.metres;
          planeW = planeH * aspect;
        } else if (mesh.userData.fit === "width") {
          planeW = viewW * 0.92;
          planeH = planeW / aspect;
        } else if (mesh.userData.fit === "frame") {
          planeW = viewW * (mesh.userData.span || 1.08);
          planeH = planeW / aspect;
        }
        planeW *= mesh.userData.zoom;
        planeH *= mesh.userData.zoom;
        const focusRaw = mesh.userData.focus == null ? focusU : mesh.userData.focus;
        const focus = mesh.userData.artSpan
          ? mesh.userData.padLeft + focusRaw * mesh.userData.artSpan
          : focusRaw;
        mesh.scale.set(planeW, planeH, 1);
        plateAnchor.copy(camera.position).addScaledVector(plateLook, dist);
        plateAnchor.addScaledVector(plateRight, ndcX * viewW * 0.5);
        plateAnchor.addScaledVector(plateUp, ndcY * viewH * 0.5);
        mesh.position.copy(plateAnchor);
        mesh.position.addScaledVector(plateRight, (0.5 - focus) * planeW);
        mesh.position.addScaledVector(plateRight, mesh.userData.pan * planeW);
        mesh.position.addScaledVector(plateUp, -(0.5 - foot) * planeH);
        mesh.position.addScaledVector(plateUp, mesh.userData.lift * planeH);
        mesh.position.x -= slide * mesh.userData.parallax;
        if (mesh.userData.cover) {
          const halfView = viewW * 0.5 + 0.45;
          const along = mesh.position.clone().sub(plateAnchor).dot(plateRight);
          const leftEdge = along - planeW * 0.5;
          const rightEdge = along + planeW * 0.5;
          let nudge = 0;
          if (leftEdge > -halfView) nudge -= leftEdge + halfView;
          if (rightEdge + nudge < halfView) nudge += halfView - (rightEdge + nudge);
          const coveredLeft = leftEdge + nudge <= -halfView;
          const coveredRight = rightEdge + nudge >= halfView;
          if (!coveredLeft || !coveredRight) {
            const grow = (halfView * 2 + 0.6) / planeW;
            planeW *= grow;
            planeH *= grow;
            mesh.scale.set(planeW, planeH, 1);
          }
          mesh.position.addScaledVector(plateRight, nudge);
        }
        mesh.quaternion.copy(camera.quaternion);
        const skirt = mesh.userData.skirtMesh;
        if (skirt) {
          const hostH = mesh.scale.y;
          const hostW = mesh.scale.x;
          const hostBottom = mesh.position.clone().addScaledVector(plateUp, -hostH * 0.5);
          const viewBottom = camera.position.clone()
            .addScaledVector(plateLook, dist)
            .addScaledVector(plateUp, -viewH * 0.54);
          const gap = hostBottom.clone().sub(viewBottom).dot(plateUp);
          if (gap > 0.02) {
            const overlap = mesh.userData.skirtOverlap || Math.min(0.16, hostH * 0.025);
            const length = gap + overlap;
            skirt.visible = true;
            skirt.scale.set(hostW * 1.04, length, 1);
            skirt.position.copy(hostBottom).addScaledVector(plateUp, -(length * 0.5 - overlap));
            skirt.quaternion.copy(camera.quaternion);
          } else skirt.visible = false;
        }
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
