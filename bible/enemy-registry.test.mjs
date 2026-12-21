import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { ALLIES, CAST, MELEE_SKINS, BOSS_SKIN, ENEMIES, enemyUrl } from "./enemy-registry.js";
import { clipLift } from "./enemy-model.js";
import { LEVELS } from "./gameplay-baseline.mjs";
import { LEVEL_DEFAULTS } from "../level-defaults.js";
import { SWORD_HITS } from "../sword-hit.js";

const BOUNDS = JSON.parse(readFileSync(new URL("./enemy-bounds.json", import.meta.url), "utf8"));
const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("three/addons/")) return { url: "data:text/javascript,export class GLTFLoader { loadAsync() { return Promise.reject(new Error('offline')); } } export function clone(o) { return o; }", shortCircuit: true };
    return next(specifier, context);
  }
});
const { attachShadowMelee } = await import("../shadow-melee.js");
const { createStrikeBuffer, bindStrikePress } = await import("../knight-strike.js");
const { resolveBodies } = await import("../stage.js");

function glb(key) {
  return readFileSync(new URL(enemyUrl(key).slice(1), root));
}

function clipsOf(buf) {
  const len = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + len).toString("utf8"));
  return (json.animations || []).map((a) => a.name);
}

test("every cast GLB matches its registry md5 and measured bounds", () => {
  for (const [key, spec] of Object.entries(CAST)) {
    const md5 = createHash("md5").update(glb(key)).digest("hex");
    assert.equal(md5, spec.md5, key);
    assert.equal(BOUNDS[key]?.md5, spec.md5, key + " bounds were measured on this file");
  }
});

test("every registry role maps to a clip the GLB ships, and the bounds cover every clip", () => {
  for (const [key, spec] of Object.entries(CAST)) {
    const clips = clipsOf(glb(key));
    for (const [role, clip] of Object.entries(spec.clips)) assert.ok(clips.includes(clip), key + " " + role + " -> " + clip);
    for (const clip of clips) assert.ok(BOUNDS[key].clips[clip], key + " " + clip + " measured");
  }
  for (const key of Object.values(MELEE_SKINS)) {
    assert.ok(clipsOf(glb(key)).includes(ENEMIES[key].clips.attack), key + " attack");
    assert.ok(clipsOf(glb(key)).includes("hit"), key + " hit");
  }
  assert.deepEqual(Object.keys(MELEE_SKINS).sort(), ["club", "spear", "sword"]);
  assert.equal(BOSS_SKIN, "spirit_of_fear");
  for (const key of ["shadow_wisp", "shadow_archer"]) {
    for (const clip of ["idle", "hit", "defeat"]) assert.ok(clipsOf(glb(key)).includes(clip), key + " " + clip);
  }
  for (const clip of ["draw", "release"]) assert.ok(clipsOf(glb("shadow_archer")).includes(clip), "archer " + clip);
});

test("no clip of the seven spirits or the allies dips below the floor, and none floats", () => {
  for (const key of Object.keys(CAST)) {
    if (key === "shadow_archer_arrow") continue;
    for (const [clip, b] of Object.entries(BOUNDS[key].clips)) {
      const lift = clipLift(key, clip);
      assert.ok(b.minY + lift >= 0, key + " " + clip + " min_z " + b.minY);
      assert.ok(lift <= 0.25, key + " " + clip + " lift " + lift);
      assert.ok(b.minY + lift <= 0.25, key + " " + clip + " floats at " + (b.minY + lift));
    }
  }
});

test("Noah ships all eight clips, grounded, and his mallet never touches the floor", () => {
  const key = "noah_v3_1_sculpted";
  const spec = ALLIES[key];
  assert.equal(createHash("md5").update(glb(key)).digest("hex"), "3c2cbb93a2abfcfe127a25bdcb3239db");
  assert.equal(enemyUrl(key), "/assets/characters/noah_v3_1_sculpted.glb");
  const clips = ["hit", "idle", "kneel_pray", "pray_loop", "stand_up", "turn_left", "turn_right", "walk"];
  assert.deepEqual(clipsOf(glb(key)).sort(), clips);
  for (const clip of clips) {
    const b = BOUNDS[key].clips[clip];
    assert.ok(b, clip + " measured");
    const lift = clipLift(key, clip);
    assert.ok(b.minY + lift >= 0, clip + " min_z " + b.minY);
    assert.ok(b.minY + lift <= 0.25, clip + " floats at " + (b.minY + lift));
    assert.ok(b.propMinY + lift >= 0.02, clip + " " + spec.prop + " at " + (b.propMinY + lift));
  }
});

