import { Group, MathUtils, Vector3 } from "./vendor/three.min.js";
import { createClipPlayer, instantiateModel, pulseMaterials } from "./model-loader.js";
import { CHAR_SCALE, dampAngle } from "./rig-utils.js";

const KNIGHT_YAW_RATE = 10;
const KNIGHT_WALK_SPEED = 0.93;
const KNIGHT_RUN_SPEED = 1.97;

// Default subtle material tuning on loaded GLBs only (never alters room lights).
// Models have roughness 0.8 and albedo-only textures; a slight self-lit lift keeps dark robes/armor
// readable under the den's warm torches and cool moonbeam without blowing out highlights.
export const DEFAULT_MAT_OPTS = { roughness: 0.78, metalness: 0.02, emissiveLift: 0.12 };

export function createGlbKnight(asset, scale = CHAR_SCALE, materialOpts = DEFAULT_MAT_OPTS) {
  const group = new Group();
  const { root, materials, baseEmissives } = instantiateModel(asset, { scale, cloneMaterials: true, materialOpts });
  group.add(root);

  const player = createClipPlayer(root, asset.animations);
  player.play("idle", { fade: 0, loop: true });

  // Locate sword skinned mesh & exact blade-base / blade-tip vertex indices once for zero-allocation trail tracking.
  let swordMesh = null;
  let handBone = null;
  root.traverse((n) => {
    if (n.isSkinnedMesh && /sword/i.test(n.name)) swordMesh = n;
    if (n.isBone && n.name === "Hand.R") handBone = n;
  });
  let tipIdx = 0;
  let baseIdx = 0;
  if (swordMesh && swordMesh.geometry?.attributes?.position) {
    root.updateMatrixWorld(true);
    const origin = new Vector3();
    if (handBone) handBone.getWorldPosition(origin);
    swordMesh.worldToLocal(origin);
    const pos = swordMesh.geometry.attributes.position;
    const v = new Vector3();
    let maxD = -1;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const d = v.distanceToSquared(origin);
      if (d > maxD) { maxD = d; tipIdx = i; }
    }
    const targetD = Math.sqrt(Math.max(maxD, 1e-6)) * 0.34;
    let bestBaseErr = Infinity;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const err = Math.abs(v.distanceTo(origin) - targetD);
      if (err < bestBaseErr) { bestBaseErr = err; baseIdx = i; }
    }
  }

  let yaw = Math.PI;
  let idleTime = 0;
  let running = false;
  let actionLock = null; // "attack" | "hit" | null
  let attackAction = null;
  let blockAction = null;

  return {
    group,
    getSwordWorld(baseOut, tipOut) {
      if (!swordMesh) return false;
      group.updateMatrixWorld(true);
      const pos = swordMesh.geometry.attributes.position;
      baseOut.fromBufferAttribute(pos, baseIdx);
      swordMesh.applyBoneTransform(baseIdx, baseOut);
      baseOut.applyMatrix4(swordMesh.matrixWorld);
      tipOut.fromBufferAttribute(pos, tipIdx);
      swordMesh.applyBoneTransform(tipIdx, tipOut);
      tipOut.applyMatrix4(swordMesh.matrixWorld);
      return true;
    },
    attackState() {
      return {
        active: actionLock === "attack" && Boolean(attackAction),
        clipTime: attackAction ? attackAction.time : 0,
      };
    },
    update(knight, daniel, dt) {
      idleTime += dt;
      const speed = Math.hypot(knight.vx, knight.vy);
      yaw = dampAngle(yaw, Math.PI / 2 - knight.aim, KNIGHT_YAW_RATE, dt);
      group.position.set(knight.x, 0, knight.y);
      group.rotation.y = yaw;

      // Call screen kneel / rise
      if (knight.rise < 0.999) {
        actionLock = null;
        attackAction = null;
        blockAction = null;
        if (knight.rise <= 0.56) {
          const holdTime = 1.25 + Math.sin(idleTime * 2.1) * 0.34;
          player.scrub("kneel_rise", holdTime, 0.16);
        } else {
          const u = MathUtils.clamp((knight.rise - 0.55) / 0.45, 0, 1);
          player.scrub("kneel_rise", MathUtils.lerp(1.82, 2.66, u), 0.08);
        }
        player.update(dt);
        return;
      }

      // Trigger one-shot attack or hit reaction
      if (knight.attackPulse) {
        actionLock = "attack";
        blockAction = null;
        attackAction = player.play("attack", { fade: 0.10, loop: false, timeScale: 1.55, restart: true });
      } else if (knight.hitPulse && actionLock !== "attack") {
        actionLock = "hit";
        attackAction = null;
        blockAction = null;
        player.play("hit", { fade: 0.10, loop: false, timeScale: 1.25, restart: true });
      }

      // Snappy 3-beat attack pacing (same locked attack clip): clear anticipation -> fast slash -> clean follow-through
      if (actionLock === "attack" && attackAction) {
        const at = attackAction.time;
        if (at < 0.25) attackAction.timeScale = 1.55;
        else if (at < 0.58) attackAction.timeScale = 2.65;
        else attackAction.timeScale = 1.75;

        if (player.isDone() || (knight.swingTime > 0.48 && speed > 0.35)) {
          actionLock = null;
          attackAction = null;
        }
      } else if (actionLock === "hit") {
        if (player.isDone()) actionLock = null;
      }

      if (!actionLock) {
        if (knight.shield) {
          if (player.current() !== "block") {
            blockAction = player.play("block", { fade: 0.15, loop: false, timeScale: 1.45, restart: true });
          } else if (blockAction && blockAction.time >= 0.46) {
            blockAction.time = 0.46;
            blockAction.paused = true;
          }
        } else {
          blockAction = null;
          if (speed > 0.06) {
            if (!running && speed > 1.05 * scale) running = true;
            else if (running && speed < 0.82 * scale) running = false;

            const clip = running ? "run" : "walk";
            const refSpeed = (running ? KNIGHT_RUN_SPEED : KNIGHT_WALK_SPEED) * scale;
            const rate = MathUtils.clamp(speed / refSpeed, 0.35, 1.75);
            if (player.current() !== clip) player.play(clip, { fade: 0.17, loop: true, timeScale: rate });
            else player.setTimeScale(rate);
          } else {
            running = false;
            if (player.current() !== "idle") player.play("idle", { fade: 0.18, loop: true, timeScale: 1 });
          }
        }
      }

      player.update(dt);
      pulseMaterials(materials, baseEmissives, knight.kick, 0.55, 0.10, 0.05);
    },
  };
}

