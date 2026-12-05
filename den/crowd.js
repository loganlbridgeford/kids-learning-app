import { FLOOR_HALF_WIDTH } from "./config.js";

const SLIP_MARGIN = 0.2;
const SLIP_RAMP = 0.16;
const SOFTNESS = 9;
export const FAR_LIMIT = 0.32;
const NEAR_LIMIT = 0.12;

// Bend a wanted velocity around anything in the way so movers slide past it instead of stopping.
export function steerAround(me, want, bodies, ignore) {
  for (let i = 0; i < bodies.length; i++) {
    const other = bodies[i];
    if (other === me || other === ignore) continue;
    const dx = me.x - other.x;
    const dy = me.y - other.y;
    const gap = me.r + other.r + SLIP_MARGIN;
    const d2 = dx * dx + dy * dy;
    if (d2 >= gap * gap) continue;
    const d = Math.sqrt(d2) || 1e-4;
    const nx = dx / d;
    const ny = dy / d;
    const into = -(want.x * nx + want.y * ny);
    if (into <= 0) continue;
    const share = Math.min(1, (gap - d) / SLIP_RAMP) * into;
    const side = want.x * -ny + want.y * nx;
    const way = side === 0 ? (-ny >= 0 ? 1 : -1) : Math.sign(side);
    want.x += nx * share - ny * way * share;
    want.y += ny * share + nx * way * share;
  }
}

// Gently push overlapping bodies apart; heavier bodies give way less, static ones never.
export function separate(bodies, dt) {
  const ease = Math.min(1, SOFTNESS * dt);
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i];
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const min = a.r + b.r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const ia = a.mass === Infinity ? 0 : 1 / a.mass;
      const ib = b.mass === Infinity ? 0 : 1 / b.mass;
      if (ia + ib === 0) continue;
      const d = Math.sqrt(d2) || 1e-4;
      const push = ((min - d) * ease) / (ia + ib);
      const nx = d2 === 0 ? 1 : dx / d;
      const ny = d2 === 0 ? 0 : dy / d;
      a.x -= nx * push * ia;
      a.y -= ny * push * ia;
      b.x += nx * push * ib;
      b.y += ny * push * ib;
    }
  }
}

export function keepOnFloor(body, depth) {
  const reach = FLOOR_HALF_WIDTH - body.r * 0.7;
  if (body.x > reach) {
    body.x = reach;
    if (body.vx > 0) body.vx = 0;
  } else if (body.x < -reach) {
    body.x = -reach;
    if (body.vx < 0) body.vx = 0;
  }
  const near = depth - NEAR_LIMIT;
  if (body.y > near) {
    body.y = near;
    if (body.vy > 0) body.vy = 0;
  } else if (body.y < FAR_LIMIT) {
    body.y = FAR_LIMIT;
    if (body.vy < 0) body.vy = 0;
  }
}

// Move velocity toward a target with separate acceleration and braking rates.
export function approachVelocity(body, wantX, wantY, accel, brake, dt) {
  const dx = wantX - body.vx;
  const dy = wantY - body.vy;
  const gap = Math.hypot(dx, dy);
  if (gap < 1e-6) return;
  const speeding = Math.hypot(wantX, wantY) > Math.hypot(body.vx, body.vy);
  const step = (speeding ? accel : brake) * dt;
  const k = gap <= step ? 1 : step / gap;
  body.vx += dx * k;
  body.vy += dy * k;
}
