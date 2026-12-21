import test from "node:test";
import assert from "node:assert/strict";
import { inSwordCone, SWORD_REACH, SWORD_CONE } from "../sword-hit.js";
import { slashPoint, CRESCENT_GLOW } from "../slash-fx.js";

const knight = { x: 1.5, z: -3.3 };
const yaws = [0, 0.9, Math.PI / 2, 2.4, Math.PI, -1.3];
const at = (yaw, dist, off = 0) => ({
  x: knight.x + Math.sin(yaw + off) * dist,
  z: knight.z + Math.cos(yaw + off) * dist
});
const hits = (yaw, p) => inSwordCone(knight.x, knight.z, yaw, p.x, p.z);

test("the cone is locked to reach 2.2 and 1.05 rad total", () => {
  assert.equal(SWORD_REACH, 2.2);
  assert.equal(SWORD_CONE, 1.05);
});

test("an enemy in front within reach and inside +/-0.525 rad is hit", () => {
  for (const yaw of yaws) {
    for (const [dist, off] of [[0.6, 0], [1.4, 0.3], [2.15, -0.5], [2.19, 0.52]]) {
      assert.ok(hits(yaw, at(yaw, dist, off)), `yaw ${yaw} dist ${dist} off ${off}`);
    }
  }
});

test("an enemy behind at 1.0 is not hit", () => {
  for (const yaw of yaws) assert.ok(!hits(yaw, at(yaw, 1.0, Math.PI)), `yaw ${yaw}`);
});

test("an enemy to the side outside the cone is not hit", () => {
  for (const yaw of yaws) {
    for (const off of [0.56, -0.56, 1.2, -Math.PI / 2]) assert.ok(!hits(yaw, at(yaw, 1.2, off)), `yaw ${yaw} off ${off}`);
  }
});

test("an enemy straight ahead at 2.5 is not hit", () => {
  for (const yaw of yaws) assert.ok(!hits(yaw, at(yaw, 2.5)), `yaw ${yaw}`);
});

test("the drawn slash sits in front of the knight and inside the cone", () => {
  for (const yaw of yaws) {
    const swing = { x: knight.x, z: knight.z, yaw, reach: 1.55, arc: SWORD_CONE / 2, width: 1.45 };
    const mid = slashPoint(swing, 0.5);
    const ahead = (mid.x - knight.x) * Math.sin(yaw) + (mid.z - knight.z) * Math.cos(yaw);
    assert.ok(ahead > 0, `yaw ${yaw}`);
    assert.ok(Math.abs(ahead - 1.55) < 1e-9);
    assert.ok(swing.reach + CRESCENT_GLOW * swing.width / 2 <= SWORD_REACH + 1e-9, "the glow ends at the hit reach");
    for (const u of [0.01, 0.99]) {
      const end = slashPoint(swing, u);
      assert.ok(inSwordCone(knight.x, knight.z, yaw, end.x, end.z), `yaw ${yaw} u ${u}`);
    }
    const start = slashPoint(swing, 0);
    const right = (start.x - knight.x) * -Math.cos(yaw) + (start.z - knight.z) * Math.sin(yaw);
    assert.ok(right > 0, `sweep starts on the sword-arm side at yaw ${yaw}`);
  }
});
