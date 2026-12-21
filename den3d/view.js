import {
  ACESFilmicToneMapping, MathUtils, PCFShadowMap, PerspectiveCamera, WebGLRenderer,
} from "./vendor/three.min.js";
import { hudBottom } from "../den/hud.js";
import { createGlbDaniel, createGlbKnight, createGlbLion } from "./characters-glb.js";
import { createEffects } from "./effects.js";
import { loadModel } from "./model-loader.js";
import { CHAR_SCALE } from "./rig-utils.js";
import { ROOM_DEPTH, createRoom } from "./room.js";
import { createShadePool, loadShadeAssets } from "./shade-model.js";
import { SHADOW_ARCHER_URL, SHADOW_ARROW_URL, createShadowArchers } from "./shadow-archer.js";
import { SHADOW_WISP_URL, createShadowWisps, isShadowWisp } from "./shadow-wisp.js";

const PITCH = (45 * Math.PI) / 180;
const FOV = 39;
const HALF_VIEW = 3.12;
const FOLLOW_RATE = 3.6;
const LOOK_HEIGHT = 0.52;

// The 3D renderer: same world and rules as the 2D game, drawn with a closer fixed angled camera that glides after the knight.
export async function createDenView(world, canvas, wordLayer) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const room = createRoom(world.daniel);
  const { scene } = room;
  const camera = new PerspectiveCamera(FOV, 1, 0.4, 50);
  const shadeAssets = loadShadeAssets();

  const [knightAsset, danielAsset, lionAsset, lionessAsset, wispAsset, archerAsset, arrowAsset] = await Promise.all([
    loadModel("./assets/den3d/models/knight_v5g.glb"),
    loadModel("./assets/den3d/models/daniel_v5g.glb"),
    loadModel("./assets/den3d/models/lion_v4.glb"),
    loadModel("./assets/den3d/models/lioness_v4.glb"),
    loadModel(SHADOW_WISP_URL),
    loadModel(SHADOW_ARCHER_URL),
    loadModel(SHADOW_ARROW_URL),
  ]);

  const knight = createGlbKnight(knightAsset, CHAR_SCALE);
  const daniel = createGlbDaniel(danielAsset, CHAR_SCALE);
  const lions = world.lions.map((lion, i) => (
    i === 0
      ? createGlbLion(lionAsset, CHAR_SCALE, 0.73, lion.phase)
      : createGlbLion(lionessAsset, CHAR_SCALE, 0.75, lion.phase)
  ));
  const shades = createShadePool(await shadeAssets, CHAR_SCALE);
  scene.add(knight.group, daniel.group, ...lions.map((lion) => lion.group));
  const effects = createEffects(scene, camera, canvas, wordLayer, knight);
  const wisps = createShadowWisps(wispAsset, scene, CHAR_SCALE);
  wisps.prewarm(renderer, camera);
  const archers = createShadowArchers(archerAsset, arrowAsset, scene, CHAR_SCALE);
  archers.prewarm(renderer, camera);
  world.archerRig = archers.rig;

  const focus = { x: world.knight.x, z: world.knight.y };
  const active = new Map();
  let frame = 0;
  let size = "";
  let distance = 12;
  let hitStop = 0;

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
    const minDist = camera.aspect > 1.1 ? 12.6 : 11.6;
    distance = MathUtils.clamp(fitWidth, minDist, 19.2);
    const shiftY = Math.min(hud * 0.72, box.height * 0.24);
    camera.setViewOffset(box.width, box.height, 0, -shiftY, box.width, box.height);
  }

  function follow(dt) {
    const { knight: hero } = world;
    const goalX = MathUtils.clamp(hero.x * 0.62, -1.25, 1.25);
    const goalZ = MathUtils.clamp(hero.y, 4.0, ROOM_DEPTH - 2.9);
    const ease = 1 - Math.exp(-FOLLOW_RATE * dt);
    focus.x += (goalX - focus.x) * ease;
    focus.z += (goalZ - focus.z) * ease;
    camera.position.set(focus.x, LOOK_HEIGHT + Math.sin(PITCH) * distance, focus.z + Math.cos(PITCH) * distance);
    camera.lookAt(focus.x, LOOK_HEIGHT, focus.z);
  }

  function stepShades(dt) {
    frame++;
    const show = (foe) => {
      let actor = active.get(foe);
      if (!actor) {
        actor = shades.take(foe.kind);
        actor.group.visible = false;
        scene.add(actor.group);
        active.set(foe, actor);
      }
      actor.seen = frame;
      shades.update(actor, foe, foe.aim, dt);
    };
    for (const spirit of world.spirits) if (!isShadowWisp(spirit)) show(spirit);
    for (const [foe, actor] of active) {
      if (actor.seen === frame || !shades.dissolve(actor, dt)) continue;
      active.delete(foe);
      shades.give(actor);
    }
  }

  const actors = {
    step(w, dt) {
      const hs = effects.consumeHitStop();
      if (hs > 0) hitStop = Math.max(hitStop, hs);
      const animDt = hitStop > 0 ? 0 : dt;
      if (hitStop > 0) hitStop = Math.max(0, hitStop - dt);
      knight.update(w.knight, w.daniel, animDt);
      daniel.update(w.daniel, animDt);
      lions.forEach((lion, i) => lion.update(w.lions[i], animDt));
      stepShades(animDt);
      wisps.update([w.spirits, w.wisps], animDt);
      archers.update(w.archers, w.arrows, animDt);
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
      effects.update(world, dt, now, hitStop > 0);
      renderer.render(scene, camera);
    },
    renderer,
  };
}
