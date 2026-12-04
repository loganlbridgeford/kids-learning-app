import assert from "node:assert/strict";
import { createClipPlayer } from "./sprite-clip.js";
import {
  ADULT_HEAD,
  KID_HEAD,
  KNIGHT_BUILT_HEAD,
  LION_BUILT_LENGTH,
  LION_LENGTH,
  fitFamily,
  fitKnight,
  fitLion,
  fitUniform
} from "./cast-scale.js";

function group(scale = 1) {
  return {
    scale: {
      x: scale,
      y: scale,
      z: scale,
      multiplyScalar(s) {
        this.x *= s;
        this.y *= s;
        this.z *= s;
      }
    },
    userData: {}
  };
}

const clips = {
  idle: { row: 0, frames: 4, fps: 6 },
  walk: { row: 1, frames: 8, stride: 0.9 },
  attack: { row: 2, frames: 6, fps: 12, windupFrames: 2 },
  hit: { row: 3, frames: 3, fps: 12 }
};

const idle = createClipPlayer(clips);
idle.tick({ dt: 0.2, distance: 0, attack: false, hit: false });
assert.equal(idle.pose().name, "idle");
const idleFrames = new Set();
for (let i = 0; i < 40; i++) {
  idle.tick({ dt: 1 / 6, distance: 0, attack: false, hit: false });
  idleFrames.add(idle.pose().frame);
}
assert.ok(idleFrames.size > 1, "idle breathing advances frames");

const walker = createClipPlayer(clips);
const walked = [];
for (let i = 0; i < 8; i++) {
  walker.tick({ dt: 0.05, distance: 0.2, attack: false, hit: false });
  walked.push(walker.pose().frame);
}
assert.equal(walker.pose().name, "walk");
assert.ok(new Set(walked).size > 1, "feet step while moving");
walker.tick({ dt: 0.1, distance: 0, attack: false, hit: false });
assert.equal(walker.pose().name, "idle");

const fighter = createClipPlayer(clips);
fighter.tick({ dt: 0.01, distance: 0, attack: true, hit: false });
assert.equal(fighter.pose().name, "attack");
assert.equal(fighter.pose().frame, 0);
assert.equal(fighter.pose().windup, true);
fighter.tick({ dt: 0.1, distance: 0, attack: false, hit: false });
assert.equal(fighter.pose().frame, 0, "wind-up holds for about 120 ms");
fighter.tick({ dt: 0.12, distance: 0, attack: false, hit: false });
assert.ok(fighter.pose().frame >= 1);
fighter.tick({ dt: 1 / 12, distance: 0, attack: false, hit: false });
fighter.tick({ dt: 1 / 12, distance: 0, attack: false, hit: false });
assert.equal(fighter.pose().name, "attack");
assert.equal(fighter.pose().follow, true);
for (let i = 0; i < 8; i++) fighter.tick({ dt: 0.2, distance: 0, attack: false, hit: false });
assert.equal(fighter.pose().name, "idle");

const struck = createClipPlayer(clips);
struck.tick({ dt: 0.01, distance: 0.4, attack: true, hit: true });
assert.equal(struck.pose().name, "hit");
for (let i = 0; i < 6; i++) struck.tick({ dt: 0.2, distance: 0.4, attack: false, hit: false });
assert.equal(struck.pose().name, "walk");

const knight = group(1);
fitKnight(knight);
assert.ok(Math.abs(knight.userData.headTop - ADULT_HEAD) < 1e-9);
assert.ok(Math.abs(knight.scale.y - ADULT_HEAD / KNIGHT_BUILT_HEAD) < 1e-9);
assert.ok(Math.abs(1.62 * knight.scale.y - 1.46) < 1e-9);

const family = group(1.45);
fitFamily(family);
assert.ok(Math.abs(family.userData.headTop - ADULT_HEAD) < 1e-9);
const kidHead = 0.78 * 1.21 * family.scale.y;
assert.ok(Math.abs(kidHead - KID_HEAD) < 1e-9, "kids stay at 78% of adult height");

const lion = group(1);
fitLion(lion, LION_BUILT_LENGTH);
assert.ok(lion.userData.length > ADULT_HEAD, "lion is longer than a man");
assert.equal(lion.userData.length, LION_LENGTH);

const miriam = group(1);
const built = 1.21 * 1.45;
fitUniform(miriam, built, KID_HEAD);
assert.ok(Math.abs(miriam.userData.headTop - KID_HEAD) < 1e-9);
assert.ok(miriam.userData.headTop < ADULT_HEAD);

const lot = group(1);
fitUniform(lot, 1.18, ADULT_HEAD);
assert.ok(Math.abs(lot.userData.headTop - ADULT_HEAD) < 1e-9);

console.log("sprite-clip and cast scale ok");
