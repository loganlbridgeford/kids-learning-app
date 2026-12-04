import { fitFamily, fitKnight, fitLion, fitUniform } from "./cast-scale.js";
import { createClipPlayer } from "./sprite-clip.js";

const cache = new Map();

export function levelArtUrl(level) {
  return "/assets/game-art/" + level + "/manifest.json";
}

export function loadLevelManifest(level) {
  if (cache.has(level)) return cache.get(level);
  const pending = fetch(levelArtUrl(level)).then((res) => {
    if (!res.ok) return null;
    return res.json();
  }).catch(() => null);
  cache.set(level, pending);
  return pending;
}

function sheetUrl(level, file) {
  if (!file) return "";
  if (file.startsWith("blob:") || file.startsWith("data:") || file.startsWith("http") || file.startsWith("/")) return file;
  const parts = ("/assets/game-art/" + level + "/" + file).split("/");
  const out = [];
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return "/" + out.join("/");
}

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth ? img : null);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function defaultClips(actor) {
  const clips = actor.clips;
  if (!clips || !clips.idle || !clips.walk || !clips.attack || !clips.hit) return null;
  return clips;
}

function imageSize(image) {
  return {
    w: image.naturalWidth || image.width,
    h: image.naturalHeight || image.height
  };
}

function hideMeshes(group) {
  group.traverse((obj) => {
    if (obj.isMesh) obj.visible = false;
  });
}

function groupsOf(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function applyCastFit(opts) {
  if (opts.knight) fitKnight(opts.knight);
  for (const family of groupsOf(opts.families)) fitFamily(family);
  for (const lion of groupsOf(opts.lions)) {
    const group = lion.group || lion;
    fitLion(group, lion.length);
  }
  for (const person of opts.people || []) {
    fitUniform(person.group, person.builtHead, person.head);
  }
}

function makeTexture(THREE, image) {
  const texture = new THREE.Texture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

function showFrame(texture, cols, rows, col, row) {
  texture.repeat.set(1 / cols, 1 / rows);
  texture.offset.set(col / cols, 1 - (row + 1) / rows);
}

function mountSprite(THREE, group, image, actor) {
  const clips = defaultClips(actor);
  if (!clips) return null;
  const cols = actor.cols || Math.max(...Object.values(clips).map((clip) => clip.frames));
  const rows = actor.rows || 4;
  const texture = makeTexture(THREE, image);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: true });
  const sprite = new THREE.Sprite(material);
  sprite.renderOrder = 2;
  sprite.center.set(0.5, 0);
  const worldH = actor.worldHeight || actor.height || 1.46;
  const parentScale = group.scale.y || 1;
  const localH = worldH / parentScale;
  const size = imageSize(image);
  const frameW = size.w / cols;
  const frameH = size.h / rows;
  const localW = localH * (frameW / frameH);
  sprite.scale.set(localW, localH, 1);
  sprite.position.y = 0.02;
  hideMeshes(group);
  group.add(sprite);
  const player = createClipPlayer(clips);
  return {
    sprite,
    texture,
    cols,
    rows,
    localH,
    localW,
    player,
    flip: false
  };
}

function mountLayers(THREE, scene, level, backgrounds) {
  const order = ["back", "middle", "front"];
  const layers = [];
  const backSpec = backgrounds.back;
  const frameW = backSpec && backSpec.width ? backSpec.width : 24;
  const frameH = backSpec && backSpec.height ? backSpec.height : frameW / 2.111;
  const frameDepth = backSpec && backSpec.depth ? backSpec.depth : 36;
  for (const name of order) {
    const spec = backgrounds[name];
    if (!spec || !spec.image) continue;
    const material = new THREE.MeshBasicMaterial({
      map: makeTexture(THREE, spec.image),
      transparent: true,
      depthWrite: false,
      depthTest: true,
      fog: false,
      alphaTest: name === "back" ? 0 : 0.04
    });
    const depth = spec.depth == null ? frameDepth : spec.depth;
    const fit = depth / frameDepth;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(frameW * fit, frameH * fit), material);
    mesh.renderOrder = name === "back" ? -3 : name === "middle" ? -2 : -1;
    mesh.userData.name = name;
    mesh.userData.parallax = spec.parallax == null ? (name === "back" ? 0.12 : name === "middle" ? 0.4 : 0.72) : spec.parallax;
    mesh.userData.depth = depth;
    mesh.userData.lift = spec.y || 0;
    scene.add(mesh);
    layers.push(mesh);
  }
  return layers;
}

