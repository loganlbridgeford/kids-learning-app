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
  const bodyGeo = new THREE.SphereGeometry(0.48, 8, 6);
  const eyeGeo = new THREE.SphereGeometry(0.05, 6, 5);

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
    const mat = new THREE.MeshStandardMaterial({ color: 0x140c18, emissive: 0x120818, roughness: 1, emissiveIntensity: 0.45 });
    const mesh = new THREE.Mesh(bodyGeo, mat);
    const scale = spec.scale || 1;
    mesh.scale.set(0.86 * scale, 1.42 * scale, 0.86 * scale);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe2b15a });
    const left = new THREE.Mesh(eyeGeo, eyeMat);
    const right = new THREE.Mesh(eyeGeo, eyeMat);
    left.position.set(-0.16, 0.18, 0.46);
    right.position.set(0.16, 0.18, 0.46);
    mesh.add(left);
    mesh.add(right);
    const held = weaponMesh(spec.kind);
    mesh.add(held);
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(Math.max(1.2, spec.reach), 0.08, 4, 20, 1.8),
      new THREE.MeshBasicMaterial({ color: 0xff4455 })
    );
    arc.rotation.x = Math.PI / 2;
    arc.position.set(0, 0.02, 0.2);
    arc.visible = false;
    mesh.add(arc);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xff4455, transparent: true, opacity: 0.85 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 6, 20), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    rim.visible = false;
    mesh.add(rim);
    const pos = new THREE.Vector3(x, 0.78, z);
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
    }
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
      pips,
      grow: scale,
      dying: 0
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

  function update(dt) {
    const knight = hooks.knight();
    const speed = level.meleeMoveSpeed;
    for (const spirit of spirits) {
      if (spirit.dying > 0) {
        spirit.dying -= dt;
        const u = Math.max(0, spirit.dying / 0.32);
        const s = spirit.grow;
        spirit.mesh.scale.set(0.86 * s * (0.65 + 0.35 * u), 1.42 * s * Math.max(0.08, u), 0.86 * s * (0.65 + 0.35 * u));
        spirit.mesh.position.y = 0.2 + 0.58 * u;
        spirit.mesh.traverse((obj) => {
          if (!obj.material) return;
          obj.material.transparent = true;
          obj.material.opacity = u;
        });
        if (spirit.dying <= 0) spirit.dead = true;
        continue;
      }
      if (!spirit.alive) continue;
      if (spirit.guarded > 0) spirit.guarded = Math.max(0, spirit.guarded - dt);
      if (spirit.stagger > 0) {
        spirit.stagger -= dt;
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
      spirit.mesh.position.copy(spirit.pos);
    }
    for (let i = spirits.length - 1; i >= 0; i--) {
      if (!spirits[i].dead) continue;
      scene.remove(spirits[i].mesh);
      spirits.splice(i, 1);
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
      spirit.dying = 0.32;
      spirit.arc.visible = false;
      spirit.rim.visible = false;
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
