import { Group, MathUtils, Vector3 } from "./vendor/three.min.js";
import { ARCHERS } from "../den/config.js";
import { DEFAULT_MAT_OPTS } from "./characters-glb.js";
import { createClipPlayer, instantiateModel, pulseMaterials } from "./model-loader.js";
import { dampAngle } from "./rig-utils.js";
import { SHADOW_SIZE } from "./shadow-wisp.js";

export const SHADOW_ARCHER_URL = "./assets/den3d/models/shadow_archer_v2b.glb";
export const SHADOW_ARROW_URL = "./assets/den3d/models/shadow_archer_arrow_v2.glb";

// Authored root speeds of the in-place move and back_off clips, so feet match the logic's ground speed.
const MOVE_SPEED = 0.75;
const BACK_SPEED = 0.55;
const TUMBLE = 22;
const CLEAR_BOW = 0.08;

// Same size as the wisp so the two enemies keep their true height ratio.
export function createShadowArchers(asset, arrowAsset, scene, scale) {
  const size = scale * SHADOW_SIZE;
  const clipLength = Object.fromEntries(asset.animations.map((clip) => [clip.name, clip.duration]));
  const free = [];
  const live = new Map();
  const arrows = [];
  const aimAt = new Vector3();
  const nocked = new Vector3();
  const flight = new Vector3();
  let tick = 0;

  function build() {
    const { root, materials, baseEmissives } = instantiateModel(asset, { scale: size, cloneMaterials: true, materialOpts: DEFAULT_MAT_OPTS });
    root.traverse((node) => {
      if (!node.isMesh || !node.material.transparent) return;
      node.castShadow = false;
      node.material.depthWrite = false;
    });
    scene.add(root);
    return { root, materials, baseEmissives, nock: root.getObjectByName("Arrow"), player: createClipPlayer(root, asset.animations) };
  }

  // Pivot each flying arrow about its middle so a deflected shaft tumbles end over end; the half turn about the
  // shaft matches the nocked arrow's roll, which lookAt's upright framing would otherwise flip.
  function buildArrow() {
    const { root } = instantiateModel(arrowAsset, { scale: size, materialOpts: DEFAULT_MAT_OPTS });
    root.position.z = -rig.arrowLength / 2;
    root.rotation.z = Math.PI;
    const holder = new Group();
    holder.add(root);
    holder.visible = false;
    scene.add(holder);
    return holder;
  }

  // Where the nocked arrow sits on release frame 0, in the actor's own frame: forward is +Z, side is +X.
  function measureRig() {
    const a = build();
    a.player.play("release", { fade: 0, loop: false, restart: true });
    a.player.update(0);
    a.root.updateMatrixWorld(true);
    const nock = a.nock.getWorldPosition(new Vector3());
    const shaft = new Vector3().setFromMatrixColumn(a.nock.matrixWorld, 1).normalize();
    let length = 0;
    arrowAsset.scene.traverse((node) => {
      if (!node.isMesh) return;
      node.geometry.computeBoundingBox();
      length = Math.max(length, node.geometry.boundingBox.max.z);
    });
    a.root.visible = false;
    free.push(a);
    return { side: nock.x, up: nock.y, forward: nock.z, arrowLength: length * size, shaft };
  }

  const rig = measureRig();

  function act(a, name, opts) {
    a.mode = name;
    a.player.play(name, { fade: 0.15, loop: false, restart: true, ...opts });
  }

  function spawn(foe) {
    const a = free.pop() || build();
    Object.assign(a, { mode: "loop", yaw: Math.PI / 2 - foe.aim, kick: 0, hits: foe.hits, shot: null });
    a.player.play("idle", { fade: 0, loop: true, restart: true });
    a.root.visible = true;
    return a;
  }

  function locomote(a, foe) {
    const speed = Math.hypot(foe.vx, foe.vy);
    const backing = foe.vx * Math.cos(foe.aim) + foe.vy * Math.sin(foe.aim) < 0;
    const name = speed < 0.08 ? "idle" : backing ? "back_off" : "move";
    const rate = name === "idle" ? 1 : MathUtils.clamp(speed / (backing ? BACK_SPEED : MOVE_SPEED), 0.5, 1.5);
    if (a.player.current() !== name) a.player.play(name, { fade: 0.25, loop: true, timeScale: rate });
    else a.player.setTimeScale(rate);
  }

  // Release snaps in with no crossfade: blending from aim would leave the nocked arrow half-scaled beside the flying one.
  function drive(a, foe, dt) {
    if (foe.hits < a.hits) {
      a.kick = 1;
      act(a, "hit", { fade: 0.08 });
    } else if (foe.shot && foe.shot !== a.shot) {
      const time = { draw: ARCHERS.drawSec, aim: ARCHERS.aimSec, release: ARCHERS.releaseSec }[foe.shot];
      const timeScale = foe.shot === "aim" ? 1 : clipLength[foe.shot] / time;
      act(a, foe.shot, { fade: foe.shot === "release" ? 0 : 0.15, timeScale });
    }
    a.hits = foe.hits;
    a.shot = foe.shot;
    if (a.mode !== "hit" ? !foe.shot : a.player.isDone()) a.mode = "loop";
    if (a.mode === "loop") locomote(a, foe);

    a.yaw = dampAngle(a.yaw, Math.PI / 2 - foe.aim, 8, dt);
    a.root.position.set(foe.x, 0, foe.y);
    a.root.rotation.y = a.yaw;
    a.player.update(dt);
    a.kick = Math.max(0, a.kick - dt * 3.2);
    pulseMaterials(a.materials, a.baseEmissives, a.kick, 0.5, 0.32, 0.9);
  }

  function dissolve(a, dt) {
    if (a.mode !== "defeat") act(a, "defeat", { fade: 0.1 });
    a.player.update(dt);
    a.kick = Math.max(0, a.kick - dt * 3.2);
    pulseMaterials(a.materials, a.baseEmissives, a.kick, 0.5, 0.32, 0.9);
    return a.player.isDone();
  }

  // A loosed arrow swings from the nocked shaft onto its flight line as it clears the bow, then points along its velocity.
  function heading(arrow) {
    flight.set(arrow.vx, arrow.vh, arrow.vy).normalize();
    if (arrow.age >= CLEAR_BOW) return flight;
    const yaw = Math.PI / 2 - arrow.aim;
    const { x, y, z } = rig.shaft;
    nocked.set(x * Math.cos(yaw) + z * Math.sin(yaw), y, z * Math.cos(yaw) - x * Math.sin(yaw));
    return nocked.lerp(flight, MathUtils.smoothstep(arrow.age, 0, CLEAR_BOW)).normalize();
  }

  function placeArrows(list) {
    while (arrows.length < list.length) arrows.push(buildArrow());
    for (let i = 0; i < arrows.length; i++) {
      const holder = arrows[i];
      const arrow = list[i];
      holder.visible = Boolean(arrow);
      if (!arrow) continue;
      const dir = heading(arrow);
      holder.position.set(arrow.x, arrow.h, arrow.y).addScaledVector(dir, rig.arrowLength / 2);
      holder.lookAt(aimAt.copy(holder.position).add(dir));
      if (arrow.spent && !arrow.rest) holder.rotateX(arrow.age * TUMBLE);
    }
  }

  return {
    rig,
    prewarm(renderer, camera) {
      const pool = [...free, ...Array.from({ length: ARCHERS.maxAlive - free.length }, build)];
      const shafts = Array.from({ length: 4 }, buildArrow);
      for (const a of pool) a.root.visible = true;
      for (const holder of shafts) holder.visible = true;
      renderer.compile(scene, camera);
      for (const a of pool) a.root.visible = false;
      for (const holder of shafts) holder.visible = false;
      free.length = 0;
      free.push(...pool);
      arrows.push(...shafts);
    },
    update(archers, flying, dt) {
      tick++;
      for (const foe of archers) {
        let a = live.get(foe);
        if (!a) live.set(foe, (a = spawn(foe)));
        a.seen = tick;
        drive(a, foe, dt);
      }
      for (const [foe, a] of live) {
        if (a.seen === tick || !dissolve(a, dt)) continue;
        live.delete(foe);
        a.root.visible = false;
        free.push(a);
      }
      placeArrows(flying);
    },
  };
}