function sampleMotion(THREE, group, memory, dt) {
  const pos = group.position;
  const prev = memory.pos;
  let distance = 0;
  if (prev) distance = Math.hypot(pos.x - prev.x, pos.z - prev.z);
  memory.pos = { x: pos.x, z: pos.z };
  if (!Number.isFinite(distance) || dt <= 0) distance = 0;
  return distance;
}

export function bindLevelArt(THREE, opts) {
  applyCastFit(opts);
  const rigs = [];
  const state = {
    layers: [],
    origin: null,
    swordRest: opts.sword ? opts.sword.rotation.z : 0,
    ready: false
  };
  const motion = new WeakMap();

  function watch(group) {
    if (!motion.has(group)) motion.set(group, {});
    return motion.get(group);
  }

  const pending = opts.manifest
    ? Promise.resolve(opts.manifest)
    : loadLevelManifest(opts.level);

  pending.then(async (manifest) => {
    if (!manifest) return;
    const sprites = opts.sprites || { knight: opts.knight };
    if (manifest.actors) {
      for (const [id, actor] of Object.entries(manifest.actors)) {
        const image = actor.image || await loadImage(sheetUrl(opts.level, actor.file));
        if (!image) continue;
        for (const group of groupsOf(sprites[id])) {
          const rig = mountSprite(THREE, group, image, actor);
          if (!rig) continue;
          rig.id = id;
          rig.group = group;
          rig.facing = actor.facing === "left" ? "left" : "right";
          rigs.push(rig);
        }
      }
    }
    if (manifest.backgrounds && opts.scene) {
      const painted = {};
      for (const [name, spec] of Object.entries(manifest.backgrounds)) {
        const image = spec.image || await loadImage(sheetUrl(opts.level, spec.file));
        if (!image) continue;
        painted[name] = Object.assign({}, spec, { image });
      }
      state.layers = mountLayers(THREE, opts.scene, opts.level, painted);
      if (state.layers.length) {
        for (const group of groupsOf(opts.scenery)) hideMeshes(group);
      }
    }
    state.ready = rigs.length > 0 || state.layers.length > 0;
  });

  return {
    get ready() {
      return state.ready;
    },
    tick(dt) {
      const camera = opts.camera;
      if (camera && state.layers.length) {
        if (!state.origin) state.origin = camera.position.clone();
        const look = new THREE.Vector3();
        camera.getWorldDirection(look);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
        const dx = camera.position.x - state.origin.x;
        const dz = camera.position.z - state.origin.z;
        const slide = dx * right.x + dz * right.z;
        for (const mesh of state.layers) {
          mesh.position.copy(camera.position).addScaledVector(look, mesh.userData.depth);
          mesh.position.addScaledVector(right, -slide * mesh.userData.parallax);
          mesh.position.addScaledVector(up, mesh.userData.lift);
          mesh.quaternion.copy(camera.quaternion);
        }
      }
      const attack = !!(opts.sword && Math.abs(opts.sword.rotation.z - state.swordRest) > 0.18);
      const hit = !!(opts.knightHp && opts.knightHp.hurt > 0);
      const camRight = camera ? new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion) : null;
      if (camRight) {
        camRight.y = 0;
        if (camRight.lengthSq() > 1e-6) camRight.normalize();
      }
      for (const rig of rigs) {
        const driven = opts.drive ? opts.drive(rig.id, dt) : null;
        const distance = driven && driven.distance != null
          ? driven.distance
          : sampleMotion(THREE, rig.group, watch(rig.group), dt);
        const isKnight = rig.id === "knight";
        rig.player.tick({
          dt,
          distance,
          attack: driven ? !!driven.attack : isKnight && attack,
          hit: driven ? !!driven.hit : isKnight && hit
        });
        const pose = rig.player.pose();
        showFrame(rig.texture, rig.cols, rig.rows, pose.frame, pose.row);
        const breath = pose.name === "idle" ? 1 + Math.sin(performance.now() / 420) * 0.015 : 1;
        let flip = 1;
        if (camRight && camRight.lengthSq() > 0.5) {
          const yaw = rig.group.rotation.y || 0;
          const facing = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
          const dot = facing.dot(camRight);
          const facesRight = rig.facing !== "left";
          if (facesRight ? dot < -0.12 : dot > 0.12) flip = -1;
        }
        rig.sprite.scale.set(rig.localW * flip, rig.localH * breath, 1);
        rig.pose = pose;
      }
    }
  };
}

