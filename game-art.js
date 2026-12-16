import { fitFamily, fitKnight, fitLion, fitUniform } from "./cast-scale.js";
import { createClipPlayer } from "./sprite-clip.js";

const cache = new Map();

export function levelArtUrl(level) {
  return "/assets/game-art/" + level + "/manifest.json";
}

function dockTone(hex, factor) {
  const n = parseInt(String(hex).replace("#", ""), 16);
  const scale = (channel) => Math.max(0, Math.min(255, Math.round(channel * factor)));
  const red = scale((n >> 16) & 255);
  const green = scale((n >> 8) & 255);
  const blue = scale(n & 255);
  return "#" + [red, green, blue].map((channel) => channel.toString(16).padStart(2, "0")).join("");
}

export function mountControlDock(top) {
  const bottom = dockTone(top, 0.78);
  let dock = document.getElementById("dock");
  if (!dock) {
    dock = document.createElement("div");
    dock.id = "dock";
    dock.setAttribute("aria-hidden", "true");
    document.body.appendChild(dock);
  }
  dock.style.position = "fixed";
  dock.style.left = "0";
  dock.style.right = "0";
  dock.style.bottom = "0";
  dock.style.zIndex = "4";
  dock.style.pointerEvents = "none";
  dock.style.background = "linear-gradient(to bottom, " + top + ", " + bottom + ")";
  dock.style.borderTop = "0";
  const place = () => {
    const controls = document.getElementById("controls");
    const hint = document.getElementById("hint");
    const controlsBox = controls ? controls.getBoundingClientRect() : null;
    const anchor = controlsBox && controlsBox.height > 1 ? controls : hint;
    const box = anchor ? anchor.getBoundingClientRect() : null;
    const hidden = !box || box.height < 1 || box.top < 8;
    const lift = anchor === controls ? 0 : 10;
    dock.style.top = hidden ? "100%" : Math.round(box.top) - lift + "px";
  };
  place();
  if (!dock.dataset.bound) {
    dock.dataset.bound = "1";
    window.addEventListener("resize", place);
    const tick = () => {
      place();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  return dock;
}

export function closeStand(camera, bandHeight, canvasHeight) {
  const targetPx = Math.max(108, bandHeight * 0.24);
  const half = ((camera.fov || 68) * Math.PI / 180) / 2;
  const dist = 1.46 * canvasHeight / (targetPx * 2 * Math.tan(half));
  return {
    back: Math.max(2.8, dist * 0.79),
    height: Math.max(1.8, dist * 0.51),
    targetPx
  };
}

export function standPixels(THREE, camera, group, worldH) {
  const foot = group.localToWorld(new THREE.Vector3(0, 0, 0));
  const head = foot.clone();
  head.y += worldH;
  const toY = (point) => {
    const p = point.clone().project(camera);
    return (-p.y * 0.5 + 0.5) * window.innerHeight;
  };
  const headY = toY(head);
  const footY = toY(foot);
  return { headY: Math.round(headY), footY: Math.round(footY), px: Math.round(Math.abs(footY - headY)) };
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

function featherEdge(image) {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const g = canvas.getContext("2d");
  g.drawImage(image, 0, 0);
  const frame = g.getImageData(0, 0, canvas.width, canvas.height);
  const d = frame.data;
  const w = canvas.width;
  const h = canvas.height;
  const top = new Int16Array(w);
  top.fill(h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 16 && y < top[x]) top[x] = y;
    }
  }
  const fade = Math.max(48, Math.round(h * 0.18));
  for (let x = 0; x < w; x++) {
    const edge = top[x];
    if (edge >= h) continue;
    for (let y = edge; y < Math.min(h, edge + fade); y++) {
      const i = (y * w + x) * 4 + 3;
      d[i] = Math.round(d[i] * ((y - edge) / fade));
    }
  }
  g.putImageData(frame, 0, 0);
  return canvas;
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

function continueGround(image) {
  const size = imageSize(image);
  const band = Math.max(48, Math.round(size.h * 0.16));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(8, size.w);
  canvas.height = band * 4;
  const ctx = canvas.getContext("2d");
  let y = 0;
  let flip = true;
  while (y < canvas.height) {
    const slice = Math.min(band, canvas.height - y);
    ctx.save();
    if (flip) {
      ctx.translate(0, y + slice);
      ctx.scale(1, -1);
      ctx.drawImage(image, 0, size.h - band, size.w, slice, 0, 0, size.w, slice);
    } else {
      ctx.drawImage(image, 0, size.h - band, size.w, slice, 0, y, size.w, slice);
    }
    ctx.restore();
    y += slice;
    flip = !flip;
  }
  return canvas;
}

function showFrame(THREE, texture, cols, rows, col, row) {
  const sheet = texture.userData.sheet || texture.image;
  if (!sheet || !sheet.width || cols < 1 || rows < 1) return;
  if (!texture.userData.sheet) texture.userData.sheet = sheet;
  const frameW = sheet.width / cols;
  const frameH = sheet.height / rows;
  const safeCol = Math.max(0, Math.min(cols - 1, col | 0));
  const safeRow = Math.max(0, Math.min(rows - 1, row | 0));
  const key = safeCol + ":" + safeRow;
  if (texture.userData.frameKey === key) return;
  let canvas = texture.userData.frameCanvas;
  const width = Math.max(1, Math.round(frameW));
  const height = Math.max(1, Math.round(frameH));
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    texture.userData.frameCanvas = canvas;
  }
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    sheet,
    Math.round(safeCol * frameW),
    Math.round(safeRow * frameH),
    Math.round(frameW),
    Math.round(frameH),
    0,
    0,
    canvas.width,
    canvas.height
  );
  texture.image = canvas;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1, 1);
  texture.offset.set(0, 0);
  texture.needsUpdate = true;
  texture.userData.frameKey = key;
}

