import { whoosh, hitSound } from "./sfx.js";

const DUR = 0.42;
const WIND = 0.07;
const IMPACT = 0.12;
const STOP = 0.06;
const BLEND = 0.08;

let delay = 0;
let active = null;
const waiting = [];

export function setHitDelay(seconds) {
  delay = seconds;
}

export function focusSword(group) {
  active = group;
}

export function beginSwing(group) {
  const ud = group.userData;
  const phase = ud.swingPhase || 0;
  if (phase > 0.05 && group.rotation) {
    ud.blendFromX = group.rotation.x;
    ud.blendFromY = group.rotation.y;
    ud.blendFromZ = group.rotation.z;
    ud.blend = BLEND;
  } else {
    ud.blend = 0;
  }
  ud.contact = false;
  ud.hitNoted = false;
  ud.trail = [];
  ud.swingId = (ud.swingId || 0) + 1;
  active = group;
  whoosh();
}

export function landHit() {
  if (!active || active.userData.hitNoted) return;
  active.userData.hitNoted = true;
  active.userData.contact = true;
  hitSound();
}

export function deferHit(fn) {
  if (delay <= 0) {
    fn();
    return;
  }
  waiting.push({ fn, t: delay });
}

export function tickDefers(dt) {
  for (let i = waiting.length - 1; i >= 0; i--) {
    waiting[i].t -= dt;
    if (waiting[i].t > 0) continue;
    const fn = waiting[i].fn;
    waiting.splice(i, 1);
    fn();
  }
}

function shape(u) {
  const wind = WIND / DUR;
  const hit = IMPACT / DUR;
  if (u <= wind) {
    const t = u / wind;
    const e = 1 - (1 - t) * (1 - t);
    return { back: e, strike: 0, glow: 0.16 + e * 0.28 };
  }
  if (u <= hit) {
    const t = (u - wind) / (hit - wind);
    const e = t * t;
    return { back: 1 - e, strike: e, glow: 0.5 + e * 0.5 };
  }
  const t = Math.min(1, (u - hit) / (1 - hit));
  const settle = (1 - t) * (1 - t);
  const over = Math.sin(t * Math.PI) * 0.14 * (1 - t);
  return { back: 0, strike: settle + over, glow: (1 - t) * 0.5 };
}

export const SWING_DUR = DUR;
export const SWING_IMPACT = IMPACT;

export function swingElapsed(phase, contact) {
  let elapsed = phase * DUR;
  if (contact && elapsed >= IMPACT && elapsed < IMPACT + STOP) elapsed = IMPACT;
  else if (contact && elapsed >= IMPACT + STOP) {
    const u = (elapsed - IMPACT - STOP) / (DUR - IMPACT - STOP);
    elapsed = IMPACT + u * (DUR - IMPACT);
  }
  return Math.max(0, Math.min(DUR, elapsed));
}

export function poseFromPhase(phase) {
  return shape(swingElapsed(phase, !!(active && active.userData.contact)) / DUR);
}

export function afterPose(group, dt) {
  const ud = group.userData;
  if (!(ud.blend > 0)) return;
  const tx = group.rotation.x;
  const ty = group.rotation.y;
  const tz = group.rotation.z;
  ud.blend = Math.max(0, ud.blend - dt);
  const k = 1 - ud.blend / BLEND;
  const s = k * k * (3 - 2 * k);
  group.rotation.x = ud.blendFromX + (tx - ud.blendFromX) * s;
  group.rotation.y = ud.blendFromY + (ty - ud.blendFromY) * s;
  group.rotation.z = ud.blendFromZ + (tz - ud.blendFromZ) * s;
}

export function clearTrail(group) {
  if (group && group.userData) group.userData.trail = [];
}
