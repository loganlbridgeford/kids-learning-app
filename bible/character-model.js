import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const loader = new GLTFLoader();
const cache = new Map();
const after = { hit: "idle", turn_left: "idle", turn_right: "idle", kneel_pray: "pray_loop", stand_up: "idle" };

function loadUrl(url) {
  let pending = cache.get(url);
  if (!pending) {
    pending = loader.loadAsync(url).catch((err) => {
      console.error("Character load failed", url, err);
      return null;
    });
    cache.set(url, pending);
  }
  return pending;
}

function paint(root) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    obj.frustumCulled = false;
    obj.material = obj.material.clone();
    obj.material.roughness = 0.78;
    obj.material.metalness = 0.02;
    obj.material.emissive.setScalar(0.12);
    obj.material.emissiveMap = obj.material.map;
  });
}

export async function loadCharacter(url) {
  const gltf = await loadUrl(url);
  if (!gltf) return null;
  const group = new THREE.Group();
  const model = clone(gltf.scene);
  paint(model);
  group.add(model);
  const mixer = new THREE.AnimationMixer(model);
  const actions = new Map(gltf.animations.map((clip) => [clip.name, mixer.clipAction(clip)]));
  let wanted = "";
  let current = "";
  function fadeTo(name) {
    if (name === current) return;
    const next = actions.get(name);
    const once = name in after;
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.reset().fadeIn(current ? 0.2 : 0).play();
    if (current) actions.get(current).fadeOut(0.2);
    current = name;
  }
  mixer.addEventListener("finished", (event) => {
    if (event.action === actions.get(current) && current in after) fadeTo(after[current]);
  });
  return {
    group,
    play(name) {
      if (name === wanted || !actions.has(name)) return;
      wanted = name;
      fadeTo(name);
    },
    update(dt) {
      mixer.update(dt);
    },
    setPose(x, z, yaw) {
      group.position.set(x, 0, z);
      group.rotation.y = yaw;
    }
  };
}
