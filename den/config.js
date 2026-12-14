import { LEVEL_DEFAULTS } from "../level-defaults.js";

const params = new URLSearchParams(location.search);
const requested = Number(params.get("t"));

export const WATCH_SECONDS = Number.isFinite(requested) && requested > 0 ? Math.min(requested, 600) : 75;
export const PRACTICE = params.get("practice") === "1";
export const WAVES = 3;

export const KNIGHT = {
  radius: 0.34,
  maxSpeed: 1.55,
  knockback: 1.7,
  accel: 11,
  brake: 16,
  turnRate: 14,
  reach: 1.75,
  strikeArc: 1.05,
  strikeHitTime: 0.17,
  shieldArc: LEVEL_DEFAULTS.shieldArc,
  vitals: { knightMaxHp: LEVEL_DEFAULTS.knightMaxHp, knightInvulnSec: LEVEL_DEFAULTS.knightInvulnSec },
};

export const DANIEL = { radius: 0.5, height: 1.2, maxHp: 100 };

export const LION = { radius: 0.36, halfLen: 0.5, speed: 0.42, wanderRadius: 2.55 };

export const SPIRIT = {
  radius: 0.34,
  speed: 0.78,
  windup: LEVEL_DEFAULTS.meleeWindupSec,
  swingSec: 0.32,
  damage: LEVEL_DEFAULTS.meleeSwingDamage,
  pushback: 1.3,
  staggerBlocked: LEVEL_DEFAULTS.spiritStaggerSec,
  staggerSpent: 0.55,
  weapons: [
    { kind: "sword", reach: 0.95 },
    { kind: "spear", reach: 1.15 },
    { kind: "club", reach: 0.9 },
  ],
  perWave: LEVEL_DEFAULTS.meleePerWave,
  heights: { sword: 1.3, spear: 1.4, club: 1.25, archer: 1.35, wisp: 0.7 },
  parrySec: 0.5,
};

// The 3D room's sword spirit is the shadow wisp: it hovers until the knight comes near, sometimes parries a strike,
// and reels long enough for its hit clip to land before it closes in again.
export const SHADOW_WISP_ROSTER = SPIRIT.weapons.map((w) => (w.kind === "sword" ? { ...w, aggro: 4.4, guard: 0.3, flinch: 0.5 } : w));

export const WISP = { radius: 0.3, speed: 0.6, damage: 34, hurtDistance: 0.55, shoved: 1.6, maxAlive: 4 };

// 3D room archers keep a range band from the knight and loose arcing arrows; draw, aim and release match their clip lengths.
export const ARCHERS = {
  radius: 0.3, maxAlive: 2, firstSpawn: 4, spawnSec: 8, hits: 2, flinch: 0.75,
  near: 2.6, far: 4.2, rushed: 1.9, speed: 0.75, backSpeed: 0.55,
  drawSec: 1.5, aimSec: 0.5, releaseSec: 26 / 24, cooldown: 1.4,
  arrowSpeed: 12, gravity: 9.81, damage: 10, aimHeight: 0.95, restSec: 2,
  tall: { knight: 1.45, daniel: 1.3, lion: 0.9 },
  // Stone faces of the 3D room, where arrows rebound.
  wallX: 3.55, wallY: -0.02,
};

export const ARCHER = { windup: LEVEL_DEFAULTS.archerWindupSec, arrowSpeed: 3.1, arrowDamage: 8, cooldown: 2.4, hurtDistance: 0.5 };

export const SPAWN_DOORS = [-2.15, 2.15];
export const FLOOR_HALF_WIDTH = 3.4;
