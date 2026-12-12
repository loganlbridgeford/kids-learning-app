import { angDiff } from "../sword-hit.js";
import { KNIGHT } from "./config.js";
import { approachVelocity, steerAround } from "./crowd.js";
import { resolveStrike } from "./combat.js";

const STRIKE_LOCK = 0.4;
const STRIKE_SLOW = 0.55;
const KICK_DECAY = 3.2;
const ASSIST_RANGE = KNIGHT.reach + 0.6;
const want = { x: 0, y: 0 };

function nearestThreat(world, range) {
  const knight = world.knight;
  let best = null;
  let bestDistance = range;
  const consider = (foe) => {
    const d = Math.hypot(foe.x - knight.x, foe.y - knight.y);
    if (d < bestDistance) {
      best = foe;
      bestDistance = d;
    }
  };
  world.wisps.forEach(consider);
  world.spirits.forEach(consider);
  world.archers.forEach(consider);
  return best;
}

function turnToward(knight, foe) {
  knight.wantAim = Math.atan2(foe.y - knight.y, foe.x - knight.x);
}

export function startStrike(world) {
  const knight = world.knight;
  const foe = nearestThreat(world, ASSIST_RANGE);
  if (foe) turnToward(knight, foe);
  knight.swingTime = 0;
  knight.swingResolved = false;
  knight.attackPulse = true;
}

export function updateKnight(world, input, dt) {
  const knight = world.knight;
  knight.swingTime += dt;
  knight.kick = Math.max(0, knight.kick - dt * KICK_DECAY);
  knight.shield = input.shield;
  const pace = knight.swingTime < STRIKE_LOCK ? STRIKE_SLOW : 1;
  want.x = input.x * KNIGHT.maxSpeed * pace;
  want.y = input.y * KNIGHT.maxSpeed * pace;
  steerAround(knight, want, world.bystanders, null);
  approachVelocity(knight, want.x, want.y, KNIGHT.accel, KNIGHT.brake, dt);
  knight.x += knight.vx * dt;
  knight.y += knight.vy * dt;

  if (input.active) knight.wantAim = Math.atan2(input.y, input.x);
  else if (input.aiming) knight.wantAim = Math.atan2(input.aimY, input.aimX);
  else if (knight.shield) {
    const foe = nearestThreat(world, ASSIST_RANGE + 1);
    if (foe) turnToward(knight, foe);
  }
  knight.aim += angDiff(knight.wantAim, knight.aim) * (1 - Math.exp(-KNIGHT.turnRate * dt));
  const facing = Math.cos(knight.aim);
  if (facing > 0.25) knight.flip = false;
  else if (facing < -0.25) knight.flip = true;

  if (!knight.swingResolved && knight.swingTime >= KNIGHT.strikeHitTime) {
    knight.swingResolved = true;
    resolveStrike(world);
  }
}
