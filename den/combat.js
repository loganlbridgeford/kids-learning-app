import { angDiff, arcHitsBody } from "../sword-hit.js";
import { DANIEL, KNIGHT, PRACTICE, SPIRIT } from "./config.js";
import { burst, ring, smoke, swipe } from "./fx.js";
import { tone } from "./audio.js";
import { floatText } from "./words.js";
import { random, removeAt } from "./world.js";

export function shieldBlocks(world, x, y) {
  const knight = world.knight;
  if (!knight.shield) return false;
  const dx = x - knight.x;
  const dy = y - knight.y;
  return dx * dx + dy * dy <= knight.reach * knight.reach && Math.abs(angDiff(Math.atan2(dy, dx), knight.aim)) <= knight.shieldArc;
}

export function clang(x, y) {
  burst(x, y);
  ring(x, y, true);
  floatText(x, y, "Held", 1.1);
  tone("shield");
}

export function hurtDaniel(world, damage) {
  const daniel = world.daniel;
  if (!PRACTICE) daniel.hp = Math.max(0, daniel.hp - damage);
  daniel.flinch = 1;
  floatText(daniel.x, daniel.y, "Got through", DANIEL.height + 0.5);
}

// Knock a body back as a velocity so it slides away and settles instead of snapping.
export function shove(body, fromX, fromY, speed) {
  const dx = body.x - fromX;
  const dy = body.y - fromY;
  const length = Math.hypot(dx, dy) || 1;
  body.vx = (dx / length) * speed;
  body.vy = (dy / length) * speed;
}

function knockBack(body, fromX, fromY, speed) {
  const dx = body.x - fromX;
  const dy = body.y - fromY;
  const length = Math.hypot(dx, dy) || 1;
  body.vx += (dx / length) * speed;
  body.vy += (dy / length) * speed;
}

export function woundKnight(world, damage, fromX, fromY) {
  const { vitals, knight } = world;
  const before = vitals.hp;
  if (!PRACTICE) vitals.wound(damage);
  if (!PRACTICE && vitals.hp >= before) return;
  knight.hitPulse = true;
  knight.kick = 1;
  knockBack(knight, fromX, fromY, KNIGHT.knockback);
  floatText(knight.x, knight.y, "Hit", 1.9);
  tone("hit");
  burst(knight.x, knight.y);
  ring(knight.x, knight.y, true);
}

function killSpirit(world, spirit) {
  smoke(spirit, SPIRIT.heights[spirit.kind]);
  world.score += 100;
}

export function resolveStrike(world) {
  const knight = world.knight;
  const yaw = Math.PI / 2 - knight.aim;
  swipe(knight.x, knight.y, knight.aim, knight.reach);
  for (let i = world.wisps.length - 1; i >= 0; i--) {
    const wisp = world.wisps[i];
    if (!arcHitsBody(knight.x, knight.y, yaw, wisp.x, wisp.y, knight.reach, wisp.r, KNIGHT.strikeArc)) continue;
    burst(wisp.x, wisp.y);
    ring(wisp.x, wisp.y, false);
    killSpirit(world, wisp);
    removeAt(world.wisps, i);
  }
  strikeFoes(world, world.spirits, yaw);
  strikeFoes(world, world.archers, yaw);
}

function strikeFoes(world, foes, yaw) {
  const knight = world.knight;
  for (let i = foes.length - 1; i >= 0; i--) {
    const spirit = foes[i];
    if (!arcHitsBody(knight.x, knight.y, yaw, spirit.x, spirit.y, knight.reach, spirit.r, KNIGHT.strikeArc)) continue;
    const ready = spirit.stagger <= 0 && spirit.windup <= 0 && spirit.swing <= 0 && spirit.parriedAt !== spirit.hits;
    if (spirit.guard > 0 && ready && random(world) < spirit.guard) {
      spirit.parries += 1;
      spirit.parriedAt = spirit.hits;
      spirit.stagger = SPIRIT.parrySec;
      shove(spirit, knight.x, knight.y, 0.9);
      burst(spirit.x, spirit.y);
      ring(spirit.x, spirit.y, true);
      floatText(spirit.x, spirit.y, "Blocked", SPIRIT.heights.wisp + 0.4);
      tone("shield");
      continue;
    }
    spirit.hits -= 1;
    shove(spirit, knight.x, knight.y, 2.4);
    spirit.stagger = spirit.flinch;
    spirit.windup = 0;
    spirit.swing = 0;
    spirit.shot = null;
    burst(spirit.x, spirit.y);
    ring(spirit.x, spirit.y, false);
    if (spirit.hits > 0) continue;
    killSpirit(world, spirit);
    floatText(spirit.x, spirit.y, "Cut through", SPIRIT.heights[spirit.kind] + 0.4);
    removeAt(foes, i);
  }
}
