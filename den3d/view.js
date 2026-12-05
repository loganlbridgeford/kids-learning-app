import {
  ACESFilmicToneMapping, GLTFLoader, MathUtils, MeshoptDecoder, PCFShadowMap, PerspectiveCamera, WebGLRenderer,
} from "./vendor/three.min.js";
import { hudBottom } from "../den/hud.js";
import { createDaniel, createKnight, createLion, createShadePool } from "./characters.js";
import { createEffects } from "./effects.js";
import { ROOM_DEPTH, createRoom } from "./room.js";

const MODELS = "assets/den3d/";
const PITCH = (52 * Math.PI) / 180;
const FOV = 36;
const HALF_VIEW = 3.3;
const FOLLOW_RATE = 3.2;
const LOOK_HEIGHT = 0.5;

const KNIGHT_HEIGHT = 1.35;
const DANIEL_HEIGHT = 1.25;
const SHADE_HEIGHT = 1.3;
const LION_LENGTH = 1.05;

async function loadModels() {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const names = ["knight", "daniel", "shade", "lion", "props"];
  const loaded = await Promise.all(names.map((name) => loader.loadAsync(MODELS + name + ".glb")));
  return Object.fromEntries(names.map((name, i) => [name, loaded[i]]));
}

// The 3D renderer: same world and rules as the 2D game, drawn with a fixed angled camera that glides after the knight.
export async function createDenView(world, canvas, wordLayer) {
  const models = await loadModels();
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const room = createRoom(models.props.scene, world.daniel);
  const { scene } = room;
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 60);
  const effects = createEffects(scene, camera, canvas, wordLayer);

  const knight = createKnight(models.knight, KNIGHT_HEIGHT);
  const daniel = createDaniel(models.daniel, DANIEL_HEIGHT);
  const lions = world.lions.map((lion) => createLion(models.lion, LION_LENGTH * lion.scale));
  const shades = createShadePool(models.shade, SHADE_HEIGHT);
  scene.add(knight.group, daniel.group, ...lions.map((lion) => lion.group));

  const focus = { x: world.knight.x, z: world.knight.y };
  const active = new Map();
  let frame = 0;
  let size = "";
  let distance = 14;
  let hadArrow = false;

  function resize() {
    const box = canvas.getBoundingClientRect();
    const hud = hudBottom(canvas);
    const key = box.width + "x" + box.height + "@" + hud + "/" + window.devicePixelRatio;
    if (box.width < 2 || box.height < 2 || key === size) return;
    size = key;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(box.width, box.height, false);
    camera.aspect = box.width / box.height;
    const fitWidth = HALF_VIEW / (Math.tan(MathUtils.degToRad(FOV / 2)) * camera.aspect);
    distance = MathUtils.clamp(fitWidth, 8, 22);
    camera.setViewOffset(box.width, box.height, 0, -hud * 0.5, box.width, box.height);
  }

  function follow(dt) {
    const { knight: hero } = world;
    const goalX = MathUtils.clamp(hero.x * 0.7, -1.1, 1.1);
    const goalZ = MathUtils.clamp(hero.y, 3.3, ROOM_DEPTH - 3.0);
    const ease = 1 - Math.exp(-FOLLOW_RATE * dt);
    focus.x += (goalX - focus.x) * ease;
    focus.z += (goalZ - focus.z) * ease;
    camera.position.set(focus.x, LOOK_HEIGHT + Math.sin(PITCH) * distance, focus.z + Math.cos(PITCH) * distance);
    camera.lookAt(focus.x, LOOK_HEIGHT, focus.z);
  }

  function stepShades(dt) {
    frame++;
    const show = (foe, aim, fired) => {
      let actor = active.get(foe);
      if (!actor) {
        actor = shades.take(foe.kind);
        actor.group.visible = false;
        scene.add(actor.group);
        active.set(foe, actor);
      }
      actor.seen = frame;
      shades.update(actor, foe, aim, fired, dt);
    };
    for (const spirit of world.spirits) show(spirit, spirit.aim, false);
    const fired = Boolean(world.arrow) && !hadArrow;
    hadArrow = Boolean(world.arrow);
    const { archer, daniel: target } = world;
    if (archer) show(archer, Math.atan2(target.y - archer.y, target.x - archer.x), fired);
    for (const [foe, actor] of active) {
      if (actor.seen === frame) continue;
      active.delete(foe);
      shades.give(actor);
    }
  }

  const actors = {
    step(w, dt) {
      knight.update(w.knight, w.daniel, dt);
      daniel.update(w.daniel, dt);
      lions.forEach((lion, i) => lion.update(w.lions[i], dt));
      stepShades(dt);
    },
  };

  return {
    actors,
    layout: resize,
    frame(screen, dt, now) {
      if (screen === "story") return;
      resize();
      follow(dt);
      room.update(now);
      effects.update(world, now);
      renderer.render(scene, camera);
    },
    renderer,
  };
}
