import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { abraham } from "./abraham.js";
import { sarah } from "./sarah.js";

const clips = ["hit", "idle", "turn_left", "turn_right", "walk"];

function glbClips(url) {
  const data = readFileSync(new URL("../.." + url, import.meta.url));
  const jsonLen = data.readUInt32LE(12);
  const json = JSON.parse(data.subarray(20, 20 + jsonLen).toString());
  return (json.animations || []).map((a) => a.name).sort();
}

function md5(url) {
  return createHash("md5").update(readFileSync(new URL("../.." + url, import.meta.url))).digest("hex");
}

test("S1 registry records, clips, and GLB md5s", () => {
  assert.deepEqual(abraham, {
    id: "abraham",
    url: "/assets/characters/abraham_v4.glb",
    height: 1.76,
    defaultClip: "idle"
  });
  assert.deepEqual(sarah, {
    id: "sarah",
    url: "/assets/characters/sarah.glb",
    height: 1.61,
    defaultClip: "idle"
  });
  assert.deepEqual(glbClips(abraham.url), clips);
  assert.deepEqual(glbClips(sarah.url), clips);
  assert.equal(md5(abraham.url), "75355faa82d4064c5c4f1778e47d279b");
  assert.equal(md5(sarah.url), "2ae1a0ddc747f50fe1eaac1d3c2b8617");
});
