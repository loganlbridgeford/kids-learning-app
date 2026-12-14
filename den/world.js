import { createKnightVitals } from "../knight-hp.js";
import { ARCHERS, DANIEL, KNIGHT, LION, SPIRIT } from "./config.js";
import { keepOnFloor } from "./crowd.js";
import { knightBar } from "./hud.js";

const DANIEL_DEPTH = 0.3;
const KNIGHT_START_DEPTH = 0.66;

function makeLion(flip, shadow, scale, phase) {
  return {
    type: "lion", x: 0, y: 0, vx: 0, vy: 0, r: LION.radius * scale, halfLen: LION.halfLen * scale,
    yaw: flip ? -0.55 : 0.55, mass: 2, flip, shadow, scale, phase,
    goalX: 0, goalY: 0, rest: 0,
  };
}

export function createWorld() {
  const daniel = { type: "daniel", x: 0, y: 0, vx: 0, vy: 0, r: DANIEL.radius, mass: Infinity, hp: DANIEL.maxHp, flinch: 0, rise: 0 };
  const lions = [makeLion(false, 0.75, 1, 0), makeLion(true, 0.62, 0.9, 2.1)];
  return {
    depth: 8,
    seed: 1,
    wave: 0,
    score: 0,
    knight: {
      type: "knight", x: 0, y: 0, vx: 0, vy: 0, r: KNIGHT.radius, mass: 2.5,
      aim: -Math.PI / 2, wantAim: -Math.PI / 2, flip: false, shield: false, rise: 1,
      reach: KNIGHT.reach, shieldArc: KNIGHT.shieldArc,
      swingTime: 99, swingResolved: true, attackPulse: false, hitPulse: false, kick: 0,
    },
    daniel,
    lions,
    bystanders: [daniel, ...lions],
    roster: SPIRIT.weapons,
    spirits: [],
    wisps: [],
    archer: null,
    arrow: null,
    archers: [],
    arrows: [],
    archerCap: 0,
    archerRig: null,
    spawnIn: 0,
    archerIn: 0,
    vitals: createKnightVitals(knightBar, KNIGHT.vitals),
    bodies: [],
  };
}

export function random(world) {
  world.seed = (Math.imul(world.seed, 1664525) + 1013904223) >>> 0;
  return world.seed / 4294967296;
}

export function removeAt(list, index) {
  list[index] = list[list.length - 1];
  list.pop();
}

export function gatherBodies(world) {
  const bodies = world.bodies;
  bodies.length = 0;
  bodies.push(world.knight);
  for (const body of world.bystanders) bodies.push(body);
  for (const spirit of world.spirits) bodies.push(spirit);
  if (world.archer) bodies.push(world.archer);
  for (const archer of world.archers) bodies.push(archer);
  return bodies;
}

export function setDepth(world, depth) {
  world.depth = depth;
  world.daniel.y = depth * DANIEL_DEPTH;
  for (const body of gatherBodies(world)) if (body !== world.daniel) keepOnFloor(body, depth);
}

// Put everyone back at the start of a night watch.
export function resetWatch(world) {
  world.vitals.reset();
  const { knight, daniel, lions, depth } = world;
  Object.assign(knight, { x: 0, y: depth * KNIGHT_START_DEPTH, vx: 0, vy: 0, aim: -Math.PI / 2, wantAim: -Math.PI / 2, shield: false, flip: false, swingTime: 99, swingResolved: true, attackPulse: false, hitPulse: false, kick: 0 });
  Object.assign(daniel, { hp: DANIEL.maxHp, flinch: 0, rise: 0, y: depth * DANIEL_DEPTH });
  lions[0].x = -1.95;
  lions[1].x = 1.95;
  lions[0].y = depth * (DANIEL_DEPTH + 0.08);
  lions[1].y = depth * (DANIEL_DEPTH + 0.12);
  lions[0].yaw = 0.55;
  lions[1].yaw = -0.55;
  for (const lion of lions) Object.assign(lion, { vx: 0, vy: 0, rest: 1, goalX: lion.x, goalY: lion.y });
  Object.assign(world, { seed: 1, wave: 0, score: 0, spirits: [], wisps: [], archer: null, arrow: null, archers: [], arrows: [], spawnIn: 0.45, archerIn: ARCHERS.firstSpawn });
}