export function placeProp(THREE, group, url, spec) {
  return loadImage(url).then((image) => {
    if (!image) return null;
    const texture = makeTexture(THREE, image);
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      alphaTest: 0.04
    });
    const sprite = new THREE.Sprite(material);
    const sizeW = spec.size[0];
    const sizeH = spec.size[1];
    sprite.center.set(spec.anchor[0] / sizeW, 1 - spec.anchor[1] / sizeH);
    const parent = Math.abs(group.scale.y) || 1;
    sprite.scale.set(spec.worldWidth / parent, spec.worldHeight / parent, 1);
    sprite.position.set(spec.x || 0, spec.y || 0, spec.z || 0);
    sprite.renderOrder = spec.order == null ? 4 : spec.order;
    sprite.userData.painted = true;
    sprite.userData.fitScreen = (camera, minPx) => {
      const world = new THREE.Vector3();
      sprite.getWorldPosition(world);
      const dist = Math.max(0.8, camera.position.distanceTo(world));
      const px = window.innerHeight / (2 * Math.tan((camera.fov * Math.PI / 180) / 2) * dist);
      const need = minPx / Math.max(px, 1);
      sprite.scale.x = Math.max(spec.worldWidth, need) / (Math.abs(group.scale.y) || 1);
    };
    if (spec.hideMeshes) hideMeshes(group);
    group.add(sprite);
    return sprite;
  });
}

function mountSprite(THREE, group, image, actor) {
  const clips = defaultClips(actor);
  if (!clips) return null;
  const cols = actor.cols || Math.max(...Object.values(clips).map((clip) => clip.frames));
  const rows = actor.rows || 4;
  const texture = makeTexture(THREE, image);
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: true,
    depthTest: true,
    alphaTest: 0.08
  });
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
  sprite.position.y = 0;
  hideMeshes(group);
  group.add(sprite);
  showFrame(THREE, texture, cols, rows, 0, clips.idle.row || 0);
  const player = createClipPlayer(clips);
  return {
    sprite,
    texture,
    cols,
    rows,
    worldH,
    localH,
    localW,
    parentScale,
    frameAspect: frameW / frameH,
    player,
    flip: false,
    faceSign: 1
  };
}