export function createCanvasArt(level) {
  const players = new Map();
  const images = new Map();
  let manifest = null;
  let ready = false;
  const bg = {};

  loadLevelManifest(level).then(async (data) => {
    if (!data) return;
    manifest = data;
    if (data.actors) {
      for (const [id, actor] of Object.entries(data.actors)) {
        if (!defaultClips(actor)) continue;
        const image = await loadImage(sheetUrl(level, actor.file));
        if (!image) continue;
        images.set(id, { image, actor, cols: actor.cols, rows: actor.rows || 4 });
      }
    }
    if (data.backgrounds) {
      for (const name of ["back", "middle", "front"]) {
        const spec = data.backgrounds[name];
        if (!spec) continue;
        const image = await loadImage(sheetUrl(level, spec.file));
        if (!image) continue;
        bg[name] = { image, parallax: spec.parallax == null ? 0.4 : spec.parallax };
      }
    }
    ready = images.size > 0 || Object.keys(bg).length > 0;
  });

  function playerFor(id, key) {
    const spec = images.get(id);
    if (!spec) return null;
    const mapKey = id + ":" + (key || "0");
    if (!players.has(mapKey)) players.set(mapKey, { player: createClipPlayer(spec.actor.clips), x: null, flip: false });
    return players.get(mapKey);
  }

  return {
    get ready() {
      return ready;
    },
    get manifest() {
      return manifest;
    },
    tick(dt, samples) {
      if (!ready || !samples) return;
      for (const [id, sample] of Object.entries(samples)) {
        const list = Array.isArray(sample) ? sample : [sample];
        list.forEach((one, index) => {
          const slot = playerFor(id, one.key || String(index));
          if (!slot) return;
          const distance = one.x == null || slot.x == null ? (one.moving ? dt * 1.8 : 0) : Math.abs(one.x - slot.x);
          slot.x = one.x;
          slot.flip = !!one.flip;
          slot.player.tick({ dt, distance, attack: !!one.attack, hit: !!one.hit });
        });
      }
    },
    paintBackground(ctx, w, h, scroll) {
      if (!ready || !bg.back) return false;
      const names = ["back", "middle", "front"];
      for (const name of names) {
        const layer = bg[name];
        if (!layer) continue;
        const img = layer.image;
        const size = imageSize(img);
        const drawH = h;
        const drawW = size.w * (drawH / size.h);
        const shift = -(scroll || 0) * layer.parallax;
        const start = ((shift % drawW) + drawW) % drawW - drawW;
        for (let x = start; x < w; x += drawW) {
          ctx.drawImage(img, x, 0, drawW, drawH);
        }
      }
      return true;
    },
    paintReplace(ctx, w, h, scroll) {
      if (!manifest || !manifest.replace) return false;
      return this.paintBackground(ctx, w, h, scroll);
    },
    paintActor(ctx, id, x, y, pixelHeight, key) {
      const spec = images.get(id);
      const slot = playerFor(id, key || "0");
      if (!spec || !slot) return false;
      const pose = slot.player.pose();
      const img = spec.image;
      const cols = spec.cols || spec.actor.cols;
      const rows = spec.rows;
      const size = imageSize(img);
      const fw = size.w / cols;
      const fh = size.h / rows;
      const dh = pixelHeight || spec.actor.pixelHeight || 118;
      const dw = fw * (dh / fh);
      const breath = pose.name === "idle" ? 1 + Math.sin(performance.now() / 420) * 0.02 : 1;
      ctx.save();
      ctx.translate(x, y);
      if (slot.flip) ctx.scale(-1, 1);
      ctx.scale(1, breath);
      ctx.drawImage(img, pose.frame * fw, pose.row * fh, fw, fh, -dw / 2, -dh, dw, dh);
      ctx.restore();
      return true;
    }
  };
}
