import test from "node:test";
import assert from "node:assert/strict";
import {
  afterPose,
  beginSwing,
  deferHit,
  focusSword,
  landHit,
  poseFromPhase,
  setHitDelay,
  tickDefers
} from "./strike-feel.js";

function sword() {
  return { rotation: { x: 0.2, y: -0.1, z: 0.4 }, userData: {} };
}

test("the blade loads, arrives at 120 ms, and is home by 420 ms", () => {
  const group = sword();
  beginSwing(group);
  focusSword(group);
  const wind = poseFromPhase(0.07 / 0.42);
  assert.ok(wind.back > 0.95, "wind-up is loaded at 70 ms");
  assert.equal(wind.strike, 0);
  const hit = poseFromPhase(0.12 / 0.42);
  assert.ok(hit.strike > 0.98, "blade is at impact at 120 ms");
  assert.ok(hit.back < 0.02);
  const home = poseFromPhase(1);
  assert.ok(home.strike < 0.05, "recovery is done at 420 ms");
  assert.equal(home.back, 0);
});

test("a landed hit holds the blade on the target, a miss does not", () => {
  const group = sword();
  beginSwing(group);
  focusSword(group);
  const early = poseFromPhase(0.15 / 0.42).strike;
  landHit();
  const held = poseFromPhase(0.16 / 0.42);
  assert.ok(Math.abs(held.strike - poseFromPhase(0.12 / 0.42).strike) < 1e-9);
  assert.ok(early < held.strike, "without contact the swing has already followed through");
  const later = poseFromPhase(0.26 / 0.42);
  assert.ok(later.strike < held.strike, "follow-through resumes after the hit-stop");
});

test("damage waits for the blade unless the delay is off", () => {
  setHitDelay(0);
  let immediate = 0;
  deferHit(() => { immediate += 1; });
  assert.equal(immediate, 1);
  setHitDelay(0.12);
  let landed = 0;
  deferHit(() => { landed += 1; });
  tickDefers(0.1);
  assert.equal(landed, 0);
  tickDefers(0.02);
  assert.equal(landed, 1);
  setHitDelay(0);
});

test("a second press blends out of the current pose instead of snapping", () => {
  const group = sword();
  group.userData.swingPhase = 0.5;
  group.rotation.z = 1.4;
  beginSwing(group);
  group.rotation.z = -0.8;
  afterPose(group, 0);
  assert.ok(group.rotation.z > 1, "the first blended frame stays on the old pose");
  group.rotation.z = -0.8;
  afterPose(group, 0.08);
  assert.ok(Math.abs(group.rotation.z + 0.8) < 0.05, "the blend arrives on the new swing");
});
