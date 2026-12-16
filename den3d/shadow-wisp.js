import { MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry } from "./vendor/three.min.js";
import { SPIRIT, WISP } from "../den/config.js";
import { DEFAULT_MAT_OPTS } from "./characters-glb.js";
import { createClipPlayer, instantiateModel, pulseMaterials } from "./model-loader.js";
import { paintContactShadow } from "./paint.js";
import { TAU, dampAngle } from "./rig-utils.js";

export const SHADOW_WISP_URL = "./assets/den3d/models/shadow_wisp_v5.glb";
export const isShadowWisp = (foe) => foe.kind === "sword" || foe.kind === "wisp";

const ATTACK_RATE = 0.8;
// Attack clip time (frame 16.5 at 24 fps) where the blade crosses the strike line.
const CONTACT = 0.69;
const SWING_TO_HIT = SPIRIT.swingSec * 0.55;
const ATTACK_LEAD = CONTACT / ATTACK_RATE - SWING_TO_HIT;
const TURN_MIN = 0.45;
const KNOCK_SPEED = 1.4;
const SPAWN_FADE = 0.6;
const SHADOW_OPACITY = 0.6;
// At this size the blade tip at contact reaches the knight's collision edge and the widest smoke stays inside
// SPIRIT.radius, so the game's reach and hit body match the art.
export const SHADOW_SIZE = 1.2;

// The turn clips spin Root 90 degrees; strip that track and replay its eased curve onto the actor's yaw instead,
// so a turn of any size keeps the clip's anticipation and settle without double-rotating the mesh.
function takeRootTurn(clip) {
  const [track] = clip.tracks.splice(clip.tracks.findIndex((t) => t.name === "Root.quaternion"), 1);
  const curve = track.createInterpolant();
  const end = curve.evaluate(clip.duration);
  const total = 2 * Math.atan2(end[1], end[3]);
  return (time) => {
    const q = curve.evaluate(time);
    return (2 * Math.atan2(q[1], q[3])) / total;
  };
}

