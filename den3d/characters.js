import { Box3, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, MathUtils, SphereGeometry, Vector3, cloneSkinned } from "./vendor/three.min.js";
import { createAnimator } from "./animator.js";

const TAU = Math.PI * 2;
// Ground speed (m/s) at which each clip plays with planted feet, measured on the scaled models.
const WALK_SPEED = 0.38;
const RUN_SPEED = 1.24;
const LION_STRIDE = 0.9;
const YAW_RATE = 9;
const size = new Vector3();

function dampAngle(from, to, rate, dt) {
  const delta = MathUtils.euclideanModulo(to - from + Math.PI, TAU) - Math.PI;
  return from + delta * (1 - Math.exp(-rate * dt));
}

// Scale a model so it stands `height` metres tall with its feet on the group origin.
function standOn(group, model, height) {
  group.add(model);
  const box = new Box3().setFromObject(model);
  box.getSize(size);
  model.scale.setScalar(height / size.y);
  model.updateMatrixWorld(true);
  box.setFromObject(model);
  model.position.y -= box.min.y;
}

function ownMaterials(model, tweak) {
  model.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    node.frustumCulled = false;
    node.material = tweak ? tweak(node) : node.material.clone();
  });
}

function pulse(model, amount, r, g, b) {
  model.traverse((node) => {
    if (node.isMesh && node.material.emissive) node.material.emissive.setRGB(r * amount, g * amount, b * amount);
  });
}

// Idle, walk and run clips cross-fade by ground speed and play at the cadence that keeps the feet planted.
function locomotion(animator, speed, names, active) {
  const moving = MathUtils.clamp((speed - 0.06) / 0.4, 0, 1);
  const run = names.run ? MathUtils.smoothstep(speed, 0.7, 1.1) : 0;
  const on = active ? 1 : 0;
  animator.target(names.idle, on * (1 - moving));
  animator.target(names.walk, on * moving * (1 - run), MathUtils.clamp(speed / WALK_SPEED, 0.6, 2.2));
  if (names.run) animator.target(names.run, on * moving * run, MathUtils.clamp(speed / RUN_SPEED, 0.6, 1.5));
}

const KNIGHT_GAIT = { idle: "Idle", walk: "Walking_A", run: "Running_A" };
const SHADE_GAIT = { idle: "Idle", walk: "Walking_A" };

export function createKnight(gltf, height) {
  const group = new Group();
  const model = gltf.scene;
  ownMaterials(model);
  standOn(group, model, height);
  const animator = createAnimator(model, gltf.animations);
  let yaw = 0;
  let rising = false;

  return {
    group,
    update(knight, daniel, dt) {
      const speed = Math.hypot(knight.vx, knight.vy);
      yaw = dampAngle(yaw, Math.PI / 2 - knight.aim, YAW_RATE, dt);
      group.position.set(knight.x, 0, knight.y);
      group.rotation.y = yaw;

      if (knight.attackPulse) animator.shot("1H_Melee_Attack_Slice_Horizontal", 2.3);
      if (knight.hitPulse) animator.shot("Hit_A", 1.7);

      const crouched = knight.rise < 0.56;
      if (crouched) rising = false;
      else if (knight.rise < 1 && !rising) {
        rising = true;
        animator.shot("Sit_Floor_StandUp", 1.7);
      }
      const busy = animator.busy();
      const cheering = daniel.rise > 0 && daniel.hp > 0;
      animator.target("Sit_Floor_Idle", crouched && !busy ? 1 : 0);
      animator.target("Cheer", !crouched && !busy && cheering ? 1 : 0);
      animator.target("Blocking", !crouched && !busy && !cheering && knight.shield ? 1 : 0);
      locomotion(animator, speed, KNIGHT_GAIT, !crouched && !busy && !cheering && !knight.shield);
      pulse(model, knight.kick, 0.7, 0.1, 0.05);
      animator.update(dt);
    },
  };
}

export function createDaniel(gltf, height) {
  const group = new Group();
  const model = gltf.scene;
  ownMaterials(model);
  standOn(group, model, height);
  const animator = createAnimator(model, gltf.animations);
  let stood = false;

  return {
    group,
    update(daniel, dt) {
      group.position.set(daniel.x, 0, daniel.y);
      const up = daniel.rise > 0;
      if (up && !stood) animator.shot("Sit_Floor_StandUp", 1.4);
      stood = up;
      const free = !animator.busy();
      animator.target("Sit_Floor_Idle", !up ? 1 : 0);
      animator.target("Idle", up && free && daniel.rise < 1 ? 1 : 0);
      animator.target("Cheer", up && free && daniel.rise >= 1 ? 1 : 0);
      group.rotation.z = Math.sin(daniel.flinch * 18) * daniel.flinch * 0.08;
      pulse(model, daniel.flinch, 0.6, 0.12, 0.05);
      animator.update(dt);
    },
  };
}

