import { arcHitsBody, inSwordCone, SWORD_HITS } from "./sword-hit.js";
import { landHit } from "./strike-feel.js";
import { mountEnemy } from "./pack.js";
import { MELEE_SKINS, BOSS_SKIN } from "./bible/enemy-registry.js";

const SWING_ARC = 0.7;
const TELL_RADIUS = 0.9;
const SWING_DUR = 0.32;
const DISSOLVE_DUR = 0.42;
const TURN_RATE = 9;

function angDiff(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function endpointSlot(slot, count) {
  const order = [];
  let lo = 0;
  let hi = count - 1;
  while (lo <= hi) {
    order.push(lo);
    if (hi !== lo) order.push(hi);
    lo += 1;
    hi -= 1;
  }
  return order[Math.min(slot, order.length - 1)];
}

export function attachShadowMelee(THREE, scene, level, hooks) {
  const spirits = [];
  const sparks = [];
  let nextId = 1;
  let elapsed = 0;

  const cloakGeo = new THREE.ConeGeometry(0.46, 1.32, 9);
  const cowlGeo = new THREE.SphereGeometry(0.28, 10, 8);
  const hornGeo = new THREE.ConeGeometry(0.065, 0.24, 5);
  const eyeGeo = new THREE.SphereGeometry(0.045, 6, 5);
  const emberGeo = new THREE.OctahedronGeometry(0.09, 0);

  function waveDirection(w) {
    const start = level.waveStartDeg * Math.PI / 180;
    return start + (w - 1) * level.waveRotateDeg * Math.PI / 180;
  }

  function spawnAngle(wave, slot, count) {
    const center = waveDirection(wave);
    const arc = level.waveArcDeg * Math.PI / 180;
    if (count <= 1) return center;
    return center - arc / 2 + endpointSlot(slot, count) * (arc / (count - 1));
  }

  function weaponMesh(kind) {
    const g = new THREE.Group();
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x2c2424, roughness: 0.45, metalness: 0.55 });
    const paleEdge = new THREE.MeshBasicMaterial({ color: 0xf4ece0 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x5c3a24, roughness: 0.88 });
    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.06, 0.22, 3, 6),
      new THREE.MeshStandardMaterial({ color: 0x140c0c, roughness: 0.9 })
    );
    arm.rotation.x = Math.PI / 2;
    arm.position.z = 0.08;
    g.add(arm);

    if (kind === "spear") {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.25, 6), wood);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.z = 0.62;
      g.add(shaft);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.36, 5), paleEdge);
      tip.rotation.x = Math.PI / 2;
      tip.position.z = 1.35;
      g.add(tip);
    } else if (kind === "club") {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.5, 6), wood);
      handle.rotation.x = Math.PI / 2;
      handle.position.z = 0.28;
      g.add(handle);
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), darkMetal);
      head.scale.set(0.85, 0.85, 1.3);
      head.position.z = 0.68;
      g.add(head);
    } else {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.18), wood);
      grip.position.z = 0.12;
      g.add(grip);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.065, 0.065), new THREE.MeshBasicMaterial({ color: 0x5a1610 }));
      cross.position.z = 0.24;
      g.add(cross);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.86, 4), paleEdge);
      blade.rotation.x = Math.PI / 2;
      blade.scale.set(1.1, 1, 0.38);
      blade.position.z = 0.68;
      g.add(blade);
    }
    g.position.set(0.34, 0.16, 0.12);
    return g;
  }

  function emitParticles(x, y, z, count, color, speed) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 });
      const mesh = new THREE.Mesh(emberGeo, mat);
      mesh.position.set(x + Math.cos(ang) * 0.18, y + (Math.random() - 0.3) * 0.4, z + Math.sin(ang) * 0.18);
      scene.add(mesh);
      sparks.push({
        mesh,
        vx: Math.cos(ang) * speed * (0.5 + Math.random() * 0.7),
        vy: 1.2 + Math.random() * 1.4,
        vz: Math.sin(ang) * speed * (0.5 + Math.random() * 0.7),
        life: 0.38 + Math.random() * 0.16,
        maxLife: 0.54
      });
    }
  }

  function makeSpirit(spec) {
    const knight = hooks.knight();
    const origin = spec.origin || hooks.origin();
    const angle = spec.angle;
    const radius = spec.radius || 6.2;
    const x = origin.x + Math.sin(angle) * radius;
    const z = origin.z + Math.cos(angle) * radius;
    const scale = spec.scale || 1;

    const mat = new THREE.MeshStandardMaterial({
      color: 0x120a0a,
      emissive: 0x3a0606,
      roughness: 0.88,
      emissiveIntensity: 0.55
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x1e1010,
      emissive: 0x5a0a08,
      roughness: 0.8,
      emissiveIntensity: 0.45
    });

    const mesh = new THREE.Group();
    mesh.scale.setScalar(scale);

    const body = new THREE.Group();
    mesh.add(body);

    const cloak = new THREE.Mesh(cloakGeo, mat);
    cloak.position.y = 0.04;
    body.add(cloak);

    const cowl = new THREE.Mesh(cowlGeo, mat);
    cowl.position.set(0, 0.58, 0.02);
    cowl.scale.set(0.95, 1.05, 1.08);
    body.add(cowl);

    const hoodTip = new THREE.Mesh(hornGeo, trimMat);
    hoodTip.position.set(0, 0.82, -0.1);
    hoodTip.rotation.x = -0.65;
    hoodTip.scale.set(1.6, 1.3, 1.6);
    body.add(hoodTip);

    for (const side of [-1, 1]) {
      const shoulder = new THREE.Mesh(hornGeo, trimMat);
      shoulder.position.set(side * 0.3, 0.42, -0.04);
      shoulder.rotation.z = -side * 0.65;
      body.add(shoulder);
    }

    const eyeMat = new THREE.MeshBasicMaterial({ color: spec.boss ? 0xff6a4a : 0xff3a24 });
    const left = new THREE.Mesh(eyeGeo, eyeMat);
    const right = new THREE.Mesh(eyeGeo, eyeMat);
    left.position.set(-0.11, 0.58, 0.25);
    right.position.set(0.11, 0.58, 0.25);
    body.add(left, right);

    const held = weaponMesh(spec.kind);
    body.add(held);

    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(TELL_RADIUS / scale, 0.06, 4, 20, 2 * SWING_ARC).rotateZ(Math.PI / 2 - SWING_ARC),
      new THREE.MeshBasicMaterial({ color: 0xff4455 })
    );
    arc.rotation.x = Math.PI / 2;
    arc.position.set(0, -0.58, 0);
    arc.visible = false;
    mesh.add(arc);

    const rimMat = new THREE.MeshBasicMaterial({ color: 0xff4455, transparent: true, opacity: 0.85 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 6, 20), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.58;
    rim.visible = false;
    mesh.add(rim);

    const pos = new THREE.Vector3(x, 0.66 * scale, z);
    mesh.position.copy(pos);
    const facing = Math.atan2(knight.x - x, knight.z - z);
    mesh.rotation.y = facing;

    const skin = mountEnemy(THREE, spec.boss ? BOSS_SKIN : MELEE_SKINS[spec.kind]);
    skin.model.position.set(x, 0, z);
    skin.model.rotation.y = facing;

    const hits = spec.hits || SWORD_HITS;
    const pips = new THREE.Group();
    const pipMat = new THREE.MeshStandardMaterial({ color: 0xf2d48a, emissive: 0x7a5414, roughness: 0.45, metalness: 0.3 });
    for (let i = 0; i < hits && hits > 1; i++) {
      const pip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), pipMat);
      pip.position.set((i - (hits - 1) / 2) * 0.17, skin.height + 0.2, 0);
      pips.add(pip);
    }
    skin.model.add(pips);

    scene.add(mesh, skin.model);
    spirits.push({
      id: nextId++,
      kind: spec.kind,
      reach: spec.reach,
      boss: !!spec.boss,
      hits,
      radius: skin.radius,
      alive: true,
      dead: false,
      pos,
      vx: 0,
      vz: 0,
      mesh,
      skin,
      body,
      mat,
      held,
      arc,
      rim,
      rimMat,
      facing,
      windup: 0,
      swing: 0,
      stagger: 0,
      hitFlash: 0,
      guarded: 0,
      struck: false,
      pips,
      grow: scale,
      seed: nextId * 1.7,
      dying: 0
    });
  }

  function syncPips(spirit) {
    if (!spirit.pips) return;
    spirit.pips.children.forEach((pip, i) => {
      pip.visible = i < spirit.hits;
    });
  }

  function spawn(wave) {
    for (let i = spirits.length - 1; i >= 0; i--) {
      if (spirits[i].boss) continue;
      scene.remove(spirits[i].mesh, spirits[i].skin.model);
      spirits.splice(i, 1);
    }
    const count = Math.max(0, level.meleePerWave);
    const weapons = level.meleeWeapons;
    for (let i = 0; i < count; i++) {
      const weapon = weapons[(i + wave - 1) % weapons.length];
      makeSpirit({
        kind: weapon.kind,
        reach: weapon.reach,
        angle: spawnAngle(wave, i, count)
      });
    }
  }

  function spawnBoss(spec) {
    makeSpirit({
      kind: spec.kind || "sword",
      reach: spec.reach || 2.8,
      angle: spec.angle == null ? waveDirection(1) : spec.angle,
      radius: spec.radius || 7.2,
      scale: spec.scale || 1.7,
      hits: spec.hits || 3,
      boss: true,
      origin: spec.origin
    });
  }

  function shove(spirit, kx, kz, dist, stagger) {
    const away = Math.atan2(spirit.pos.x - kx, spirit.pos.z - kz);
    const impulse = dist * 5.2;
    spirit.vx = Math.sin(away) * impulse;
    spirit.vz = Math.cos(away) * impulse;
    spirit.windup = 0;
    spirit.swing = 0;
    spirit.stagger = stagger;
    spirit.hitFlash = 0.16;
    spirit.skin.play("hit");
    spirit.arc.visible = false;
    spirit.rim.visible = false;
  }

  function update(dt) {
    elapsed += dt;
    const knight = hooks.knight();
    const speed = level.meleeMoveSpeed;

    for (const spirit of spirits) {
      if (spirit.dying > 0) {
        spirit.dying -= dt;
        const u = Math.max(0, spirit.dying / DISSOLVE_DUR);
        const s = spirit.grow;
        spirit.mesh.scale.set(s * (0.45 + 0.55 * u), s * (0.2 + 0.8 * u), s * (0.45 + 0.55 * u));
        spirit.mesh.position.y = 0.66 * s + (1 - u) * 0.55;
        spirit.mesh.rotation.y += dt * 4.5;
        spirit.mesh.traverse((obj) => {
          if (!obj.material) return;
          obj.material.transparent = true;
          obj.material.opacity = u;
        });
        if (spirit.dying <= 0) spirit.dead = true;
        continue;
      }
      if (!spirit.alive) continue;

      if (spirit.vx * spirit.vx + spirit.vz * spirit.vz > 0.002) {
        spirit.pos.x += spirit.vx * dt;
        spirit.pos.z += spirit.vz * dt;
        const drag = Math.exp(-dt * 8.5);
        spirit.vx *= drag;
        spirit.vz *= drag;
      } else {
        spirit.vx = 0;
        spirit.vz = 0;
      }

      if (spirit.hitFlash > 0) {
        spirit.hitFlash = Math.max(0, spirit.hitFlash - dt);
        const f = spirit.hitFlash / 0.16;
        spirit.mat.emissive.setHex(f > 0.25 ? 0xff6a4a : 0x3a0606);
        spirit.mat.emissiveIntensity = 0.55 + f * 1.6;
        spirit.body.scale.set(1 + f * 0.14, 1 - f * 0.12, 1 + f * 0.14);
      } else {
        spirit.mat.emissive.setHex(0x3a0606);
        spirit.mat.emissiveIntensity = 0.55;
        spirit.body.scale.set(1, 1, 1);
      }

      const hover = Math.sin(elapsed * 3.8 + spirit.seed) * 0.06;
      if (spirit.guarded > 0) spirit.guarded = Math.max(0, spirit.guarded - dt);
      if (spirit.stagger > 0) {
        spirit.moving = false;
        spirit.stagger -= dt;
        spirit.body.rotation.x = -0.22 * (spirit.stagger / 0.45);
        spirit.mesh.position.set(spirit.pos.x, spirit.pos.y + hover, spirit.pos.z);
        spirit.mesh.rotation.y = spirit.facing;
        continue;
      }

      const dx = knight.x - spirit.pos.x;
      const dz = knight.z - spirit.pos.z;
      const dist = Math.hypot(dx, dz) || 1;
      const busy = spirit.windup > 0 || spirit.swing > 0;
      if (!busy) spirit.facing += angDiff(Math.atan2(dx, dz), spirit.facing) * (1 - Math.exp(-dt * TURN_RATE));
      spirit.mesh.rotation.y = spirit.facing;
      spirit.moving = !busy && dist > spirit.reach * 0.92;

      if (spirit.moving) {
        const walk = hooks.steer ? hooks.steer(spirit, dx / dist, dz / dist, knight) : { x: dx / dist, z: dz / dist };
        spirit.pos.x += walk.x * speed * dt;
        spirit.pos.z += walk.z * speed * dt;
        spirit.body.rotation.x = 0.18;
        spirit.body.rotation.z = Math.sin(elapsed * 5.2 + spirit.seed) * 0.08;
      } else if (!busy) {
        spirit.windup = level.meleeWindupSec;
        spirit.struck = false;
      }

      if (spirit.windup > 0) {
        const u = 1 - Math.max(spirit.windup, 0) / level.meleeWindupSec;
        spirit.windup -= dt;
        spirit.held.rotation.y = 0.45 - 1.65 * u;
        spirit.held.rotation.x = -0.45 * u;
        spirit.body.rotation.x = -0.14 * u;
        spirit.body.rotation.z = -0.12 * u;
        spirit.arc.visible = true;
        spirit.rim.visible = true;
        spirit.rimMat.opacity = 0.4 + 0.5 * u;
        if (spirit.windup <= 0) {
          spirit.windup = 0;
          spirit.swing = SWING_DUR;
          spirit.struck = false;
        }
      } else if (spirit.swing > 0) {
        const prev = spirit.swing;
        spirit.swing -= dt;
        const u = 1 - Math.max(spirit.swing, 0) / SWING_DUR;
        spirit.held.rotation.y = -1.2 + 2.55 * u;
        spirit.held.rotation.x = -0.45 + 0.65 * u;
        spirit.body.rotation.x = 0.24 * Math.sin(u * Math.PI);
        spirit.arc.visible = true;
        const mid = SWING_DUR * 0.45;
        if (!spirit.struck && prev > mid && spirit.swing <= mid) {
          spirit.struck = true;
          spirit.skin.scrub("attack", spirit.skin.strike, true);
          const aim = Math.atan2(knight.x - spirit.pos.x, knight.z - spirit.pos.z);
          const gap = Math.hypot(knight.x - spirit.pos.x, knight.z - spirit.pos.z);
          if (gap <= spirit.reach && Math.abs(angDiff(spirit.facing, aim)) <= SWING_ARC) {
            if (hooks.blocks(spirit.pos)) shove(spirit, knight.x, knight.z, level.spiritPushback, level.spiritStaggerSec);
            else if (hooks.onLanded) hooks.onLanded();
          }
        }
        if (spirit.swing <= 0) {
          spirit.swing = 0;
          spirit.stagger = 0.55;
          spirit.arc.visible = false;
          spirit.rim.visible = false;
          spirit.held.rotation.set(0, 0.35, 0);
        }
      } else {
        spirit.arc.visible = false;
        spirit.rim.visible = false;
        spirit.held.rotation.set(0, 0.35, 0);
      }

      spirit.mesh.position.set(spirit.pos.x, spirit.pos.y + hover, spirit.pos.z);
    }

    for (const spirit of spirits) poseSkin(spirit, dt);

    for (let i = spirits.length - 1; i >= 0; i--) {
      if (!spirits[i].dead) continue;
      scene.remove(spirits[i].mesh, spirits[i].skin.model);
      spirits.splice(i, 1);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.life -= dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      sp.vy -= 1.6 * dt;
      sp.mesh.rotation.y += dt * 5;
      const u = Math.max(0, sp.life / sp.maxLife);
      sp.mesh.scale.setScalar(0.4 + u * 1.1);
      sp.mesh.material.opacity = u;
      if (sp.life <= 0) {
        scene.remove(sp.mesh);
        sparks.splice(i, 1);
      }
    }
  }

  function cut() {
    const knight = hooks.knight();
    const yaw = knight.yaw || 0;
    for (const spirit of spirits) {
      if (!spirit.alive) continue;
      const body = 0.62 * (spirit.grow > 1.2 ? 1.4 : 1);
      const struck = level.swordCone
        ? inSwordCone(knight.x, knight.z, yaw, spirit.pos.x, spirit.pos.z, level.swordRange, level.swordCone)
        : arcHitsBody(knight.x, knight.z, yaw, spirit.pos.x, spirit.pos.z, level.swordRange, body, 1.05);
      if (!struck) continue;
      landHit();
      spirit.hits -= 1;
      syncPips(spirit);
      emitParticles(spirit.pos.x, spirit.pos.y + 0.35, spirit.pos.z, 4, 0xfff0b0, 1.6);
      if (spirit.hits > 0) {
        shove(spirit, knight.x, knight.z, 0.52, 0.24);
        continue;
      }
      spirit.alive = false;
      spirit.dying = DISSOLVE_DUR;
      spirit.skin.play(spirit.skin.has("defeat") ? "defeat" : "hit", 0.06);
      spirit.arc.visible = false;
      spirit.rim.visible = false;
      emitParticles(spirit.pos.x, spirit.pos.y + 0.25, spirit.pos.z, 8, 0x8a0c0c, 1.9);
      emitParticles(spirit.pos.x, spirit.pos.y + 0.35, spirit.pos.z, 4, 0xff3a24, 1.3);
    }
  }

  function strikeTime(spirit) {
    const strike = spirit.skin.strike;
    const lead = Math.min(strike, SWING_DUR * 0.55);
    if (spirit.windup > 0) return (strike - lead) * (1 - (spirit.windup / level.meleeWindupSec) ** 3);
    return strike - lead + lead * Math.min(1, (SWING_DUR - spirit.swing) / (SWING_DUR * 0.55));
  }

  function poseSkin(spirit, dt) {
    const skin = spirit.skin;
    spirit.body.visible = !skin.ready;
    skin.model.position.set(spirit.pos.x, 0, spirit.pos.z);
    skin.model.rotation.y = spirit.facing;
    spirit.pips.rotation.y = -spirit.facing;
    if (spirit.dying > 0 || spirit.dead) {
      const u = Math.max(0, spirit.dying / DISSOLVE_DUR);
      skin.model.position.y = (1 - u) * 0.3;
      skin.fade(u);
    } else if (spirit.windup > 0 || (spirit.swing > 0 && !spirit.struck)) skin.scrub("attack", strikeTime(spirit));
    else skin.play(spirit.moving ? "move" : "idle");
    skin.flash(spirit.hitFlash / 0.16);
    skin.tick(dt);
  }

  function clear() {
    for (const spirit of spirits) scene.remove(spirit.mesh, spirit.skin.model);
    spirits.length = 0;
    for (const sp of sparks) scene.remove(sp.mesh);
    sparks.length = 0;
  }

  return {
    spawn,
    spawnBoss,
    update,
    cut,
    clear,
    get spirits() {
      return spirits;
    }
  };
}
