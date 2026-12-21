export const CYCLE = 1.15;
const LIFT_END = 0.58;
const HOLD_END = 0.7;
const STRIKE_END = 0.82;
const GRIP = [-0.16, 0.52, 0.242];
const REACH = 0.493;
const FACE = 0.092;
const BUTT = 0.1;
const BENCH_TOP = 0.87;
const REST = [0, 1.02];
const ELBOW = 1.0;
const BLEND_RATE = 10;

const smooth = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;
const clamp = (u, lo, hi) => Math.min(hi, Math.max(lo, u));

function hammerLift(t) {
  const u = (((t % CYCLE) + CYCLE) % CYCLE) / CYCLE;
  if (u < LIFT_END) return smooth(u / LIFT_END);
  if (u < HOLD_END) return 1 + 0.04 * Math.sin((Math.PI * (u - LIFT_END)) / (HOLD_END - LIFT_END));
  if (u < STRIKE_END) return 1 - Math.pow((u - HOLD_END) / (STRIKE_END - HOLD_END), 2.2);
  return 0.06 * Math.sin((Math.PI * (u - STRIKE_END)) / (1 - STRIKE_END));
}

const strikes = (t) => Math.floor(t / CYCLE - STRIKE_END);

// The robe is overlapping cloth panels whose auto-weights and normals jump from panel to panel,
// so the clips pull the panels apart and the light picks out every jagged edge. Diffusing weights
// and outward normals over everything within `reach` makes overlapping panels move and shade as one,
// and Taubin-smoothing each open hem along itself files its sawtooth edge flat without shrinking it.
export function smoothCloth(skinned, { reach = 0.04, passes = 6, shade = false } = {}) {
  const { position, normal, skinIndex, skinWeight } = skinned.geometry.attributes;
  const n = position.count;
  const bones = skinned.skeleton.bones.length;
  const cell = (v, d = [0, 0, 0]) => [position.getX(v), position.getY(v), position.getZ(v)].map((c, i) => Math.floor(c / reach) + d[i]).join();
  const grid = new Map();
  for (let v = 0; v < n; v++) grid.set(cell(v), [...(grid.get(cell(v)) || []), v]);
  const offsets = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => [x, y, z])));
  const dist = (a, b) => Math.hypot(position.getX(a) - position.getX(b), position.getY(a) - position.getY(b), position.getZ(a) - position.getZ(b));
  const near = Array.from({ length: n }, (_, v) => offsets.flatMap((d) => grid.get(cell(v, d)) || []).filter((u) => dist(u, v) < reach));
  let w = new Float32Array(n * bones);
  for (let v = 0; v < n; v++) for (let j = 0; j < 4; j++) w[v * bones + skinIndex.getComponent(v, j)] += skinWeight.getComponent(v, j);
  for (let p = 0; p < passes; p++) {
    const next = new Float32Array(n * bones);
    for (let v = 0; v < n; v++) for (const u of near[v]) for (let b = 0; b < bones; b++) next[v * bones + b] += w[u * bones + b] / near[v].length;
    w = next;
  }
  for (let v = 0; v < n; v++) {
    const row = w.subarray(v * bones, v * bones + bones);
    const top = [...row.keys()].sort((a, b) => row[b] - row[a]).slice(0, 4);
    const sum = top.reduce((s, b) => s + row[b], 0);
    top.forEach((b, j) => {
      skinIndex.setComponent(v, j, b);
      skinWeight.setComponent(v, j, row[b] / sum);
    });
  }
  skinIndex.needsUpdate = true;
  skinWeight.needsUpdate = true;
  if (!shade) return;
  const weld = new Map();
  const id = Array.from({ length: n }, (_, v) => {
    const key = [position.getX(v), position.getY(v), position.getZ(v)].map((c) => c.toFixed(4)).join();
    return weld.has(key) ? weld.get(key) : weld.set(key, weld.size).get(key);
  });
  const edges = new Map();
  const index = skinned.geometry.index.array;
  for (let i = 0; i < index.length; i++) {
    const a = id[index[i]], b = id[index[i - (i % 3) + (((i % 3) + 1) % 3)]];
    const key = Math.min(a, b) + "_" + Math.max(a, b);
    edges.set(key, (edges.get(key) || 0) + 1);
  }
  const hem = Array.from({ length: weld.size }, () => []);
  for (const [key, count] of edges) if (count === 1) { const [a, b] = key.split("_").map(Number); hem[a].push(b); hem[b].push(a); }
  const at = new Float32Array(weld.size * 3);
  for (let v = 0; v < n; v++) for (let i = 0; i < 3; i++) at[id[v] * 3 + i] = position.getComponent(v, i);
  for (let p = 0; p < 16; p++) {
    const next = at.slice();
    const k = p % 2 ? -0.53 : 0.5;
    hem.forEach((list, u) => { if (list.length === 2) for (let i = 0; i < 3; i++) next[u * 3 + i] += k * (0.5 * (at[list[0] * 3 + i] + at[list[1] * 3 + i]) - at[u * 3 + i]); });
    at.set(next);
  }
  for (let v = 0; v < n; v++) position.setXYZ(v, at[id[v] * 3], at[id[v] * 3 + 1], at[id[v] * 3 + 2]);
  position.needsUpdate = true;
  const out = (v) => Math.sign(normal.getX(v) * position.getX(v) + normal.getZ(v) * position.getZ(v)) || 1;
  const smoothed = near.map((list) => list.reduce((s, u) => s.map((c, i) => c + out(u) * normal.getComponent(u, i)), [0, 0, 0]));
  smoothed.forEach(([x, y, z], v) => { const l = Math.hypot(x, y, z) || 1; normal.setXYZ(v, x / l, y / l, z / l); });
  normal.needsUpdate = true;
}