export function createGlbDaniel(asset, scale = CHAR_SCALE, materialOpts = DEFAULT_MAT_OPTS) {
  const group = new Group();
  const { root, materials, baseEmissives } = instantiateModel(asset, { scale, cloneMaterials: true, materialOpts });
  group.add(root);

  const player = createClipPlayer(root, asset.animations);
  player.play("pray_loop", { fade: 0, loop: true });

  let flinchLock = false;
  let stood = false;

  return {
    group,
    update(daniel, dt) {
      group.position.set(daniel.x, 0, daniel.y);

      if (daniel.rise > 0.02) {
        flinchLock = false;
        if (daniel.rise < 0.99) {
          stood = false;
          const clip = player.get("stand_up")?.getClip();
          const dur = clip ? clip.duration : 1.33;
          player.scrub("stand_up", MathUtils.clamp(daniel.rise, 0, 1) * dur, 0.14);
        } else if (!stood) {
          stood = true;
          player.play("idle", { fade: 0.18, loop: true, timeScale: 1 });
        }
      } else {
        stood = false;
        if (daniel.flinch > 0.65 && !flinchLock) {
          flinchLock = true;
          player.play("hit", { fade: 0.12, loop: false, timeScale: 1.15, restart: true });
        } else if (flinchLock && player.isDone()) {
          flinchLock = false;
        }
        if (!flinchLock && player.current() !== "pray_loop") {
          player.play("pray_loop", { fade: 0.20, loop: true, timeScale: 1 });
        }
      }

      group.rotation.z = Math.sin(daniel.flinch * 18) * daniel.flinch * 0.06;
      player.update(dt);
      pulseMaterials(materials, baseEmissives, daniel.flinch, 0.48, 0.10, 0.05);
    },
  };
}

export function createGlbLion(asset, scale = CHAR_SCALE, walkSpeed = 0.73, phaseOffset = 0, materialOpts = DEFAULT_MAT_OPTS) {
  const group = new Group();
  const { root } = instantiateModel(asset, { scale, cloneMaterials: false, materialOpts });
  group.add(root);

  const player = createClipPlayer(root, asset.animations);
  const idleAction = player.play("idle", { fade: 0, loop: true });
  if (idleAction) idleAction.time = phaseOffset % idleAction.getClip().duration;

  let yaw = 0;
  let walking = false;

  return {
    group,
    update(lion, dt) {
      const speed = Math.hypot(lion.vx, lion.vy);
      if (lion.yaw !== undefined) yaw = dampAngle(yaw, lion.yaw, 7, dt);
      else if (speed > 0.05) yaw = dampAngle(yaw, Math.atan2(lion.vx, lion.vy), 5, dt);

      group.position.set(lion.x, 0, lion.y);
      group.rotation.y = yaw;

      if (!walking && speed > 0.05) walking = true;
      else if (walking && speed < 0.025) walking = false;

      if (walking) {
        const rate = MathUtils.clamp(speed / (walkSpeed * scale), 0.3, 1.8);
        if (player.current() !== "walk") player.play("walk", { fade: 0.20, loop: true, timeScale: rate });
        else player.setTimeScale(rate);
      } else if (player.current() !== "idle") {
        player.play("idle", { fade: 0.20, loop: true, timeScale: 1 });
      }

      player.update(dt);
    },
  };
}
