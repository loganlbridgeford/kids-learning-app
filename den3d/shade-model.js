import { MathUtils } from "./vendor/three.min.js";
import { SPIRIT } from "../den/config.js";
import BOUNDS from "../bible/enemy-bounds.json" with { type: "json" };
import { clipLift } from "../bible/enemy-model.js";
import { MELEE_SKINS, clipName } from "../bible/enemy-registry.js";
import { createClipPlayer, instantiateModel, loadModel, pulseMaterials } from "./model-loader.js";
import { CHAR_SCALE, dampAngle } from "./rig-utils.js";
import { HIT_GLOW } from "./shadow-wisp.js";

const YAW_RATE = 10;
const SWING_TO_HIT = SPIRIT.swingSec * 0.55;
const FADE_OUT = 0.6;
const KINDS = ["spear", "club"];

export function loadShadeAssets() {
  return Promise.all(KINDS.map((kind) => loadModel("./assets/enemies/" + MELEE_SKINS[kind] + ".glb")))
    .then((assets) => Object.fromEntries(KINDS.map((kind, i) => [kind, assets[i]])));
}

// Spear and club spirits keep the knight's true height ratio; each clip is lifted by its lowest point so nothing sinks.
export function createShadePool(assets, scale = CHAR_SCALE) {
  const free = [];

  function build(kind) {
    const key = MELEE_SKINS[kind];
    const asset = assets[kind];
    const { root, materials, baseEmissives } = instantiateModel(asset, { scale, cloneMaterials: true });
    const mats = new Set();
    root.traverse((node) => {
      if (node.isMesh) mats.add(node.material);
    });
    const fadeMats = [...mats];
    const attack = clipName(key, "attack");
    return {
      kind, key, group: root, materials, baseEmissives, fadeMats,
      baseOpacity: fadeMats.map((m) => m.opacity),
      solids: fadeMats.filter((m) => !m.transparent),
      clips: asset.animations.map((clip) => clip.name),
      player: createClipPlayer(root, asset.animations),
      attack,
      strike: BOUNDS[key].clips[attack].strike,
      yaw: 0, kick: 0, age: 0, mode: "loop", fading: false, fresh: true,
    };
  }

  function setOpacity(a, f) {
    const fading = f < 0.999;
    if (fading !== a.fading) {
      a.fading = fading;
      for (const m of a.solids) {
        m.transparent = fading;
        m.needsUpdate = true;
      }
    }
    for (let i = 0; i < a.fadeMats.length; i++) a.fadeMats[i].opacity = a.baseOpacity[i] * f;
  }

  function lift(a) {
    let weight = 0;
    let y = 0;
    for (const name of a.clips) {
      const action = a.player.get(name);
      const k = action.isRunning() ? action.getEffectiveWeight() : 0;
      if (k <= 0) continue;
      weight += k;
      y += k * clipLift(a.key, name);
    }
    return weight > 0 ? (y / weight) * scale : 0;
  }

  function hold(a, name, timeScale) {
    if (a.player.current() !== name) a.player.play(name, { fade: 0.25, loop: true, timeScale });
    else a.player.setTimeScale(timeScale);
  }

  function settle(a, dt) {
    a.player.update(dt);
    a.group.position.y = lift(a);
    a.kick = Math.max(0, a.kick - dt * 3.2);
    pulseMaterials(a.materials, a.baseEmissives, a.kick, ...HIT_GLOW);
  }

  return {
    take(kind) {
      const at = free.findIndex((actor) => actor.kind === kind);
      const actor = at >= 0 ? free.splice(at, 1)[0] : build(kind);
      Object.assign(actor, { mode: "loop", kick: 0, age: 0, fresh: true });
      actor.player.play(clipName(actor.key, "idle"), { fade: 0, loop: true, restart: true });
      setOpacity(actor, 1);
      return actor;
    },
    give(actor) {
      actor.group.visible = false;
      free.push(actor);
    },
    update(actor, foe, aimAt, dt) {
      const target = Math.PI / 2 - aimAt;
      actor.yaw = actor.fresh ? target : dampAngle(actor.yaw, target, YAW_RATE, dt);
      actor.fresh = false;
      if (foe.windup > 0 && foe.windup <= actor.strike - SWING_TO_HIT && actor.mode !== "attack") {
        actor.mode = "attack";
        const startAt = Math.max(0, actor.strike - (foe.windup + SWING_TO_HIT));
        actor.player.play(actor.attack, { fade: 0.12, loop: false, restart: true, startAt });
      }
      if (actor.mode !== "loop" && actor.player.isDone()) actor.mode = "loop";
      if (actor.mode === "loop") {
        const speed = Math.hypot(foe.vx, foe.vy);
        if (speed > 0.15) hold(actor, clipName(actor.key, "move"), MathUtils.clamp(speed / SPIRIT.speed, 0.6, 1.4));
        else hold(actor, clipName(actor.key, "idle"), 1);
      }
      actor.group.visible = true;
      actor.group.position.set(foe.x, 0, foe.y);
      actor.group.rotation.y = actor.yaw;
      settle(actor, dt);
    },
    // Spear and club spirits have no defeat clip: flinch through the hit clip and fade out.
    dissolve(actor, dt) {
      if (actor.mode !== "fall") {
        Object.assign(actor, { mode: "fall", kick: 1, age: 0 });
        actor.player.play(clipName(actor.key, "hit"), { fade: 0.08, loop: false, restart: true });
      }
      actor.age += dt;
      settle(actor, dt);
      setOpacity(actor, 1 - MathUtils.smoothstep(actor.age, 0, FADE_OUT));
      return actor.age >= FADE_OUT;
    },
  };
}