function innerRadius(position, low, high, sides, rows) {
  const radius = new Float32Array(sides * rows).fill(Infinity);
  const bin = (x, y, z) => {
    const row = Math.round(((y - low) / (high - low)) * (rows - 1));
    const side = Math.round(((Math.atan2(x, z) / Math.PI + 1) / 2) * sides) % sides;
    return row < 0 || row >= rows ? -1 : row * sides + side;
  };
  for (let v = 0; v < position.count; v++) {
    const x = position.getX(v), z = position.getZ(v), r = Math.hypot(x, z), at = bin(x, position.getY(v), z);
    if (at >= 0 && r > 0.05) radius[at] = Math.min(radius[at], r);
  }
  return { radius, bin };
}

// The robe is open cloth panels with no body inside, so every gap between panels shows the
// world behind Noah. A closed lining just inside the innermost panel, skinned like the nearest
// robe vertex, turns those gaps into cloth. The hood's back pokes out through the shawl in
// shawl-tan stripes, so it is tucked under the shawl and samples plain robe cloth instead.
export function lineRobe(THREE, robe, shawl, { color, low = 0.12, high = 1.3, hood = 1.12, sides = 48, rows = 40, inset = 0.012 }) {
  const { position, skinIndex, skinWeight } = robe.geometry.attributes;
  const under = innerRadius(shawl.geometry.attributes.position, 1.2, 1.38, sides, 12);
  for (let v = 0; v < position.count; v++) {
    const x = position.getX(v), z = position.getZ(v), at = under.bin(x, position.getY(v), z);
    const r = Math.hypot(x, z), cap = at < 0 ? Infinity : under.radius[at] - 2 * inset;
    if (r > cap) position.setXYZ(v, (x * cap) / r, position.getY(v), (z * cap) / r);
  }
  position.needsUpdate = true;
  const { radius, bin } = innerRadius(position, low, high, sides, rows);
  for (let pass = 0; pass < sides; pass++) {
    for (let i = 0; i < radius.length; i++) {
      if (radius[i] !== Infinity) continue;
      const row = i - (i % sides), side = i % sides;
      const near = [radius[row + ((side + 1) % sides)], radius[row + ((side + sides - 1) % sides)], radius[i - sides], radius[i + sides]];
      const known = near.filter((r) => r !== undefined && r !== Infinity);
      if (known.length) radius[i] = Math.min(...known);
    }
  }
  const lining = new THREE.CylinderGeometry(1, 1, 1, sides, rows - 1, true);
  const p = lining.attributes.position;
  const index = new Uint16Array(p.count * 4);
  const weight = new Float32Array(p.count * 4);
  for (let v = 0; v < p.count; v++) {
    const y = low + (p.getY(v) + 0.5) * (high - low);
    const a = Math.atan2(p.getX(v), p.getZ(v));
    const r = radius[bin(Math.sin(a), y, Math.cos(a))] - inset;
    p.setXYZ(v, Math.sin(a) * r, y, Math.cos(a) * r);
    let best = 0, d = Infinity;
    for (let u = 0; u < position.count; u++) {
      const e = (position.getX(u) - p.getX(v)) ** 2 + (position.getY(u) - y) ** 2 + (position.getZ(u) - p.getZ(v)) ** 2;
      if (e < d) [best, d] = [u, e];
    }
    for (let j = 0; j < 4; j++) [index[v * 4 + j], weight[v * 4 + j]] = [skinIndex.getComponent(best, j), skinWeight.getComponent(best, j)];
  }
  lining.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(index, 4));
  lining.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weight, 4));
  lining.computeVertexNormals();
  const mesh = new THREE.SkinnedMesh(lining, new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide }));
  mesh.name = robe.name + "_lining";
  const uv = robe.geometry.attributes.uv;
  let cloth = 0;
  for (let v = 0; v < position.count; v++) if (Math.abs(position.getY(v) - 0.9) < 0.05 && position.getZ(v) < position.getZ(cloth)) cloth = v;
  for (let v = 0; v < position.count; v++) if (position.getY(v) > hood && position.getZ(v) < 0) uv.setXY(v, uv.getX(cloth), uv.getY(cloth));
  uv.needsUpdate = true;
  robe.parent.add(mesh);
  mesh.bind(robe.skeleton, robe.bindMatrix);
  return mesh;
}

