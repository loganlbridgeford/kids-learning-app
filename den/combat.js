import { angDiff, arcHitsBody } from "../sword-hit.js";
import { KNIGHT, PRACTICE, SPIRIT } from "./config.js";
import { burst, ring, smoke, swipe } from "./fx.js";
import { tone } from "./audio.js";
import { toast } from "./hud.js";
import { removeAt } from "./world.js";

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
  toast("Shield held");
  tone("shield");
}

export function hurtDaniel(world, damage, message) {
  if (!PRACTICE) world.daniel.hp = Math.max(0, world.daniel.hp - damage);
  world.daniel.flinch = 1;
  toast(message);
}

// Knock a body back as a velocity so it slides away and settles instead of snapping.
export function shove(body, fromX, fromY, speed) {
  const dx = body.x - fromX;
  const dy = body.y - fromY;
  const length = Math.hypot(dx, dy) || 1;
  body.vx = (dx / length) * speed;
  body.vy = (dy / length) * speed;
}

export function woundKnight(world, damage) {
  const { vitals, knight } = world;
  const before = vitals.hp;
  if (!PRACTICE) vitals.wound(damage);
  if (!PRACTICE && vitals.hp >= before) return;
  knight.hitPulse = true;
  toast("Swing landed");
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
  for (let i = world.spirits.length - 1; i >= 0; i--) {
    const spirit = world.spirits[i];
    if (!arcHitsBody(knight.x, knight.y, yaw, spirit.x, spirit.y, knight.reach, spirit.r, KNIGHT.strikeArc)) continue;
    spirit.hits -= 1;
    shove(spirit, knight.x, knight.y, 2.4);
    spirit.stagger = 0.22;
    spirit.windup = 0;
    spirit.swing = 0;
    burst(spirit.x, spirit.y);
    ring(spirit.x, spirit.y, false);
    if (spirit.hits > 0) continue;
    killSpirit(world, spirit);
    toast("Cut through");
    removeAt(world.spirits, i);
  }
}
