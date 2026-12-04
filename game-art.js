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
  if (file.startsWith("blob:") || file.startsWith("data:") || file.startsWith("http")) return file;
  return "/assets/game-art/" + level + "/" + file.replace(/^\//, "");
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
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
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
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: true });
  const sprite = new THREE.Sprite(material);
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
  for (const name of order) {
    const spec = backgrounds[name];
    if (!spec || !spec.image) continue;
    const material = new THREE.MeshBasicMaterial({
      map: makeTexture(THREE, spec.image),
      transparent: true,
      depthWrite: true,
      alphaTest: 0.35
    });
    const width = spec.width || 36;
    const height = spec.height || 14;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    mesh.renderOrder = 0;
    mesh.userData.parallax = spec.parallax == null ? (name === "back" ? 0.15 : name === "middle" ? 0.45 : 0.82) : spec.parallax;
    mesh.userData.depth = spec.depth == null ? (name === "back" ? 18 : name === "middle" ? 11 : 6) : spec.depth;
    mesh.userData.lift = spec.y == null ? (name === "back" ? 6 : name === "middle" ? 3.2 : 1.4) : spec.y;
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
        const ahead = new THREE.Vector3();
        camera.getWorldDirection(ahead);
        ahead.y = 0;
        if (ahead.lengthSq() < 0.0001) ahead.set(0, 0, -1);
        ahead.normalize();
        for (const mesh of state.layers) {
          const parallax = mesh.userData.parallax;
          const dx = camera.position.x - state.origin.x;
          const dz = camera.position.z - state.origin.z;
          mesh.position.set(
            camera.position.x + ahead.x * mesh.userData.depth - dx * parallax,
            mesh.userData.lift,
            camera.position.z + ahead.z * mesh.userData.depth - dz * parallax
          );
          mesh.quaternion.copy(camera.quaternion);
        }
      }
      const attack = !!(opts.sword && Math.abs(opts.sword.rotation.z - state.swordRest) > 0.18);
      const hit = !!(opts.knightHp && opts.knightHp.hurt > 0);
      for (const rig of rigs) {
        const distance = sampleMotion(THREE, rig.group, watch(rig.group), dt);
        const isKnight = rig.id === "knight";
        rig.player.tick({
          dt,
          distance,
          attack: isKnight && attack,
          hit: isKnight && hit
        });
        const pose = rig.player.pose();
        showFrame(rig.texture, rig.cols, rig.rows, pose.frame, pose.row);
        const breath = pose.name === "idle" ? 1 + Math.sin(performance.now() / 420) * 0.02 : 1;
        const flip = rig.group.rotation && Math.sin(rig.group.rotation.y) < -0.15 ? -1 : 1;
        rig.sprite.scale.set(rig.localW * flip, rig.localH * breath, 1);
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