// Noah's hands are one welded, clasped mesh, so he swings two-handed: both forearms turn about the
// elbow line, which keeps the clasp rigid. The shawl is skinned to the upper arms, so they stay put.
// `home` is his model frame at the bench, where the mallet rests whenever he is not hammering.
// "finish" lands the stroke in progress and lets go of the mallet there, so it never leaves the
// bench in his hands while the next clip moves them.
export function createHammerArm(THREE, model, home) {
  const bones = {};
  let mesh = null;
  let hands = null;
  model.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
    if (o.isSkinnedMesh && o.name === "noah_mallet") mesh = o;
    if (o.isSkinnedMesh && o.name === "daniel_hands") hands = o;
  });
  const mallet = bones.Mallet;
  const meshToBone = new THREE.Matrix4();
  if (mesh) meshToBone.multiplyMatrices(mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(mallet)], mesh.bindMatrix).invert();
  const fore = [bones.LowerArmL, bones.LowerArmR];
  const driven = [bones.Spine, ...fore];
  const base = driven.map(() => new THREE.Quaternion());
  const wrote = driven.map(() => new THREE.Quaternion(NaN));
  const frameQ = new THREE.Quaternion();
  const frameInv = new THREE.Matrix4();
  const V = Array.from({ length: 10 }, () => new THREE.Vector3());
  const Q = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
  const grip = new THREE.Matrix4();
  const held = new THREE.Matrix4();
  const rest = new THREE.Matrix4();
  const out = new THREE.Matrix4();
  const contact = new THREE.Vector3();
  let armW = 0;
  let start = 0;
  let last = 0;
  let hammering = false;
  let gripped = false;
  let placed = false;

  const dir = (x, y, z, o) => o.set(x, y, z).applyQuaternion(frameQ).normalize();
  const planeDir = (phi, o) => dir(0, Math.sin(phi), Math.cos(phi), o);

  function turn(pair, angle) {
    const axis = V[2].subVectors(pair[1].getWorldPosition(V[1]), pair[0].getWorldPosition(V[0])).normalize();
    Q[0].setFromAxisAngle(axis, angle);
    for (const bone of pair) {
      const world = bone.getWorldQuaternion(Q[1]).premultiply(Q[0]);
      bone.quaternion.copy(bone.parent.getWorldQuaternion(Q[2]).invert().multiply(world));
    }
    bones.Spine.updateMatrixWorld(true);
  }

  function lean(angle) {
    const spine = bones.Spine;
    Q[0].setFromAxisAngle(dir(1, 0, 0, V[0]), angle).multiply(spine.getWorldQuaternion(Q[1]));
    spine.quaternion.copy(spine.parent.getWorldQuaternion(Q[2]).invert().multiply(Q[0]));
    spine.updateMatrixWorld(true);
  }

  function meshAt(at, handle, face, o) {
    const x = V[7].copy(face).addScaledVector(handle, -face.dot(handle)).normalize();
    o.makeBasis(x, handle, V[8].crossVectors(x, handle));
    const g = V[9].set(GRIP[0], GRIP[1], GRIP[2]).applyMatrix4(o);
    return o.setPosition(at.x - g.x, at.y - g.y, at.z - g.z);
  }

  function clasp(o) {
    o.set(0, 0, 0);
    const n = hands.geometry.attributes.position.count;
    let k = 0;
    for (let i = 0; i < n; i += 7, k++) o.add(hands.getVertexPosition(i, V[6]).applyMatrix4(hands.matrixWorld));
    return o.multiplyScalar(1 / k);
  }

  const tilt = Math.asin((FACE - 0.018) / (REACH + BUTT));
  frameQ.setFromRotationMatrix(home);
  const restHandle = planeDir(tilt, new THREE.Vector3());
  const restAt = new THREE.Vector3(REST[0], BENCH_TOP + FACE * Math.cos(tilt), REST[1]).applyMatrix4(home).addScaledVector(restHandle, -REACH);
  meshAt(restAt, restHandle, planeDir(tilt - Math.PI / 2, new THREE.Vector3()), rest);

  return {
    pose(mode, t, dt) {
      if (!mesh) return null;
      const struck = hammering && strikes(t - start) > strikes(last - start);
      const on = mode === "hammer" || (mode === "finish" && hammering && !struck);
      if (on && !hammering) {
        start = t;
        gripped = placed = false;
      }
      if (hammering && !on) placed = struck;
      hammering = on;
      last = t;
      armW += ((on ? 1 : 0) - armW) * (1 - Math.exp(-BLEND_RATE * Math.max(0, dt)));
      driven.forEach((b, i) => base[i].copy(b.quaternion.equals(wrote[i]) ? base[i] : b.quaternion));
      driven.forEach((b, i) => b.quaternion.copy(base[i]));
      out.copy(rest);
      if (armW > 0.001) {
        model.updateMatrixWorld(true);
        model.getWorldQuaternion(frameQ);
        frameInv.copy(model.matrixWorld).invert();
        const lift = on ? hammerLift(t - start) : 0;
        lean(0.04 + 0.06 * (1 - lift));
        if (!gripped) {
          const at = clasp(V[3]);
          const a = Math.asin(clamp((BENCH_TOP + FACE - V[4].copy(at).applyMatrix4(frameInv).y) / REACH, -1, 1));
          meshAt(at, planeDir(a, V[4]), planeDir(a - Math.PI / 2, V[5]), held);
          grip.copy(bones.HandR.matrixWorld).invert().multiply(held);
          gripped = true;
        }
        turn(fore, ELBOW * lift);
        driven.forEach((b, i) => b.quaternion.copy(Q[0].copy(base[i]).slerp(b.quaternion, armW)));
        bones.Spine.updateMatrixWorld(true);
        if (!placed || struck) held.multiplyMatrices(bones.HandR.matrixWorld, grip);
        if (struck) contact.set(GRIP[0], GRIP[1] + REACH, GRIP[2]).applyMatrix4(held).setY(BENCH_TOP);
        const w = smooth(clamp((armW - 0.3) / 0.7, 0, 1));
        held.decompose(V[4], Q[0], V[6]);
        rest.decompose(V[5], Q[1], V[6]);
        out.compose(V[5].lerp(V[4], w), Q[1].slerp(Q[0], w), V[6]);
      }
      driven.forEach((b, i) => wrote[i].copy(b.quaternion));
      out.multiply(meshToBone);
      mallet.parent.updateWorldMatrix(true, false);
      held.copy(mallet.parent.matrixWorld).invert().multiply(out).decompose(mallet.position, mallet.quaternion, mallet.scale);
      mallet.updateMatrixWorld(true);
      return struck ? contact : null;
    }
  };
}