export function createLion(gltf, length) {
  const group = new Group();
  const model = cloneSkinned(gltf.scene);
  ownMaterials(model);
  standOn(group, model, length);
  const animator = createAnimator(model, gltf.animations);
  let yaw = 0;

  return {
    group,
    update(lion, dt) {
      const speed = Math.hypot(lion.vx, lion.vy);
      if (speed > 0.05) yaw = dampAngle(yaw, Math.atan2(lion.vx, lion.vy), 4, dt);
      group.position.set(lion.x, 0, lion.y);
      group.rotation.y = yaw;
      const moving = MathUtils.clamp((speed - 0.04) / 0.2, 0, 1);
      animator.target("idle", 1 - moving);
      animator.target("walk", moving, Math.max(0.4, speed / LION_STRIDE));
      animator.update(dt);
    },
  };
}

const SHADE_SKIN = new MeshStandardMaterial({ color: new Color(0x7352a8), emissive: new Color(0x2a0d58), emissiveIntensity: 1, roughness: 0.9 });

function weapon(kind, hand) {
  const dark = new MeshStandardMaterial({ color: 0x2c1747, emissive: 0x4a1f8c, emissiveIntensity: 0.7, roughness: 0.8 });
  const part = (geometry, y) => {
    const mesh = new Mesh(geometry, dark);
    mesh.position.y = y;
    mesh.castShadow = true;
    hand.add(mesh);
  };
  if (kind === "spear") {
    part(new CylinderGeometry(0.035, 0.035, 1.5, 6), 0.45);
    part(new CylinderGeometry(0.0, 0.1, 0.3, 6), 1.35);
  } else if (kind === "club") {
    part(new CylinderGeometry(0.06, 0.1, 0.8, 7), 0.25);
    part(new SphereGeometry(0.15, 8, 6), 0.7);
  }
}

export function createShadePool(gltf, height) {
  const free = [];

  function build(kind) {
    const group = new Group();
    const model = cloneSkinned(gltf.scene);
    ownMaterials(model, (node) => (node.name.includes("Head") ? Object.assign(node.material.clone(), { color: SHADE_SKIN.color, emissive: SHADE_SKIN.emissive }) : SHADE_SKIN));
    model.traverse((node) => {
      if (node.name === "Knife") node.visible = kind === "sword";
      if (node.name === "1H_Crossbow") node.visible = kind === "archer";
      if (node.name === "handslot.r") weapon(kind, node);
    });
    standOn(group, model, height);
    return { kind, group, animator: createAnimator(model, gltf.animations), yaw: 0, swing: 0, stagger: 0, shot: false };
  }

  return {
    take(kind) {
      const at = free.findIndex((actor) => actor.kind === kind);
      return at >= 0 ? free.splice(at, 1)[0] : build(kind);
    },
    give(actor) {
      actor.group.visible = false;
      free.push(actor);
    },
    update(actor, foe, aimAt, fired, dt) {
      const { animator } = actor;
      actor.yaw = dampAngle(actor.yaw, Math.PI / 2 - aimAt, YAW_RATE, dt);
      actor.group.visible = true;
      actor.group.position.set(foe.x, 0, foe.y);
      actor.group.rotation.y = actor.yaw;
      if (actor.kind === "archer") {
        if (fired) animator.shot("1H_Ranged_Shoot", 1.6);
        animator.target("1H_Ranged_Aiming", animator.busy() ? 0 : 1);
      } else {
        if (foe.stagger > actor.stagger) animator.shot("Hit_A", 1.9);
        else if (foe.windup > 0 && !actor.shot) {
          actor.shot = true;
          animator.shot("1H_Melee_Attack_Chop", 1.4);
        }
        if (foe.windup === 0 && foe.swing === 0) actor.shot = false;
        actor.stagger = foe.stagger;
        locomotion(animator, Math.hypot(foe.vx, foe.vy), SHADE_GAIT, !animator.busy());
      }
      animator.update(dt);
    },
  };
}
