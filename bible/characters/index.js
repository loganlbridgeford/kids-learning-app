import { abraham } from "./abraham.js";
import { sarah } from "./sarah.js";
import { loadS1 } from "./s1-glb.js";

const registry = { abraham, sarah };

export async function spawnS1(scene, id, pose) {
  const record = registry[id];
  if (!record) return null;
  const skin = await loadS1(record);
  if (!skin) return null;
  const p = pose || {};
  skin.setPose(p.x || 0, p.z || 0, p.yaw || 0);
  skin.play(record.defaultClip);
  scene.add(skin.group);
  return skin;
}