function mountLayers(THREE, scene, level, backgrounds) {
  const order = ["back", "middle", "front"];
  const depthOf = { back: 44, middle: 34, front: 26 };
  const parallaxOf = { back: 0.1, middle: 0.32, front: 0.62 };
  const layers = [];
  for (const name of order) {
    const spec = backgrounds[name];
    if (!spec || !spec.image) continue;
    const material = new THREE.MeshBasicMaterial({
      map: makeTexture(THREE, spec.image),
      transparent: true,
      depthWrite: false,
      depthTest: false,
      fog: false,
      alphaTest: name === "back" ? 0 : 0.04
    });
    const size = imageSize(spec.image);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.renderOrder = name === "back" ? -3 : name === "middle" ? -2 : -1;
    mesh.userData.name = name;
    mesh.userData.aspect = size.w / Math.max(1, size.h);
    mesh.userData.parallax = spec.parallax == null ? parallaxOf[name] : spec.parallax;
    mesh.userData.depth = depthOf[name];
    mesh.userData.focus = spec.focus == null ? 0.38 : spec.focus;
    mesh.userData.bias = spec.bias || 0;
    mesh.userData.hot = spec.hot || null;
    mesh.userData.lift = spec.lift || 0;
    if (spec.groundSkirt && spec.image) {
      const painted = continueGround(spec.image);
      const map = makeTexture(THREE, painted);
      const skirt = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map, depthWrite: false, depthTest: false, fog: false })
      );
      skirt.renderOrder = mesh.renderOrder - 0.4;
      skirt.visible = false;
      skirt.frustumCulled = false;
      skirt.userData.texH = painted.height;
      scene.add(skirt);
      mesh.userData.skirt = skirt;
    }
    scene.add(mesh);
    layers.push(mesh);
  }
  return layers;
}

