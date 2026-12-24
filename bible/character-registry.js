import { loadCharacter } from "./character-model.js";

export const characters = {
  abraham: "/assets/characters/abraham_daniel_base.glb",
  lot: "/assets/characters/lot_v3_1_sculpted.glb",
  lot_wife: "/assets/characters/lot_wife_v3_1_sculpted.glb",
  lot_daughter_a: "/assets/characters/lot_daughter_a_v3_1_sculpted.glb",
  lot_daughter_b: "/assets/characters/lot_daughter_b_v3_1_sculpted.glb",
  melchizedek: "/assets/characters/melchizedek_v3_1_sculpted.glb"
};

export async function spawnCharacter(scene, id, pose) {
  const skin = await loadCharacter(characters[id]);
  if (!skin) return null;
  skin.setPose(pose.x, pose.z, pose.yaw);
  skin.play("idle");
  scene.add(skin.group);
  return skin;
}
