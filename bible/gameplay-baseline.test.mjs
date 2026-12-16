import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BASELINE_FILE, LEVELS, extractBaseline } from "./gameplay-baseline.mjs";

function flatten(value, path = "", out = {}) {
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) flatten(v, path ? path + "." + k : k, out);
    if (!Object.keys(value).length) out[path] = Array.isArray(value) ? "[]" : "{}";
  } else out[path] = value;
  return out;
}

test("gameplay values match bible/gameplay-baseline.json", () => {
  const saved = flatten(JSON.parse(readFileSync(BASELINE_FILE, "utf8")));
  const now = flatten(extractBaseline());
  const changed = [...new Set([...Object.keys(saved), ...Object.keys(now)])]
    .filter((key) => saved[key] !== now[key])
    .map((key) => key + ": " + JSON.stringify(saved[key]) + " -> " + JSON.stringify(now[key]));
  assert.deepEqual(changed, [], "Gameplay changed. If that is intended, run `node bible/gameplay-baseline.mjs --write` and commit the JSON in the same PR.\n" + changed.join("\n"));
});

test("every level records sword reach, the archer wind-up, speeds, and camera", () => {
  const { levels } = extractBaseline();
  for (const id of Object.keys(LEVELS)) {
    const level = levels[id];
    assert.ok(level.level.swordRange > 0, id + " sword reach");
    assert.ok(level.level.archerWindupSec > 0, id + " archer wind-up");
    assert.ok(level.speeds?.knight?.length, id + " knight speed");
    assert.ok(level.speeds?.wisp?.length, id + " wisp speed");
    assert.ok(level.camera?.fov?.length, id + " camera fov");
    assert.ok(Object.keys(level.rules).length > 5, id + " rule functions");
  }
});