function sampleMotion(group, memory) {
  const pos = group.position;
  const prev = memory.pos;
  let distance = 0;
  let dx = 0;
  let dz = 0;
  if (prev) {
    dx = pos.x - prev.x;
    dz = pos.z - prev.z;
    distance = Math.hypot(dx, dz);
  }
  memory.pos = { x: pos.x, z: pos.z };
  if (!Number.isFinite(distance)) distance = 0;
  return { distance, dx, dz };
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

  const actors = new Map();
  const queued = [];

  function mountOne(id, group) {
    const actor = actors.get(id);
    if (!actor || !group) return null;
    const rig = mountSprite(THREE, group, actor.image, actor);
    if (!rig) return null;
    rig.id = id;
    rig.group = group;
    rig.facing = actor.facing === "left" ? "left" : "right";
    rigs.push(rig);
    return rig;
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
        actors.set(id, Object.assign({}, actor, { image }));
        for (const group of groupsOf(sprites[id])) mountOne(id, group);
      }
    }
    for (const job of queued.splice(0)) mountOne(job.id, job.group);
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
    adopt(id, group) {
      if (actors.has(id)) mountOne(id, group);
      else queued.push({ id, group });
    },
    drop(group) {
      const index = rigs.findIndex((rig) => rig.group === group);
      if (index >= 0) rigs.splice(index, 1);
    },
    tick(dt) {
      const camera = opts.camera;
      const camRight = camera ? new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion) : null;
      if (camRight) {
        camRight.y = 0;
        if (camRight.lengthSq() > 1e-6) camRight.normalize();
      }
      if (camera && state.layers.length) {
        if (!state.origin) state.origin = camera.position.clone();
        const look = new THREE.Vector3();
        camera.getWorldDirection(look);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
        const travelX = camera.position.x - state.origin.x;
        const travelZ = camera.position.z - state.origin.z;
        const slide = travelX * right.x + travelZ * right.z;
        const vFov = (camera.fov || 68) * Math.PI / 180;
        const play = camera.userData.play;
        for (const mesh of state.layers) {
          const dist = mesh.userData.depth;
          const viewH = 2 * dist * Math.tan(vFov / 2);
          const viewW = viewH * (camera.aspect || 1);
          const ndcTop = play ? play.ndcTop : 1;
          const ndcBottom = play ? play.ndcBottom : -1;
          const bandH = Math.max(0.4, (ndcTop - ndcBottom) * 0.5 * viewH);
          const aspect = mesh.userData.aspect || 2.11;
          let planeH = bandH;
          let planeW = planeH * aspect;
          if (planeW < viewW) {
            planeW = viewW;
            planeH = planeW / aspect;
          }
          mesh.scale.set(planeW, planeH, 1);
          const centerNdc = (ndcTop + ndcBottom) * 0.5;
          const extra = Math.max(0, (planeW - viewW) * 0.5);
          mesh.position.copy(camera.position).addScaledVector(look, dist);
          mesh.position.addScaledVector(up, centerNdc * viewH * 0.5 + (mesh.userData.lift || 0) * viewH);
          mesh.position.addScaledVector(right, -slide * mesh.userData.parallax - extra * mesh.userData.focus + (mesh.userData.bias || 0) * viewW);
          if (mesh.userData.hot) {
            const hx = (mesh.userData.hot.x - 0.5) * planeW;
            const hy = (0.5 - mesh.userData.hot.y) * planeH;
            const fire = mesh.position.clone().addScaledVector(right, hx).addScaledVector(up, hy);
            const dir = fire.clone().sub(camera.position);
            const hit = dir.y !== 0 ? -camera.position.y / dir.y : 0;
            window.__campfire = {
              x: camera.position.x + dir.x * hit,
              z: camera.position.z + dir.z * hit
            };
          }
          mesh.quaternion.copy(camera.quaternion);
          const skirt = mesh.userData.skirt;
          if (skirt) {
            const hostBottom = mesh.position.clone().addScaledVector(up, -planeH * 0.5);
            const bandBottom = camera.position.clone()
              .addScaledVector(look, dist)
              .addScaledVector(up, ndcBottom * viewH * 0.5);
            const past = viewH * (6 / Math.max(1, window.innerHeight));
            const gap = hostBottom.clone().sub(bandBottom).dot(up) + past;
            if (gap > 0.01) {
              const overlap = viewH * (8 / Math.max(1, window.innerHeight));
              const length = gap + overlap;
              const screenPx = length / viewH * window.innerHeight;
              const frac = Math.min(1, screenPx / Math.max(1, skirt.userData.texH));
              skirt.material.map.repeat.y = frac;
              skirt.material.map.offset.y = 1 - frac;
              skirt.visible = true;
              skirt.scale.set(Math.max(planeW, viewW) * 1.5, length, 1);
              skirt.position.copy(hostBottom).addScaledVector(up, -(length * 0.5 - overlap));
              skirt.quaternion.copy(camera.quaternion);
            } else skirt.visible = false;
          }
        }
      }
      const swordAttack = !!(opts.sword && Math.abs(opts.sword.rotation.z - state.swordRest) > 0.18);
      const knightHit = !!(opts.knightHp && opts.knightHp.hurt > 0);
      for (const rig of rigs) {
        const driven = opts.drive ? opts.drive(rig.id, dt) : null;
        const motion = sampleMotion(rig.group, watch(rig.group));
        const distance = driven && driven.distance != null ? driven.distance : motion.distance;
        const isKnight = rig.id === "knight";
        const attacking = driven
          ? !!driven.attack
          : !!(rig.group.userData.attacking || (isKnight && swordAttack));
        const hurting = driven
          ? !!driven.hit
          : !!(rig.group.userData.hurting > 0 || (isKnight && knightHit));
        if (isKnight && opts.sword) {
          const swingId = opts.sword.userData.swingId || 0;
          if (swingId !== rig.swingId) {
            rig.swingId = swingId;
            rig.swingFresh = true;
          }
          if (rig.swingFresh && attacking) {
            rig.player.restart("attack");
            rig.swingFresh = false;
          }
        }
        rig.player.tick({ dt, distance, attack: attacking, hit: hurting });
        const pose = rig.player.pose();
        let screenX = 0;
        if (driven && driven.face != null) screenX = driven.face;
        else if (camRight) screenX = motion.dx * camRight.x + motion.dz * camRight.z;
        if (Math.abs(screenX) > 0.003) rig.faceSign = screenX > 0 ? 1 : -1;
        else if (!rig.faced && camRight) {
          const yaw = rig.group.rotation.y || 0;
          const facing = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
          const dot = facing.dot(camRight);
          if (Math.abs(dot) > 0.2) rig.faceSign = dot > 0 ? 1 : -1;
          rig.faced = true;
        }
        const sheetRight = rig.facing !== "left";
        const flip = (rig.faceSign > 0) === sheetRight ? 1 : -1;
        showFrame(THREE, rig.texture, rig.cols, rig.rows, pose.frame, pose.row);
        const breathes = rig.id === "knight" || rig.id === "noah";
        const breath = pose.name === "idle" && breathes ? 1 + Math.sin(performance.now() / 380) * 0.1 : 1;
        let worldH = rig.worldH * breath;
        let pxPerWorld = 70;
        if (camera) {
          const dist = Math.max(3.5, camera.position.distanceTo(rig.group.position));
          const half = ((camera.fov || 68) * Math.PI / 180) / 2;
          const viewH = 2 * dist * Math.tan(half);
          const viewW = viewH * (camera.aspect || 1);
          const worldW = worldH * rig.frameAspect;
          const limit = Math.min(1, (viewH * 0.72) / worldH, (viewW * 0.9) / Math.max(0.01, worldW));
          worldH *= limit;
          pxPerWorld = window.innerHeight / Math.max(0.01, viewH);
        }
        const localH = worldH / (rig.parentScale || 1);
        const localW = localH * rig.frameAspect;
        rig.sprite.scale.set(localW * flip, localH, 1);
        const px = (n) => n / pxPerWorld;
        let shift = 0;
        if (pose.name === "hit") {
          const fade = 1 - pose.frame / Math.max(1, pose.frames - 1);
          shift = -rig.faceSign * px(8) * fade;
        } else if (pose.name === "attack" && pose.follow) {
          const u = pose.frame / Math.max(1, pose.frames - 1);
          shift = rig.faceSign * px(10) * Math.sin(u * Math.PI);
        }
        rig.sprite.position.set(shift, 0, 0);
        if (new URLSearchParams(location.search).get("proof") === "1") {
          const book = window.__poses || (window.__poses = {});
          book[rig.id] = { frame: pose.frame, row: pose.row, name: pose.name };
          if (rig.id !== "knight" && rig.id !== "noah" && rig.id !== "lot" && rig.id !== "abram") {
            const foes = window.__foes || (window.__foes = {});
            foes[rig.group.uuid] = { id: rig.id, frame: pose.frame, row: pose.row, name: pose.name };
          }
        }
        const tint = rig.sprite.material.color;
        if (pose.name === "hit") tint.setRGB(1, pose.frame % 2 === 0 ? 0.45 : 0.85, pose.frame % 2 === 0 ? 0.45 : 0.85);
        else if (tint.r !== 1 || tint.g !== 1 || tint.b !== 1) tint.setRGB(1, 1, 1);
        rig.pose = pose;
        if (camera && camera.userData.play) {
          const foot = rig.group.localToWorld(new THREE.Vector3(0, 0, 0));
          const ndc = foot.project(camera);
          const play = camera.userData.play;
          rig.sprite.visible = !(ndc.z > 1 || ndc.y < play.ndcBottom + 0.02 || ndc.x < -1.08 || ndc.x > 1.08);
        }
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
        bg[name] = {
          image: name === "front" ? featherEdge(image) : image,
          parallax: spec.parallax == null ? 0.4 : spec.parallax,
          lift: spec.lift || 0,
          drop: name === "front" ? 0.045 : 0
        };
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
        const drop = ((layer.lift || 0) + (layer.drop || 0)) * h;
        for (let x = start; x < w; x += drawW) {
          ctx.drawImage(img, x, drop, drawW, drawH);
          if (drop > 0 && !layer.drop) ctx.drawImage(img, x, drop - drawH, drawW, drawH);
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