export function createShadowWisps(asset, scene, scale) {
  const turnCurves = {};
  for (const clip of asset.animations) if (clip.name.startsWith("turn_")) turnCurves[clip.name] = takeRootTurn(clip);
  const shadowGeo = new PlaneGeometry(0.7, 0.56).rotateX(-Math.PI / 2);
  const shadowMap = paintContactShadow();
  const free = [];
  const live = new Map();
  let tick = 0;

  function build() {
    const { root, materials, baseEmissives } = instantiateModel(asset, { scale: scale * SHADOW_SIZE, cloneMaterials: true, materialOpts: DEFAULT_MAT_OPTS });
    const mats = new Set();
    root.traverse((node) => {
      if (!node.isMesh) return;
      mats.add(node.material);
      if (node.material.transparent) {
        node.castShadow = false;
        node.material.depthWrite = false;
      }
    });
    const shadow = new Mesh(shadowGeo, new MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }));
    shadow.position.y = 0.01 / (scale * SHADOW_SIZE);
    shadow.renderOrder = -1;
    root.add(shadow);
    scene.add(root);
    const fadeMats = [...mats, shadow.material];
    return {
      root, materials, baseEmissives, fadeMats,
      solids: [...mats].filter((m) => !m.transparent),
      baseOpacity: fadeMats.map((m) => (m === shadow.material ? SHADOW_OPACITY : m.opacity)),
      rootBone: root.getObjectByName("Root"),
      player: createClipPlayer(root, asset.animations),
      fading: false,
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

  function spawn(foe) {
    const a = free.pop() || build();
    Object.assign(a, {
      mode: "loop", yaw: Math.PI / 2 - foe.aim, age: 0, kick: 0, hits: foe.hits, parries: foe.parries, knocked: false,
    });
    a.player.play("idle", { fade: 0, loop: true, restart: true });
    a.root.visible = true;
    setOpacity(a, 0);
    return a;
  }

  function act(a, name, timeScale, startAt = null) {
    a.mode = name;
    a.player.play(name, { fade: 0.12, loop: false, timeScale, restart: true, startAt });
  }

  function hold(a, name, timeScale) {
    if (a.player.current() !== name) a.player.play(name, { fade: 0.25, loop: true, timeScale });
    else a.player.setTimeScale(timeScale);
  }

  function drive(a, foe, dt) {
    a.age += dt;
    const speed = Math.hypot(foe.vx, foe.vy);
    const knocked = speed > KNOCK_SPEED;
    const drifting = speed > (a.player.current() === "move" ? 0.04 : 0.15);
    const chasing = drifting && foe.stagger <= 0 && foe.windup <= 0 && foe.swing <= 0;
    const target = Math.PI / 2 - foe.aim;
    const err = MathUtils.euclideanModulo(target - a.yaw + Math.PI, TAU) - Math.PI;

    if (foe.hits < a.hits || (knocked && !a.knocked)) {
      a.kick = 1;
      act(a, "hit", 1.15);
    } else if (foe.parries > a.parries) act(a, "block", 1.4, 0.12);
    else if (foe.windup > 0 && foe.windup <= ATTACK_LEAD && a.mode !== "attack") {
      act(a, "attack", ATTACK_RATE, Math.max(0, CONTACT - (foe.windup + SWING_TO_HIT) * ATTACK_RATE));
    }
    a.hits = foe.hits;
    a.parries = foe.parries;
    a.knocked = knocked;
    if (a.mode !== "loop" && (chasing || a.player.isDone())) a.mode = "loop";

    if (a.mode === "turn") a.yaw = a.turnFrom + a.turnBy * turnCurves[a.turnClip](a.player.get(a.turnClip).time);
    else if (a.mode !== "loop" || chasing) a.yaw = dampAngle(a.yaw, target, chasing ? 6 : 2.5, dt);

    if (a.mode === "loop") {
      if (chasing) hold(a, "move", MathUtils.clamp(speed / SPIRIT.speed, 0.6, 1.4));
      else if (Math.abs(err) > TURN_MIN) {
        Object.assign(a, { turnClip: err > 0 ? "turn_left" : "turn_right", turnFrom: a.yaw, turnBy: err });
        act(a, a.turnClip, 1.2);
        a.mode = "turn";
      } else hold(a, foe.windup > 0 || foe.stagger > 0 ? "guard" : "idle", 1);
    }

    a.root.position.set(foe.x, 0, foe.y);
    a.root.rotation.y = a.yaw;
    a.player.update(dt);
    a.kick = Math.max(0, a.kick - dt * 3.2);
    pulseMaterials(a.materials, a.baseEmissives, a.kick, 0.5, 0.32, 0.9);
    setOpacity(a, MathUtils.smoothstep(a.age, 0, SPAWN_FADE));
  }

  // Defeat only shrinks in the clip; fade every material with the Root scale so the wisp thins out as it spirals away.
  function dissolve(a, dt) {
    if (a.mode !== "defeat") {
      a.kick = 1;
      act(a, "defeat", 1);
    }
    a.player.update(dt);
    a.kick = Math.max(0, a.kick - dt * 3.2);
    pulseMaterials(a.materials, a.baseEmissives, a.kick, 0.5, 0.32, 0.9);
    setOpacity(a, MathUtils.smoothstep(a.rootBone.scale.x, 0.02, 1) * MathUtils.smoothstep(a.age, 0, SPAWN_FADE));
    return a.player.isDone();
  }

  return {
    // Compile both the opaque and the fading shader variants up front so the first spawn and defeat never hitch.
    prewarm(renderer, camera) {
      const pool = Array.from({ length: WISP.maxAlive + 1 }, build);
      renderer.compile(scene, camera);
      for (const a of pool) setOpacity(a, 0.5);
      renderer.compile(scene, camera);
      for (const a of pool) {
        setOpacity(a, 1);
        a.root.visible = false;
        free.push(a);
      }
    },
    update(groups, dt) {
      tick++;
      for (const foes of groups) {
        for (const foe of foes) {
          if (!isShadowWisp(foe)) continue;
          let a = live.get(foe);
          if (!a) live.set(foe, (a = spawn(foe)));
          a.seen = tick;
          drive(a, foe, dt);
        }
      }
      for (const [foe, a] of live) {
        if (a.seen === tick || !dissolve(a, dt)) continue;
        live.delete(foe);
        a.root.visible = false;
        free.push(a);
      }
    },
  };
}