test("the ally knight is den3d's storybook GLB, stands on the floor in every clip, and strikes inside its attack", () => {
  const spec = ALLIES.knight_v5g;
  const md5 = createHash("md5").update(glb("knight_v5g")).digest("hex");
  assert.equal(md5, "c9a913f98122d98ec58949c8f2a322cd");
  assert.equal(spec.md5, md5);
  assert.equal(BOUNDS.knight_v5g.md5, md5);
  assert.equal(CAST.knight_v5g, spec);
  const clips = clipsOf(glb("knight_v5g"));
  assert.deepEqual([...clips].sort(), ["attack", "block", "hit", "idle", "kneel_rise", "run", "turn_left", "turn_right", "walk"]);
  for (const clip of clips) {
    const b = BOUNDS.knight_v5g.clips[clip];
    const floor = b.minY + clipLift("knight_v5g", clip);
    assert.ok(floor >= 0 && floor <= 0.25, clip + " stands at " + floor);
  }
  assert.ok(Math.abs(BOUNDS.knight_v5g.clips.idle.maxY - spec.meters) < 0.01, "meters is the measured idle height");
  const attack = BOUNDS.knight_v5g.clips[spec.clips.attack];
  assert.ok(attack.strike > 0 && attack.strike < attack.duration, "knight strike " + attack.strike);
});

test("Level 1's locked cast ships the handoff GLBs, grounded in every clip, sized by their idle height", () => {
  const locked = {
    knight_v5k_sculpted: "297c8a8e54712757f837a182b0988349",
    noah_wife_v3_1_sculpted: "3ad1edb505204fef8c6e21e1146a45ad",
    shem_v3_1_sculpted: "9c576f1461f7db024911a85ea1eda06f",
    ham_v3_1_sculpted: "2a536c65960c9cfdc77c45421e0be918",
    japheth_v3_1_sculpted: "f445c1143599cf9602df4487cbcf9892"
  };
  for (const [key, md5] of Object.entries(locked)) {
    assert.equal(enemyUrl(key), "/assets/characters/" + key + ".glb");
    assert.equal(createHash("md5").update(glb(key)).digest("hex"), md5, key);
    assert.equal(ALLIES[key].md5, md5);
    assert.equal(BOUNDS[key].md5, md5);
    for (const [clip, b] of Object.entries(BOUNDS[key].clips)) {
      const floor = b.minY + clipLift(key, clip);
      assert.ok(floor >= 0 && floor <= 0.02, key + " " + clip + " stands at " + floor);
    }
    assert.ok(Math.abs(BOUNDS[key].clips.idle.maxY - ALLIES[key].meters) < 0.001, key + " meters");
  }
  assert.deepEqual(clipsOf(glb("knight_v5k_sculpted")).sort(), clipsOf(glb("knight_v5g")).sort());
  assert.equal(BOUNDS.knight_v5k_sculpted.clips.attack.strike, BOUNDS.knight_v5g.clips.attack.strike);
});

test("every attack clip has a weapon strike frame inside the clip", () => {
  for (const [key, spec] of Object.entries(ENEMIES)) {
    const clip = spec.clips.attack ?? (BOUNDS[key].clips.attack && "attack");
    if (!clip) continue;
    const b = BOUNDS[key].clips[clip];
    assert.ok(b.strike > 0 && b.strike < b.duration, key + " strike " + b.strike);
  }
});

test("a strike press fires at once and a press inside the cooldown fires exactly once afterwards", () => {
  let swings = 0;
  const buffer = createStrikeBuffer(() => { swings += 1; });
  buffer.press();
  assert.equal(swings, 1);
  buffer.press();
  buffer.press();
  buffer.press();
  buffer.tick(0.1);
  assert.equal(swings, 1, "mashing inside the cooldown does not fire early");
  buffer.tick(0.11);
  assert.equal(swings, 2, "the buffered press is not dropped");
  for (let i = 0; i < 10; i++) buffer.tick(0.1);
  assert.equal(swings, 2, "the buffered press fires once");
  for (let i = 0; i < 6; i++) {
    buffer.press();
    buffer.tick(0.25);
  }
  assert.equal(swings, 8, "spaced taps all fire");
});

test("the window listener only takes presses that miss the button itself", () => {
  const listeners = [];
  globalThis.window = { addEventListener: (type, fn, capture) => listeners.push({ type, fn, capture }) };
  const label = {};
  const button = {
    contains: (el) => el === button || el === label,
    getBoundingClientRect: () => ({ left: 0, right: 100, top: 0, bottom: 100 }),
    classList: { add() {} }
  };
  let presses = 0;
  let live = true;
  bindStrikePress(button, { press: () => { presses += 1; } }, () => live);
  assert.equal(listeners.length, 1);
  assert.equal(listeners[0].capture, true);
  const tap = (target, x = 50, y = 50) => listeners[0].fn({ target, clientX: x, clientY: y, button: 0, preventDefault() {} });
  tap(button);
  tap(label);
  assert.equal(presses, 0, "the button's own handler takes these");
  tap({});
  assert.equal(presses, 1, "an overlay above the button still swings once");
  tap({}, 150, 50);
  live = false;
  tap({});
  assert.equal(presses, 1);
  delete globalThis.window;
});

