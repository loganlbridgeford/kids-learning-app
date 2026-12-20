import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";
import { enemyKit } from "./bible/enemy-model.js";

const loader = new GLTFLoader();
const cache = new Map();
let enemies = null;

export function mountEnemy(THREE, key, options) {
  enemies ??= enemyKit(THREE, loadGltf, SkeletonUtils.clone);
  return enemies(key, options);
}

export function mountArrow(THREE, fallback) {
  const arrow = mountEnemy(THREE, "shadow_archer_arrow", { scale: 3 });
  arrow.model.scale.set(4, 4, 1);
  arrow.model.rotation.x = -Math.PI / 2;
  arrow.model.position.y = -arrow.height / 2;
  const holder = new THREE.Group();
  holder.add(arrow.model, fallback);
  arrow.loaded.then(() => { fallback.visible = !arrow.ready; });
  return holder;
}

export function loadGltf(url) {
  let pending = cache.get(url);
  if (!pending) {
    pending = loader.loadAsync(url);
    cache.set(url, pending);
  }
  return pending;
}

export function createActor(THREE, gltf, options = {}) {
  const model = SkeletonUtils.clone(gltf.scene);
  const scale = options.scale ?? 1;
  model.scale.setScalar(scale);
  model.rotation.y = options.yaw ?? 0;
  model.position.y = options.y ?? 0;
  model.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.frustumCulled = false;
    }
  });
  const mixer = new THREE.AnimationMixer(model);
  const actions = new Map();
  for (const clip of gltf.animations) {
    const action = mixer.clipAction(clip);
    action.clampWhenFinished = false;
    actions.set(clip.name, action);
  }
  let current = "";
  mixer.addEventListener("finished", (event) => {
    if (actions.get(current) === event.action) current = "";
  });
  return {
    model,
    mixer,
    actions,
    play(name, fade = 0.16) {
      if (!name || name === current || !actions.has(name)) return false;
      const next = actions.get(name);
      const prev = actions.get(current);
      const once = /Attack|Hit_|Death|gesture|eat|Spellcast/.test(name);
      next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
      next.clampWhenFinished = once;
      if (prev && fade > 0) {
        next.reset().fadeIn(fade).play();
        prev.fadeOut(fade);
      } else {
        if (prev) prev.stop();
        next.reset().setEffectiveWeight(1).play();
      }
      current = name;
      return true;
    },
    tick(dt) {
      mixer.update(dt);
    }
  };
}

const PERSON = {
  idle: "Idle",
  walk: "Walking_A",
  run: "Running_A",
  attack: "1H_Melee_Attack_Slice_Horizontal",
  block: "Block",
  hit: "Hit_A",
  down: "Death_A"
};

const PET = {
  idle: "idle",
  walk: "walk",
  run: "run",
  attack: "gesture-negative",
  block: "idle",
  hit: "gesture-positive",
  down: "eat"
};

const HORSE = {
  idle: "walk",
  walk: "walk",
  run: "run",
  attack: "run",
  block: "down",
  hit: "down",
  down: "down"
};

export function clipMapFor(key) {
  if (key === "horse") return HORSE;
  if (key === "knight" || key === "mage" || key === "rogue" || key === "hood" || key === "barbarian" || key === "skeleton" || key === "skeleton-mage") {
    return PERSON;
  }
  return PET;
}

export const PACK = {
  knight: "/assets/vendor/kaykit/Knight.glb",
  mage: "/assets/vendor/kaykit/Mage.glb",
  rogue: "/assets/vendor/kaykit/Rogue.glb",
  hood: "/assets/vendor/kaykit/Rogue_Hooded.glb",
  barbarian: "/assets/vendor/kaykit/Barbarian.glb",
  skeleton: "/assets/vendor/kaykit/Skeleton_Warrior.glb",
  "skeleton-mage": "/assets/vendor/kaykit/Skeleton_Mage.glb",
  lion: "/assets/vendor/kenney/lion/animal-lion.glb",
  elephant: "/assets/vendor/kenney/elephant/animal-elephant.glb",
  giraffe: "/assets/vendor/kenney/giraffe/animal-giraffe.glb",
  cow: "/assets/vendor/kenney/cow/animal-cow.glb",
  pig: "/assets/vendor/kenney/pig/animal-pig.glb",
  parrot: "/assets/vendor/kenney/parrot/animal-parrot.glb",
  horse: "/assets/vendor/kenney/horse/animal-horse.glb",
  cat: "/assets/vendor/kenney/cat/animal-cat.glb",
  deck: "/assets/vendor/dungeon/floor_wood_large.gltf.glb",
  wall: "/assets/vendor/dungeon/wall.gltf.glb",
  column: "/assets/vendor/dungeon/column.gltf.glb",
  barrel: "/assets/vendor/dungeon/barrel_large.gltf.glb",
  torch: "/assets/vendor/dungeon/torch_lit.gltf.glb",
  rubble: "/assets/vendor/dungeon/rubble_large.gltf.glb",
  pillar: "/assets/vendor/dungeon/pillar.gltf.glb",
  chest: "/assets/vendor/dungeon/chest.glb",
  "home-red": "/assets/vendor/town/home-red/building_home_A_red.gltf",
  "home-blue": "/assets/vendor/town/home-blue/building_home_A_blue.gltf",
  "home-green": "/assets/vendor/town/home-green/building_home_B_green.gltf",
  tower: "/assets/vendor/town/tower/building_tower_A_yellow.gltf",
  castle: "/assets/vendor/town/castle/building_castle_red.gltf",
  rockA: "/assets/vendor/town/rocks/rock_single_A.gltf",
  rockC: "/assets/vendor/town/rocks/rock_single_C.gltf",
  rockE: "/assets/vendor/town/rocks/rock_single_E.gltf",
  treeA: "/assets/vendor/town/trees/tree_single_A.gltf",
  treeB: "/assets/vendor/town/trees/tree_single_B.gltf",
  water: "/assets/vendor/town/water/hex_water.gltf"
};

export function packUrl(key, base) {
  const rel = PACK[key];
  if (!rel) throw new Error("unknown pack key " + key);
  return base + rel;
}
