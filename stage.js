import { loadGltf, createActor, PACK } from "./pack.js";

export function hideMeshes(root) {
  root.traverse((obj) => { if (obj.isMesh) obj.visible = false; });
}

export async function loadPack(keys) {
  const rows = await Promise.all(keys.map(async (key) => [key, await loadGltf(PACK[key])]));
  return Object.fromEntries(rows);
}

export function graft(THREE, root, gltf, scale, y) {
  hideMeshes(root);
  const actor = createActor(THREE, gltf, { scale, y: y || 0 });
  root.add(actor.model);
  root.userData.actor = actor;
  return actor;
}

export function place(gltf, parent, x, y, z, scale, yaw) {
  const model = gltf.scene.clone(true);
  model.position.set(x, y, z);
  model.scale.setScalar(scale);
  model.rotation.y = yaw || 0;
  model.traverse((obj) => { if (obj.isMesh) obj.frustumCulled = false; });
  parent.add(model);
  return model;
}

export function drive(actor, clip, dt, fade) {
  if (!actor) return;
  actor.play(clip, fade == null ? 0.16 : fade);
  actor.tick(dt || 0.016);
}

export function driveKnight(knight, dt, state) {
  const actor = knight.userData.actor;
  if (!actor) return;
  const now = performance.now();
  if (state.hp < (knight.userData.hpShown ?? state.hp)) knight.userData.hitUntil = now + 420;
  knight.userData.hpShown = state.hp;
  let clip = "Idle";
  if (state.down) clip = "Death_A";
  else if (now < (knight.userData.hitUntil || 0)) clip = "Hit_A";
  else if (state.block) clip = "Blocking";
  else if (now < (knight.userData.swingingUntil || 0)) clip = "1H_Melee_Attack_Slice_Horizontal";
  else if (state.move) clip = "Walking_A";
  drive(actor, clip, dt, 0.1);
}

export function makeSpiritDress(THREE, getPack) {
  const pending = [];
  function apply(mesh, kind) {
    const pack = getPack();
    if (!pack) {
      pending.push([mesh, kind]);
      return;
    }
    mesh.traverse((obj) => {
      if (!obj.isMesh) return;
      let node = obj;
      let keep = false;
      while (node) {
        if (node.userData && node.userData.gameplay) { keep = true; break; }
        node = node.parent;
      }
      if (!keep) obj.visible = false;
    });
    const key = kind === "club" ? "skeleton-mage" : "skeleton";
    const actor = createActor(THREE, pack[key], { scale: kind === "club" ? 0.64 : 0.54, y: 0 });
    mesh.add(actor.model);
    mesh.userData.actor = actor;
  }
  return {
    dress(mesh, kind) { apply(mesh, kind); },
    flush() {
      if (!getPack()) return;
      const queued = pending.splice(0, pending.length);
      for (const [mesh, kind] of queued) apply(mesh, kind);
    }
  };
}

export function glow(actor, hex) {
  actor.model.traverse((obj) => {
    if (!obj.isMesh || !obj.material || Array.isArray(obj.material) || !obj.material.emissive) return;
    const material = obj.material.clone();
    material.emissive = material.emissive.clone();
    material.emissive.setHex(hex);
    material.emissiveIntensity = 0.62;
    obj.material = material;
  });
}

export function pushCircle(pos, x, z, r) {
  const dx = pos.x - x;
  const dz = pos.z - z;
  const dist = Math.hypot(dx, dz);
  if (dist >= r) return false;
  if (dist < 1e-5) {
    pos.z -= r;
    return true;
  }
  const push = (r - dist) / dist;
  pos.x += dx * push;
  pos.z += dz * push;
  return true;
}

export function pushBox(pos, box, pad) {
  const gap = pad || 0.06;
  if (pos.x <= box.minX || pos.x >= box.maxX || pos.z <= box.minZ || pos.z >= box.maxZ) return false;
  const left = pos.x - box.minX;
  const right = box.maxX - pos.x;
  const near = pos.z - box.minZ;
  const far = box.maxZ - pos.z;
  const min = Math.min(left, right, near, far);
  if (min === left) pos.x = box.minX - gap;
  else if (min === right) pos.x = box.maxX + gap;
  else if (min === near) pos.z = box.minZ - gap;
  else pos.z = box.maxZ + gap;
  return true;
}

export function sinkDead(list, dt, scene) {
  for (let i = list.length - 1; i >= 0; i--) {
    const item = list[i];
    if (item.alive) continue;
    item.fade = (item.fade == null ? 0.4 : item.fade) - dt;
    item.mesh.position.y -= dt * 2.2;
    const next = Math.max(0.04, item.mesh.scale.x * (1 - dt * 1.7));
    item.mesh.scale.setScalar(next);
    if (item.fade <= 0) {
      scene.remove(item.mesh);
      list.splice(i, 1);
    }
  }
}

function smooth(u) {
  return u * u * (3 - 2 * u);
}

export function mixKeys(keys, t) {
  if (!keys.length) return null;
  if (t <= keys[0][0]) return keys[0];
  const tail = keys[keys.length - 1];
  if (t >= tail[0]) return tail;
  let a = keys[0];
  let b = tail;
  for (let i = 0; i < keys.length - 1; i++) {
    if (t >= keys[i][0] && t <= keys[i + 1][0]) {
      a = keys[i];
      b = keys[i + 1];
      break;
    }
  }
  const u = smooth((t - a[0]) / ((b[0] - a[0]) || 1));
  const out = [t];
  for (let i = 1; i < a.length; i++) {
    const av = a[i];
    const bv = b[i];
    out.push(typeof av === "number" && typeof bv === "number" ? av + (bv - av) * u : (u < 0.5 ? av : bv));
  }
  return out;
}

export function aimRig(camera, keys, t) {
  const key = mixKeys(keys, t);
  if (!key) return;
  camera.position.set(key[1], key[2], key[3]);
  camera.lookAt(key[4], key[5], key[6]);
}

export function moveRig(obj, keys, t, dt) {
  const key = mixKeys(keys, t);
  if (!key) return;
  obj.position.x = key[1];
  obj.position.z = key[2];
  obj.rotation.y = key[3];
  if (key[4]) drive(obj.userData.actor, key[4], dt, 0.18);
}
