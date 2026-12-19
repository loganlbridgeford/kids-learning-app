import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const loader = new GLTFLoader();
const cache = new Map();
const failed = new Set();
const onceClips = new Set(["hit", "turn_left", "turn_right"]);
const helperName = /helper|collider|hitbox|proxy|^ik[_-]/i;

function loadUrl(url) {
  let pending = cache.get(url);
  if (!pending) {
    pending = loader.loadAsync(url).catch((err) => {
      if (!failed.has(url)) {
        failed.add(url);
        console.error("S1 load failed", url, err);
      }
      return null;
    });
    cache.set(url, pending);
  }
  return pending;
}

function paint(root) {
  root.traverse((obj) => {
    if (helperName.test(obj.name || "")) obj.visible = false;
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    obj.frustumCulled = false;
    const list = Array.isArray(obj.material) ? obj.material : [obj.material];
    const painted = list.map((mat) => {
      if (!mat) return mat;
      const next = mat.clone();
      if (next.map) next.map.colorSpace = THREE.SRGBColorSpace;
      if (next.emissiveMap) next.emissiveMap.colorSpace = THREE.SRGBColorSpace;
      if (next.map && next.emissive) {
        next.emissive.setRGB(1, 1, 1);
        next.emissiveMap = next.map;
        next.emissiveIntensity = 0.14;
      }
      return next;
    });
    obj.material = Array.isArray(obj.material) ? painted : painted[0];
  });
}

function ground(group, model) {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  if (Number.isFinite(box.min.y)) model.position.y -= box.min.y;
}

export async function loadS1(record) {
  const gltf = await loadUrl(record.url);
  if (!gltf) return null;
  const group = new THREE.Group();
  const model = clone(gltf.scene);
  paint(model);
  group.add(model);
  const mixer = new THREE.AnimationMixer(model);
  const actions = new Map();
  for (const clip of gltf.animations) actions.set(clip.name, mixer.clipAction(clip));
  let current = "";
  mixer.addEventListener("finished", (event) => {
    if (actions.get(current) === event.action && onceClips.has(current)) play("idle");
  });
  function play(name) {
    if (!name || !actions.has(name)) return;
    if (name === current && !onceClips.has(name)) return;
    const next = actions.get(name);
    const loop = !onceClips.has(name);
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    const prev = actions.get(current);
    if (prev && prev !== next) next.reset().fadeIn(0.12).play();
    else next.reset().setEffectiveWeight(1).play();
    if (prev && prev !== next) prev.fadeOut(0.12);
    current = name;
  }
  play(record.defaultClip || "idle");
  mixer.update(0);
  ground(group, model);
  return {
    group,
    play,
    update(dt) {
      mixer.update(dt);
    },
    setPose(x, z, yaw) {
      group.position.set(x, 0, z);
      group.rotation.y = yaw;
    }
  };
}
