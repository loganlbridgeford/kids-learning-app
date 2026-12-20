import { loadCharacter } from "./character-model.js";

export const characters = {
  abraham: "/assets/characters/abraham_daniel_base.glb",
  sarah: "/assets/characters/sarah_daniel_base.glb"
};

export async function spawnCharacter(scene, id, pose) {
  const skin = await loadCharacter(characters[id]);
  if (!skin) return null;
  skin.setPose(pose.x, pose.z, pose.yaw);
  skin.play("idle");
  scene.add(skin.group);
  return skin;
}
