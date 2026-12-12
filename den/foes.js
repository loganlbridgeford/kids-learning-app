import { SWORD_HITS, angDiff } from "../sword-hit.js";
import { ARCHER, FLOOR_HALF_WIDTH, SPAWN_DOORS, SPIRIT, WAVES, WISP } from "./config.js";
import { FAR_LIMIT, approachVelocity, steerAround } from "./crowd.js";
import { burst, smoke } from "./fx.js";
import { clang, hurtDaniel, shieldBlocks, shove, woundKnight } from "./combat.js";
import { random, removeAt } from "./world.js";

const SWING_CONE = 0.7;
const want = { x: 0, y: 0 };

function makeSpirit(world, type, kind, art, x, y) {
  return {
    type, kind, art, x, y, vx: 0, vy: 0, r: SPIRIT.radius, mass: 1, flip: false,
    phase: random(world) * 6, windup: 0, swing: 0, stagger: 0, hits: 1,
    aim: 0, struck: false, blocked: false, reach: 0, aggro: Infinity, guard: 0, parries: 0, parriedAt: 0, flinch: 0.22,
  };
}

function pace(elapsed, duration) {
  return 1 + Math.min(1, elapsed / duration) * 0.7;
}

// Distance from Daniel to the edge of the floor along one heading.
function edgeDistance(world, angle) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const limit = FLOOR_HALF_WIDTH - 0.35;
  let best = Infinity;
  if (dx > 0.001) best = Math.min(best, (limit - world.daniel.x) / dx);
  else if (dx < -0.001) best = Math.min(best, (-limit - world.daniel.x) / dx);
  if (dy > 0.001) best = Math.min(best, (world.depth - 0.5 - world.daniel.y) / dy);
  else if (dy < -0.001) best = Math.min(best, (FAR_LIMIT - world.daniel.y) / dy);
  return best;
}

function spawnWisp(world) {
  if (world.wisps.length >= WISP.maxAlive) return;
  for (let tries = 0; tries < 4; tries++) {
    const angle = random(world) * Math.PI * 2;
    const distance = edgeDistance(world, angle);
    if (distance < 2) continue;
    const wisp = makeSpirit(world, "wisp", "wisp", "sword", world.daniel.x + Math.cos(angle) * distance, world.daniel.y + Math.sin(angle) * distance);
    wisp.r = WISP.radius;
    world.wisps.push(wisp);
    return;
  }
}

function spawnWave(world, wave) {
  for (const spirit of world.spirits) smoke(spirit, SPIRIT.heights[spirit.kind]);
  world.spirits.length = 0;
  for (let i = 0; i < SPIRIT.perWave; i++) {
    const weapon = world.roster[(i + wave - 1) % world.roster.length];
    const spirit = makeSpirit(world, "spirit", weapon.kind, weapon.kind, SPAWN_DOORS[i % 2], FAR_LIMIT + 0.2);
    Object.assign(spirit, weapon);
    spirit.hits = weapon.kind === "sword" ? SWORD_HITS : 1;
    world.spirits.push(spirit);
  }
  const archer = makeSpirit(world, "archer", "archer", "archer", FLOOR_HALF_WIDTH - 0.5, world.depth * 0.55);
  Object.assign(archer, { windup: ARCHER.windup, cool: 0 });
  world.archer = archer;
  world.arrow = null;
  world.wave = wave;
}

function updateWisps(world, dt, mul) {
  const { daniel, knight } = world;
  for (let i = world.wisps.length - 1; i >= 0; i--) {
    const wisp = world.wisps[i];
    const dx = daniel.x - wisp.x;
    const dy = daniel.y - wisp.y;
    const dist = Math.hypot(dx, dy) || 1;
    wisp.aim = Math.atan2(dy, dx);
    if (shieldBlocks(world, wisp.x, wisp.y)) {
      const away = Math.hypot(wisp.x - knight.x, wisp.y - knight.y) || 1;
      want.x = ((wisp.x - knight.x) / away) * WISP.shoved;
      want.y = ((wisp.y - knight.y) / away) * WISP.shoved;
    } else {
      want.x = (dx / dist) * WISP.speed * mul;
      want.y = (dy / dist) * WISP.speed * mul;
    }
    approachVelocity(wisp, want.x, want.y, 6, 8, dt);
    wisp.x += wisp.vx * dt;
    wisp.y += wisp.vy * dt;
    if (Math.abs(wisp.vx) > 0.08) wisp.flip = wisp.vx > 0;
    if (dist > WISP.hurtDistance) continue;
    hurtDaniel(world, WISP.damage);
    burst(daniel.x, daniel.y);
    smoke(wisp, SPIRIT.heights.wisp);
    removeAt(world.wisps, i);
  }
}

