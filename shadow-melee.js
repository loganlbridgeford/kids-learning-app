import { arcHitsBody, SWORD_HITS } from "./sword-hit.js";

const SWING_ARC = 0.7;
const SWING_DUR = 0.32;
const sparks = [];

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
  let nextId = 1;
  const eyeGeo = new THREE.SphereGeometry(0.05, 6, 5);

  function spiritPalette(kind) {
    if (kind === "spear") return { skin: 0x143038, cloth: 0x1d5560, horn: 0xb7fff0, eye: 0x7dfff0 };
    if (kind === "club") return { skin: 0x4a2a18, cloth: 0x8a3e22, horn: 0xf0c56a, eye: 0xffb15a };
    return { skin: 0x3a2458, cloth: 0x6a3488, horn: 0xf0e6ff, eye: 0xff5a7a };
  }

  function spiritLeg(side, leather, steel) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.12, 0, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.16, 3, 6), leather);
    thigh.position.y = -0.14;
    const knee = new THREE.Group();
    knee.position.y = -0.28;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 3, 6), steel);
    shin.position.y = -0.12;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.2), steel);
    foot.position.set(0, -0.26, 0.04);
    knee.add(shin, foot);
    hip.add(thigh, knee);
    hip.userData.knee = knee;
    return hip;
  }

  function buildSpirit(kind) {
    const pal = spiritPalette(kind);
    const mat = new THREE.MeshStandardMaterial({ color: pal.skin, emissive: 0x120818, roughness: 0.86, emissiveIntensity: 0.45 });
    const cloth = new THREE.MeshStandardMaterial({ color: pal.cloth, roughness: 0.9, side: THREE.DoubleSide, emissive: pal.cloth, emissiveIntensity: 0.18 });
    const hornMat = new THREE.MeshStandardMaterial({ color: pal.horn, roughness: 0.4, emissive: pal.horn, emissiveIntensity: 0.25 });
    const leather = new THREE.MeshStandardMaterial({ color: 0x2a1814, roughness: 1 });
    const root = new THREE.Group();
    const legL = spiritLeg(-1, leather, mat);
    const legR = spiritLeg(1, leather, mat);
    legL.position.y = -0.05;
    legR.position.y = -0.05;
    root.add(legL, legR);
    const spine = new THREE.Group();
    root.add(spine);
    const bulky = kind === "club" ? 1.25 : kind === "spear" ? 0.82 : 1;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * bulky, 0.28, 4, 8), mat);
    torso.position.y = 0.22;
    torso.scale.set(1, kind === "spear" ? 1.25 : 1, 0.85);
    spine.add(torso);
    if (kind !== "club") {
      const cloak = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7), cloth);
      cloak.position.set(0, 0.12, -0.16);
      cloak.rotation.x = 0.25;
      spine.add(cloak);
    }
    const head = new THREE.Mesh(new THREE.SphereGeometry(kind === "club" ? 0.2 : 0.16, 10, 8), mat);
    head.position.y = kind === "spear" ? 0.62 : 0.52;
    spine.add(head);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.05, kind === "club" ? 0.22 : 0.16, 5), hornMat);
    hornL.position.set(-0.08, head.position.y + 0.12, 0);
    hornL.rotation.z = 0.5;
    const hornR = hornL.clone();
    hornR.position.x = 0.08;
    hornR.rotation.z = -0.5;
    spine.add(hornL, hornR);
    const eyeMat = new THREE.MeshBasicMaterial({ color: pal.eye });
    const left = new THREE.Mesh(eyeGeo, eyeMat);
    const right = new THREE.Mesh(eyeGeo, eyeMat);
    left.position.set(-0.06, head.position.y + 0.02, 0.13);
    right.position.set(0.06, head.position.y + 0.02, 0.13);
    if (kind === "spear") right.visible = false;
    spine.add(left, right);
    const arm = new THREE.Group();
    arm.position.set(0.24 * bulky, 0.28, 0.04);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.12, 3, 6), mat);
    upper.position.y = -0.1;
    upper.rotation.z = -0.4;
    arm.add(upper);
    spine.add(arm);
    root.userData.rig = { legL, legR, arm, spine, cloak: spine.children.find((c) => c.geometry && c.geometry.type === "PlaneGeometry") };
    return { root, mat };
  }

  function waveDirection(w) {
    const start = level.waveStartDeg * Math.PI / 180;
    return start + (w - 1) * level.waveRotateDeg * Math.PI / 180;
  }

  function spawnAngle(wave, slot, count) {
    const center = waveDirection(wave);
    const arc = level.waveArcDeg * Math.PI / 180;
    if (count <= 1) return center;
    const placed = endpointSlot(slot, count);
    return center - arc / 2 + placed * (arc / (count - 1));
  }

  function weaponMesh(kind) {
    const g = new THREE.Group();
    if (kind === "spear") {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 5), new THREE.MeshBasicMaterial({ color: 0xcbb89a }));
      shaft.rotation.x = Math.PI / 2;
      shaft.position.z = 0.62;
      g.add(shaft);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 6), new THREE.MeshBasicMaterial({ color: 0xf7f1e4 }));
      tip.rotation.x = Math.PI / 2;
      tip.position.z = 1.32;
      g.add(tip);
    } else if (kind === "club") {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.46, 5), new THREE.MeshBasicMaterial({ color: 0x5c3a24 }));
      handle.rotation.x = Math.PI / 2;
      handle.position.z = 0.28;
      g.add(handle);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), new THREE.MeshBasicMaterial({ color: 0x7a4e32 }));
      head.scale.set(0.85, 0.85, 1.25);
      head.position.z = 0.66;
      g.add(head);
    } else {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.18), new THREE.MeshBasicMaterial({ color: 0x6b442c }));
      grip.position.z = 0.12;
      g.add(grip);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xd7b56a }));
      cross.position.z = 0.24;
      g.add(cross);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.78), new THREE.MeshBasicMaterial({ color: 0xf7f1e4 }));
      blade.position.z = 0.66;
      g.add(blade);
    }
    g.position.set(0.34, 0.12, 0.2);
    return g;
  }

  function makeSpirit(spec) {
    const knight = hooks.knight();
    const origin = spec.origin || hooks.origin();
    const angle = spec.angle;
    const radius = spec.radius || 6.2;
    const x = origin.x + Math.sin(angle) * radius;
    const z = origin.z + Math.cos(angle) * radius;
    const built = buildSpirit(spec.kind);
    const mat = built.mat;
    const mesh = built.root;
    const scale = spec.scale || 1;
    mesh.scale.set(scale, scale, scale);
    const held = weaponMesh(spec.kind);
    const arm = mesh.userData.rig.arm;
    held.position.set(0.05, -0.28, 0.12);
    arm.add(held);
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(Math.max(1.2, spec.reach), 0.08, 4, 20, 1.8),
      new THREE.MeshBasicMaterial({ color: 0xff4455 })
    );
    arc.rotation.x = Math.PI / 2;
    arc.position.set(0, 0.02, 0.2);
    arc.visible = false;
    arc.userData.gameplay = true;
    mesh.add(arc);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xff4455, transparent: true, opacity: 0.85 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 6, 20), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    rim.visible = false;
    rim.userData.gameplay = true;
    mesh.add(rim);
    const pos = new THREE.Vector3(x, 0, z);
    mesh.position.copy(pos);
    const facing = Math.atan2(knight.x - x, knight.z - z);
    mesh.rotation.y = facing;
    const hits = spec.hits || (spec.kind === "sword" ? SWORD_HITS : 1);
    const pips = new THREE.Group();
    if (spec.kind === "sword") {
      for (let i = 0; i < hits; i++) {
        const pip = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.08, 0.08),
          new THREE.MeshBasicMaterial({ color: 0xf2d48a })
        );
        pip.position.set((i - (hits - 1) / 2) * 0.14, 1.2, 0.1);
        pips.add(pip);
      }
      mesh.add(pips);
      pips.userData.gameplay = true;
    }
    if (hooks.dressSpirit) hooks.dressSpirit(mesh, spec.kind);
    scene.add(mesh);
    spirits.push({
      id: nextId++,
      kind: spec.kind,
      reach: spec.reach,
      boss: !!spec.boss,
      hits,
      alive: true,
      pos,
      mesh,
      mat,
      held,
      arc,
      rim,
      rimMat,
      facing,
      windup: 0,
      swing: 0,
      stagger: 0,
      guarded: 0,
      struck: false,
      pips
    });
  }

  function syncPips(spirit) {
    if (!spirit.pips) return;
    spirit.pips.children.forEach((pip, i) => {
      pip.visible = i < spirit.hits;
    });
  }

  function burst(x, z) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 6, 5),
      new THREE.MeshBasicMaterial({ color: 0xfff1c2 })
    );
    mesh.position.set(x, 1.15, z);
    scene.add(mesh);
    sparks.push({ mesh, life: 0.28 });
  }

  function spawn(wave) {
    for (let i = spirits.length - 1; i >= 0; i--) {
      if (spirits[i].boss) continue;
      scene.remove(spirits[i].mesh);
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
    spirit.pos.x += Math.sin(away) * dist;
    spirit.pos.z += Math.cos(away) * dist;
    spirit.windup = 0;
    spirit.swing = 0;
    spirit.stagger = stagger;
    spirit.arc.visible = false;
    spirit.rim.visible = false;
    spirit.mat.emissive.setHex(0x120818);
    spirit.mat.emissiveIntensity = 0.45;
  }

  function poseSpirit(spirit, stepping) {
    const rig = spirit.mesh.userData.rig;
    if (!rig) return;
    const phase = performance.now() / 280 + spirit.id;
    const step = stepping ? Math.sin(phase) : Math.sin(phase * 0.35) * 0.12;
    rig.legL.rotation.x = step * 0.75;
    rig.legR.rotation.x = -step * 0.75;
    rig.legL.userData.knee.rotation.x = Math.max(0, -step) * 0.9;
    rig.legR.userData.knee.rotation.x = Math.max(0, step) * 0.9;
    const wind = spirit.windup > 0 ? 1 - spirit.windup / Math.max(0.2, level.meleeWindupSec) : 0;
    const swing = spirit.swing > 0 ? 1 - spirit.swing / SWING_DUR : 0;
    if (wind > 0) rig.arm.rotation.x = -0.35 - wind * 1.15;
    else if (swing > 0) rig.arm.rotation.x = -1.5 + Math.sin(Math.min(1, swing) * Math.PI) * 1.7;
    else rig.arm.rotation.x = 0.15 - step * 0.35;
    rig.spine.rotation.x = spirit.stagger > 0 ? 0.5 : Math.sin(phase * 0.4) * 0.04;
    rig.spine.position.y = stepping ? Math.abs(step) * 0.04 : Math.sin(phase * 0.4) * 0.015;
    if (rig.cloak) rig.cloak.rotation.x = 0.25 + (stepping ? step * 0.2 : Math.sin(phase * 0.3) * 0.08);
  }

  function update(dt) {
    const knight = hooks.knight();
    const speed = level.meleeMoveSpeed;
    for (let i = spirits.length - 1; i >= 0; i--) {
      const spirit = spirits[i];
      if (spirit.alive || spirit.fade == null) continue;
      spirit.fade -= dt;
      const dying = spirit.mesh.userData.actor;
      if (dying) dying.tick(dt);
      spirit.mesh.position.y -= dt * 1.7;
      if (spirit.fade <= 0) {
        scene.remove(spirit.mesh);
        spirits.splice(i, 1);
      }
    }
    for (const spirit of spirits) {
      if (!spirit.alive) continue;
      if (spirit.guarded > 0) spirit.guarded = Math.max(0, spirit.guarded - dt);
      if (spirit.stagger > 0) {
        spirit.stagger -= dt;
        poseSpirit(spirit, false);
        spirit.mesh.position.copy(spirit.pos);
        spirit.mesh.rotation.y = spirit.facing;
        continue;
      }
      const dx = knight.x - spirit.pos.x;
      const dz = knight.z - spirit.pos.z;
      const dist = Math.hypot(dx, dz) || 1;
      const busy = spirit.windup > 0 || spirit.swing > 0;
      if (!busy) spirit.facing = Math.atan2(dx, dz);
      spirit.mesh.rotation.y = spirit.facing;
      if (!busy && dist > spirit.reach * 0.92) {
        spirit.pos.x += (dx / dist) * speed * dt;
        spirit.pos.z += (dz / dist) * speed * dt;
      } else if (!busy) {
        spirit.windup = level.meleeWindupSec;
        spirit.struck = false;
      }
      if (spirit.windup > 0) {
        const u = 1 - Math.max(spirit.windup, 0) / level.meleeWindupSec;
        spirit.windup -= dt;
        spirit.held.rotation.y = 0.45 + (-1.2 - 0.45) * u;
        spirit.arc.visible = true;
        spirit.rim.visible = true;
        spirit.rimMat.opacity = 0.4 + 0.5 * u;
        spirit.mat.emissive.setHex(0x120818);
        spirit.mat.emissiveIntensity = 0.45;
        if (spirit.windup <= 0) {
          spirit.windup = 0;
          spirit.swing = SWING_DUR;
          spirit.struck = false;
        }
      }
      if (spirit.swing > 0) {
        const prev = spirit.swing;
        spirit.swing -= dt;
        const u = 1 - Math.max(spirit.swing, 0) / SWING_DUR;
        spirit.held.rotation.y = -1.2 + 2.35 * u;
        spirit.arc.visible = true;
        const mid = SWING_DUR * 0.45;
        if (!spirit.struck && prev > mid && spirit.swing <= mid) {
          spirit.struck = true;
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
          spirit.mat.emissive.setHex(0x120818);
          spirit.mat.emissiveIntensity = 0.45;
          spirit.held.rotation.y = 0.35;
        }
      } else if (spirit.windup <= 0) {
        spirit.arc.visible = false;
        spirit.rim.visible = false;
        spirit.held.rotation.y = 0.35;
      }
      poseSpirit(spirit, !busy && dist > spirit.reach * 0.92);
      const actor = spirit.mesh.userData.actor;
      if (actor) {
        const stepping = !busy && dist > spirit.reach * 0.92;
        const clip = spirit.stagger > 0 ? "Hit_A" : (spirit.swing > 0 || spirit.windup > 0) ? "1H_Melee_Attack_Slice_Horizontal" : stepping ? "Walking_A" : "Idle";
        actor.play(clip, 0.12);
        actor.tick(dt);
      }
      spirit.mesh.position.copy(spirit.pos);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].life -= dt;
      sparks[i].mesh.scale.setScalar(1 + (0.28 - sparks[i].life) * 3);
      if (sparks[i].life <= 0) {
        scene.remove(sparks[i].mesh);
        sparks.splice(i, 1);
      }
    }
  }

  function cut() {
    const knight = hooks.knight();
    const yaw = knight.yaw || 0;
    for (const spirit of spirits) {
      if (!spirit.alive) continue;
      const body = 0.62 * (spirit.mesh.scale.x > 1.2 ? 1.4 : 1);
      if (!arcHitsBody(knight.x, knight.z, yaw, spirit.pos.x, spirit.pos.z, level.swordRange, body, 1.05)) continue;
      spirit.hits -= 1;
      syncPips(spirit);
      burst(spirit.pos.x, spirit.pos.z);
      if (spirit.hits > 0) {
        shove(spirit, knight.x, knight.z, 0.32, 0.22);
        continue;
      }
      spirit.alive = false;
      spirit.fade = 0.62;
      const dying = spirit.mesh.userData.actor;
      if (dying) dying.play("Death_A", 0.08);
    }
  }

  function clear() {
    for (const spirit of spirits) scene.remove(spirit.mesh);
    spirits.length = 0;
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
