import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("three/addons/")) return { url: "data:text/javascript,export class GLTFLoader { loadAsync() { return Promise.reject(new Error('offline')); } } export function clone(o) { return o; }", shortCircuit: true };
    return next(specifier, context);
  }
});
const { steer, pushCircle, pushBox } = await import("../stage.js");

function boxGap(pos, b) {
  const dx = Math.max(b.minX - pos.x, 0, pos.x - b.maxX);
  const dz = Math.max(b.minZ - pos.z, 0, pos.z - b.maxZ);
  if (dx || dz) return Math.hypot(dx, dz);
  return -Math.min(pos.x - b.minX, b.maxX - pos.x, pos.z - b.minZ, b.maxZ - pos.z);
}

function drive(start, target, solids, boxes, pad, speed = 2.6) {
  const pos = { ...start };
  let worst = Infinity;
  for (let i = 0; i < 1200; i++) {
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.1) return { arrived: true, worst, steps: i };
    const dir = steer(pos, dx / d, dz / d, solids, boxes, { pad, target });
    const step = Math.min(d, speed / 60);
    pos.x += dir.x * step;
    pos.z += dir.z * step;
    for (const s of solids) worst = Math.min(worst, Math.hypot(pos.x - s.x, pos.z - s.z) - s.r - pad);
    for (const b of boxes) worst = Math.min(worst, boxGap(pos, b) - pad);
    for (const s of solids) pushCircle(pos, s.x, s.z, s.r + pad);
    for (const b of boxes) pushBox(pos, b, pad);
  }
  return { arrived: false, worst, at: pos };
}

const lumber = { minX: -2.2, maxX: 2.2, minZ: -0.45, maxZ: 0.45 };
const barrel = { x: 0, z: 0, r: 0.9 };

test("a body heading for a target straight behind a round prop goes round it without touching it", () => {
  for (const start of [{ x: 0, z: -5 }, { x: 0.05, z: -5 }, { x: -0.4, z: -4.5 }]) {
    const run = drive(start, { x: 0, z: 5 }, [barrel], [], 0.12);
    assert.ok(run.arrived, "stalled at " + JSON.stringify(run.at));
    assert.ok(run.worst >= -1e-9, "dipped " + run.worst + " into the prop");
  }
});

test("a body heading for a target straight behind a box face slides to an end and arrives without touching it", () => {
  for (const [start, target] of [
    [{ x: 0, z: -5 }, { x: 0, z: 5 }],
    [{ x: 0.3, z: -5 }, { x: -0.3, z: 5 }],
    [{ x: -1.9, z: -4 }, { x: 1.9, z: 3 }],
    [{ x: -6, z: 0 }, { x: 6, z: 0 }]
  ]) {
    const run = drive(start, target, [], [lumber], 0.18);
    assert.ok(run.arrived, "stalled at " + JSON.stringify(run.at) + " heading for " + JSON.stringify(target));
    assert.ok(run.worst >= -1e-9, "dipped " + run.worst + " into the box");
  }
});

test("a body squeezed between a box and a round prop still finds its way past both", () => {
  const run = drive({ x: 0, z: -5 }, { x: 0, z: 6 }, [{ x: 3.4, z: 0, r: 0.8 }], [lumber], 0.15);
  assert.ok(run.arrived, "stalled at " + JSON.stringify(run.at));
  assert.ok(run.worst >= -1e-9, "dipped " + run.worst);
});

test("with nothing near, steer hands the walk direction back unchanged", () => {
  const dir = steer({ x: 9, z: 9 }, 0.6, 0.8, [barrel], [lumber], { pad: 0.1 });
  assert.ok(Math.abs(dir.x - 0.6) < 1e-12 && Math.abs(dir.z - 0.8) < 1e-12);
});

test("walking straight into a box stops at the pad and stays there", () => {
  const pad = 0.18;
  const pos = { x: 0, z: -2 };
  const stop = lumber.minZ - pad;
  for (let i = 0; i < 80; i++) {
    pos.z += 0.05;
    pushBox(pos, lumber, pad);
    assert.ok(boxGap(pos, lumber) >= pad - 1e-9, "entered the pad at step " + i + " z=" + pos.z);
  }
  assert.ok(Math.abs(pos.z - stop) < 1e-9, "stopped at " + pos.z + " instead of " + stop);
  const held = pos.z;
  for (let i = 0; i < 20; i++) {
    pos.z += 0.05;
    pushBox(pos, lumber, pad);
    assert.equal(pos.z, held);
  }
});
