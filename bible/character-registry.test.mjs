import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const approved = {
  abraham: ["/assets/characters/abraham_daniel_base.glb", "4b2c030e1c6f8610444c96dae6efdf76"],
  sarah: ["/assets/characters/sarah_daniel_base.glb", "3f96659fadf6498d8921b1b6f61baaa0"]
};
const clips = ["hit", "idle", "kneel_pray", "pray_loop", "stand_up", "turn_left", "turn_right", "walk"];

test("registry points at the approved GLBs, each with all eight Daniel clips", () => {
  const source = readFileSync(new URL("./character-registry.js", import.meta.url), "utf8");
  const registered = Object.fromEntries([...source.matchAll(/(\w+): "(\/assets\/[^"]+)"/g)].map((m) => [m[1], m[2]]));
  assert.deepEqual(registered, Object.fromEntries(Object.entries(approved).map(([id, [url]]) => [id, url])));
  for (const [id, [url, md5]] of Object.entries(approved)) {
    const data = readFileSync(new URL(".." + url, import.meta.url));
    const json = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)).toString());
    assert.equal(createHash("md5").update(data).digest("hex"), md5, id);
    assert.deepEqual(json.animations.map((a) => a.name).sort(), clips, id);
  }
});
