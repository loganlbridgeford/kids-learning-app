import {
  AnimationMixer, Color, GLTFLoader, LoopOnce, LoopRepeat, SRGBColorSpace, cloneSkeleton,
} from "./vendor/three.min.js";

const loader = new GLTFLoader();
const cache = new Map();
const scratchColor = new Color();

// Load a glTF/GLB character asset once and reuse the parsed scene, clips and embedded textures across instances.
export function loadModel(url) {
  let pending = cache.get(url);
  if (!pending) {
    pending = loader.loadAsync(url).then((gltf) => ({
      scene: gltf.scene,
      animations: gltf.animations || [],
    }));
    cache.set(url, pending);
  }
  return pending;
}

// Create an independent rigged instance that shares geometries and GPU textures with the cached GLB.
// Pass cloneMaterials: true for actors that flash emissive individually (e.g. hit recoil).
export function instantiateModel(asset, { scale = 1, cloneMaterials = false, materialOpts = null } = {}) {
  const root = cloneSkeleton(asset.scene);
  root.scale.setScalar(scale);

  const meshes = [];
  const baseEmissives = [];
  const matCache = cloneMaterials ? new Map() : null;

  root.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    if (node.isSkinnedMesh) node.frustumCulled = false;

    const list = Array.isArray(node.material) ? node.material : [node.material];
    const mapped = list.map((mat) => {
      if (!mat) return mat;
      let target = mat;
      if (cloneMaterials) {
        target = matCache.get(mat);
        if (!target) {
          target = mat.clone();
          matCache.set(mat, target);
        }
      }
      if (target.map) target.map.colorSpace = SRGBColorSpace;
      if (materialOpts) applyMaterialOpts(target, materialOpts);
      return target;
    });
    node.material = Array.isArray(node.material) ? mapped : mapped[0];

    for (const mat of mapped) {
      if (!mat || !mat.emissive) continue;
      if (!meshes.includes(mat)) {
        meshes.push(mat);
        baseEmissives.push(mat.emissive.clone());
      }
    }
  });

  return { root, materials: meshes, baseEmissives };
}

function applyMaterialOpts(mat, opts) {
  if (opts.roughness !== undefined && "roughness" in mat) mat.roughness = opts.roughness;
  if (opts.metalness !== undefined && "metalness" in mat) mat.metalness = opts.metalness;
  if (opts.emissiveLift && mat.map && mat.emissive) {
    mat.emissive.setScalar(opts.emissiveLift);
    mat.emissiveMap = mat.map;
    mat.emissiveIntensity = 1;
  }
}

// Zero-allocation emissive flash over pre-collected instance materials.
export function pulseMaterials(materials, baseEmissives, amount, r, g, b) {
  for (let i = 0; i < materials.length; i++) {
    const base = baseEmissives[i];
    scratchColor.setRGB(base.r + r * amount, base.g + g * amount, base.b + b * amount);
    materials[i].emissive.copy(scratchColor);
  }
}

// Lightweight AnimationMixer wrapper with smooth crossfading, speed-matched locomotion, and zero per-frame allocations.
export function createClipPlayer(root, animations) {
  const mixer = new AnimationMixer(root);
  const actions = new Map();
  for (const clip of animations) {
    actions.set(clip.name, mixer.clipAction(clip));
  }

  let currentName = null;
  let currentAction = null;

  function get(name) {
    return actions.get(name) || null;
  }

  function play(name, { fade = 0.18, loop = true, timeScale = 1, restart = false, startAt = null } = {}) {
    const next = actions.get(name);
    if (!next) return null;

    next.setLoop(loop ? LoopRepeat : LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.timeScale = timeScale;

    if (next === currentAction) {
      next.paused = false;
      if (restart) next.reset();
      if (startAt !== null) next.time = startAt;
      if (!next.isRunning()) next.play();
      return next;
    }

    next.reset();
    if (startAt !== null) next.time = startAt;
    next.setEffectiveWeight(1);
    next.paused = false;
    next.play();

    if (currentAction && fade > 0) {
      currentAction.crossFadeTo(next, fade, false);
    } else if (currentAction) {
      currentAction.stop();
    }

    currentName = name;
    currentAction = next;
    return next;
  }

  function setTimeScale(rate) {
    if (currentAction) currentAction.timeScale = rate;
  }

  function scrub(name, time, fade = 0.16) {
    const action = play(name, { fade, loop: false, timeScale: 0 });
    if (action) {
      action.time = time;
      action.paused = true;
    }
    return action;
  }

  function isDone() {
    if (!currentAction) return true;
    if (currentAction.loop === LoopRepeat) return false;
    const clip = currentAction.getClip();
    return currentAction.time >= clip.duration - 1e-4 || !currentAction.isRunning();
  }

  return {
    mixer,
    get,
    play,
    scrub,
    setTimeScale,
    isDone,
    current: () => currentName,
    update(dt) {
      mixer.update(dt);
    },
  };
}