function swingHits(world, spirit) {
  const knight = world.knight;
  const dx = knight.x - spirit.x;
  const dy = knight.y - spirit.y;
  if (Math.hypot(dx, dy) > spirit.reach + 0.15 || Math.abs(angDiff(spirit.aim, Math.atan2(dy, dx))) > SWING_CONE) return;
  if (shieldBlocks(world, spirit.x, spirit.y)) {
    clang((knight.x + spirit.x) / 2, (knight.y + spirit.y) / 2);
    shove(spirit, knight.x, knight.y, SPIRIT.pushback * 2.4);
    spirit.windup = 0;
    spirit.swing = 0;
    spirit.blocked = true;
    return;
  }
  woundKnight(world, SPIRIT.damage, spirit.x, spirit.y);
}

function updateSpirit(world, spirit, dt) {
  const knight = world.knight;
  const dx = knight.x - spirit.x;
  const dy = knight.y - spirit.y;
  const dist = Math.hypot(dx, dy) || 1;
  const busy = spirit.windup > 0 || spirit.swing > 0;
  want.x = 0;
  want.y = 0;
  if (spirit.stagger > 0) spirit.stagger -= dt;
  else if (!busy) {
    spirit.aim = Math.atan2(dy, dx);
    if (dist <= spirit.reach * 0.92) {
      spirit.windup = SPIRIT.windup;
      spirit.struck = false;
    } else if (dist <= spirit.aggro) {
      want.x = (dx / dist) * SPIRIT.speed;
      want.y = (dy / dist) * SPIRIT.speed;
      steerAround(spirit, want, world.bodies, knight);
    }
  }
  approachVelocity(spirit, want.x, want.y, 6, 9, dt);
  spirit.x += spirit.vx * dt;
  spirit.y += spirit.vy * dt;
  if (Math.abs(dx) > 0.12) spirit.flip = dx > 0;
  if (spirit.windup > 0 && (spirit.windup -= dt) <= 0) {
    spirit.windup = 0;
    spirit.swing = SPIRIT.swingSec;
  }
  if (spirit.swing <= 0) return;
  const before = spirit.swing;
  spirit.swing -= dt;
  const mid = SPIRIT.swingSec * 0.45;
  if (!spirit.struck && before > mid && spirit.swing <= mid) {
    spirit.struck = true;
    swingHits(world, spirit);
  }
  if (spirit.swing <= 0) {
    spirit.swing = 0;
    spirit.stagger = spirit.blocked ? SPIRIT.staggerBlocked : SPIRIT.staggerSpent;
    spirit.blocked = false;
  }
}

function updateArcher(world, dt) {
  const { archer, arrow, daniel } = world;
  if (arrow) {
    arrow.x += arrow.dx * ARCHER.arrowSpeed * dt;
    arrow.y += arrow.dy * ARCHER.arrowSpeed * dt;
    if (shieldBlocks(world, arrow.x, arrow.y)) clang(arrow.x, arrow.y);
    else if (Math.hypot(arrow.x - daniel.x, arrow.y - daniel.y) < ARCHER.hurtDistance) hurtDaniel(world, ARCHER.arrowDamage);
    else return;
    world.arrow = null;
    archer.cool = ARCHER.cooldown;
    return;
  }
  if (archer.cool > 0) {
    archer.cool -= dt;
    return;
  }
  if ((archer.windup -= dt) > 0) return;
  const dx = daniel.x - archer.x;
  const dy = daniel.y - archer.y;
  const length = Math.hypot(dx, dy) || 1;
  world.arrow = { type: "arrow", x: archer.x, y: archer.y, dx: dx / length, dy: dy / length };
  archer.windup = ARCHER.windup;
}

export function updateFoes(world, elapsed, duration, dt) {
  const mul = pace(elapsed, duration);
  const wave = Math.min(WAVES, Math.floor(elapsed / (duration / WAVES)) + 1);
  if (wave !== world.wave) spawnWave(world, wave);
  if ((world.spawnIn -= dt) <= 0) {
    spawnWisp(world);
    world.spawnIn = 2.35 / mul;
  }
  updateWisps(world, dt, mul);
  for (const spirit of world.spirits) updateSpirit(world, spirit, dt);
  updateArcher(world, dt);
}