test("every level binds its strike button once", () => {
  for (const [id, files] of Object.entries(LEVELS)) {
    const src = files.map((f) => readFileSync(new URL(f, root), "utf8")).join("\n");
    assert.equal(src.match(/bindStrikePress\(/g)?.length, 1, id);
    assert.equal(src.match(/createStrikeBuffer\(/g)?.length, 1, id);
  }
});

function fakeThree() {
  class V {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    setScalar(s) { return this.set(s, s, s); }
    copy(v) { return this.set(v.x, v.y, v.z); }
  }
  class Node {
    constructor() {
      this.position = new V();
      this.rotation = new V();
      this.scale = new V(1, 1, 1);
      this.children = [];
      this.visible = true;
      this.userData = {};
      this.emissive = { setHex() {}, multiply() {} };
      this.opacity = 1;
    }
    add(...c) { this.children.push(...c); return this; }
    remove() {}
    traverse(f) { f(this); for (const c of this.children) c.traverse(f); }
  }
  class Mesh extends Node {
    constructor(geometry, material) { super(); this.material = material; }
  }
  return new Proxy({}, { get: (_, k) => (k === "Vector3" ? V : k === "Mesh" ? Mesh : Node) });
}

function arena() {
  const THREE = fakeThree();
  const knight = { x: 0, z: 0, yaw: 0 };
  const warn = console.warn;
  console.warn = () => {};
  const melee = attachShadowMelee(THREE, new (THREE.Group)(), { ...LEVEL_DEFAULTS, meleePerWave: 3 }, {
    knight: () => knight,
    origin: () => ({ x: 0, z: 0 }),
    blocks: () => false,
    onLanded() {}
  });
  return { melee, knight, done: () => { console.warn = warn; } };
}

test("sword, spear, and club spirits each fall on the fifth hit", () => {
  const { melee, knight, done } = arena();
  melee.spawn(1);
  assert.deepEqual(melee.spirits.map((s) => s.kind).sort(), ["club", "spear", "sword"]);
  for (const spirit of [...melee.spirits]) {
    assert.equal(spirit.hits, SWORD_HITS);
    assert.equal(SWORD_HITS, 5);
    for (let i = 1; i <= 5; i++) {
      for (const other of melee.spirits) other.pos.set(100, other.pos.y, 100);
      spirit.pos.set(0, spirit.pos.y, 1.5);
      knight.yaw = 0;
      melee.cut();
      assert.equal(spirit.alive, i < 5, spirit.kind + " after hit " + i);
    }
  }
  done();
});

test("the attack clip reaches its weapon strike exactly on the damage frame", () => {
  const { melee, done } = arena();
  melee.spawn(1);
  const spirit = melee.spirits[0];
  for (const other of melee.spirits) if (other !== spirit) other.alive = false;
  spirit.pos.set(0, spirit.pos.y, 1.2);
  const scrubs = [];
  spirit.skin.scrub = (role, t, run) => scrubs.push({ role, t, run, struck: spirit.struck });
  for (let i = 0; i < 400 && !spirit.struck; i++) melee.update(1 / 120);
  assert.ok(spirit.struck, "the spirit swung");
  const hit = scrubs.findIndex((s) => s.run);
  assert.ok(hit > 0);
  assert.equal(scrubs[hit].t, spirit.skin.strike);
  const before = scrubs.slice(0, hit).map((s) => s.t);
  for (let i = 1; i < before.length; i++) assert.ok(before[i] >= before[i - 1] - 1e-9, "the attack clip never rewinds");
  assert.ok(spirit.skin.strike - before.at(-1) < 0.03, "no visible jump at the strike");
  done();
});

test("bodies never overlap the knight or each other, sized to each model", () => {
  const { melee, done } = arena();
  melee.spawn(1);
  const [a, b, c] = melee.spirits;
  a.pos.set(0.1, a.pos.y, 0.2);
  b.pos.set(0.2, b.pos.y, 0.1);
  c.pos.set(-0.1, c.pos.y, 0.15);
  const pos = { x: 0, z: 0 };
  for (let i = 0; i < 60; i++) resolveBodies(pos, melee.spirits, [], []);
  for (const s of melee.spirits) {
    assert.ok(s.radius > 0, s.kind + " radius");
    assert.ok(Math.hypot(s.pos.x - pos.x, s.pos.z - pos.z) >= Math.max(0.92, 0.46 + s.radius) - 0.01, s.kind + " clears the knight");
    for (const o of melee.spirits) {
      if (o === s) continue;
      assert.ok(Math.hypot(s.pos.x - o.pos.x, s.pos.z - o.pos.z) >= Math.max(0.88, s.radius + o.radius) - 0.02, s.kind + " clears " + o.kind);
    }
  }
  done();
});
