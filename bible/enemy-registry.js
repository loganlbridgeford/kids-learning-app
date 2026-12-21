import { ADULT_HEAD } from "../cast-scale.js";

export const KNIGHT_METERS = 1.78;
export const METER = ADULT_HEAD / KNIGHT_METERS;
export const ENEMY_DIR = "/assets/enemies/";
export const CHARACTER_DIR = "/assets/characters/";
export const STORYBOOK = { roughness: 0.78, metalness: 0.02, emissiveLift: 0.12 };

export const ENEMIES = {
  sword_spirit: { md5: "8a874cbd9c6eee08fe7d988ba0b1ca0a", meters: 1.9, radius: 0.48, weapon: "Sword", rolledTurns: "Body", clips: { move: "walk", attack: "slash" } },
  spear_spirit: { md5: "5835c1895ba3b8a2e2eaffea63cf04a8", meters: 2.11, radius: 0.39, weapon: "Spear", clips: { move: "walk", attack: "thrust" } },
  club_spirit: { md5: "dccefd18fdd91813379ffe075020eed9", meters: 2.23, radius: 0.86, weapon: "Club", rolledTurns: "Root", clips: { move: "walk", attack: "swing" } },
  fiery_serpent_wisp: { md5: "5c002bb12af7e19204766ccbde13ad6b", meters: 1.56, radius: 0.52, weapon: "Head", clips: { move: "slither", attack: "rear_strike" } },
  spirit_of_fear: { md5: "33881899c956654b24a7af313f015b02", meters: 2.88, radius: 0.73, weapon: "Claws.R", clips: { move: "walk", attack: "claw_slash", slam: "attack" } },
  shadow_wisp: { md5: "8095e61c4e22ce0c8d306838cd942d2b", meters: 0.86, radius: 0.18, weapon: "Hand.R", clips: {} },
  shadow_archer: { md5: "c7e674ccbfdbcd7bfdd532da1e709b40", meters: 1.09, radius: 0.28, weapon: "StringNock", clips: { attack: "release" } },
  shadow_archer_arrow: { md5: "8f735a16953d9f5e26eba3d79a7804f1", meters: 0.43, radius: 0.05, clips: {} }
};

export const ALLIES = {
  noah_v3_1_sculpted: { md5: "3c2cbb93a2abfcfe127a25bdcb3239db", meters: 1.6492, radius: 0.3, dir: CHARACTER_DIR, prop: "noah_mallet", mat: STORYBOOK, stride: 0.702, clips: { move: "walk" } },
  noah_wife_v3_1_sculpted: { md5: "3ad1edb505204fef8c6e21e1146a45ad", meters: 1.5611, radius: 0.28, dir: CHARACTER_DIR, mat: STORYBOOK, stride: 0.68, clips: { move: "walk" } },
  shem_v3_1_sculpted: { md5: "9c576f1461f7db024911a85ea1eda06f", meters: 1.659, radius: 0.3, dir: CHARACTER_DIR, mat: STORYBOOK, stride: 0.702, clips: { move: "walk" } },
  ham_v3_1_sculpted: { md5: "2a536c65960c9cfdc77c45421e0be918", meters: 1.6626, radius: 0.3, dir: CHARACTER_DIR, mat: STORYBOOK, stride: 0.702, clips: { move: "walk" } },
  japheth_v3_1_sculpted: { md5: "f445c1143599cf9602df4487cbcf9892", meters: 1.6534, radius: 0.3, dir: CHARACTER_DIR, mat: STORYBOOK, stride: 0.702, clips: { move: "walk" } },
  knight_v5g: { md5: "c9a913f98122d98ec58949c8f2a322cd", meters: 1.78, radius: 0.46, dir: "/assets/den3d/models/", weapon: "Hand.R", blade: "knight_sword", mat: STORYBOOK, stride: 0.93, clips: { move: "walk", attack: "attack" } },
  knight_v5k_sculpted: { md5: "297c8a8e54712757f837a182b0988349", meters: 1.7582, radius: 0.46, dir: CHARACTER_DIR, weapon: "Hand.R", blade: "knight_sword", mat: STORYBOOK, stride: 0.93, clips: { move: "walk", attack: "attack" } }
};

export const CAST = { ...ENEMIES, ...ALLIES };

export const MELEE_SKINS = { sword: "sword_spirit", spear: "spear_spirit", club: "club_spirit" };
export const BOSS_SKIN = "spirit_of_fear";

export const ONCE = new Set(["attack", "slam", "hit", "defeat", "draw", "release", "roar", "turn_left", "turn_right", "kneel_pray", "stand_up"]);

export function enemyUrl(key) {
  if (!CAST[key]) throw new Error("unknown enemy " + key);
  return (CAST[key].dir ?? ENEMY_DIR) + key + ".glb";
}

export function clipName(key, role) {
  return CAST[key].clips[role] ?? role;
}
