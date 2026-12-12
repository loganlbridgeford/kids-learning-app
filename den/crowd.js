import { FLOOR_HALF_WIDTH } from "./config.js";

const SLIP_MARGIN = 0.22;
const SLIP_RAMP = 0.18;
const SOFTNESS = 22;
export const FAR_LIMIT = 0.42;
const NEAR_LIMIT = 0.24;

// Closest point on body's oriented spine segment (or center if circular) to (px, py).
export function projectOnSpine(body, px, py, out) {
  const hl = body.halfLen || 0;
  if (!hl) {
    out.x = body.x;
    out.y = body.y;
    return;
  }
  const fx = Math.sin(body.yaw || 0);
  const fy = Math.cos(body.yaw || 0);
  const t = Math.max(-hl, Math.min(hl, (px - body.x) * fx + (py - body.y) * fy));
  out.x = body.x + fx * t;
  out.y = body.y + fy * t;
}

const ptA = { x: 0, y: 0 };
const ptB = { x: 0, y: 0 };

// Closest pair of points between two circles or oriented capsules.
function closestPair(a, b) {
  ptA.x = a.x;
  ptA.y = a.y;
  ptB.x = b.x;
  ptB.y = b.y;
  const rounds = (a.halfLen ? 1 : 0) + (b.halfLen ? 1 : 0);
  for (let i = 0; i < rounds + 1; i++) {
    projectOnSpine(a, ptB.x, ptB.y, ptA);
    projectOnSpine(b, ptA.x, ptA.y, ptB);
  }
}

// Bend a wanted velocity around anything in the way so movers slide past it instead of stopping.
export function steerAround(me, want, bodies, ignore) {
  for (let i = 0; i < bodies.length; i++) {
    const other = bodies[i];
    if (other === me || other === ignore) continue;
    closestPair(me, other);
    const dx = ptA.x - ptB.x;
    const dy = ptA.y - ptB.y;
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

// Push overlapping bodies apart smoothly while enforcing zero visible clipping.
export function separate(bodies, dt) {
  const ease = Math.min(1, SOFTNESS * dt);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        closestPair(a, b);
        const dx = ptB.x - ptA.x;
        const dy = ptB.y - ptA.y;
        const min = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) continue;
        const ia = a.mass === Infinity ? 0 : 1 / a.mass;
        const ib = b.mass === Infinity ? 0 : 1 / b.mass;
        if (ia + ib === 0) continue;
        const d = Math.sqrt(d2) || 1e-4;
        const overlap = min - d;
        const step = pass === 0 ? Math.max(overlap * ease, overlap - 0.015) : overlap;
        const push = step / (ia + ib);
        const nx = d2 === 0 ? 1 : dx / d;
        const ny = d2 === 0 ? 0 : dy / d;
        a.x -= nx * push * ia;
        a.y -= ny * push * ia;
        b.x += nx * push * ib;
        b.y += ny * push * ib;
      }
    }
  }
}

const CORNER_HAY_X = FLOOR_HALF_WIDTH - 0.14;
const CORNER_HAY_Y = FAR_LIMIT - 0.06;
const CORNER_HAY_R = 0.62;

export function keepOnFloor(body, depth) {
  const hl = body.halfLen || 0;
  const ex = hl ? Math.abs(Math.sin(body.yaw || 0)) * hl + body.r : body.r;
  const ey = hl ? Math.abs(Math.cos(body.yaw || 0)) * hl + body.r : body.r;
  const reach = FLOOR_HALF_WIDTH - ex;
  if (body.x > reach) {
    body.x = reach;
    if (body.vx > 0) body.vx = 0;
  } else if (body.x < -reach) {
    body.x = -reach;
    if (body.vx < 0) body.vx = 0;
  }
  const near = depth - NEAR_LIMIT - ey;
  const far = FAR_LIMIT + (hl ? ey - body.r : 0);
  if (body.y > near) {
    body.y = near;
    if (body.vy > 0) body.vy = 0;
  } else if (body.y < far) {
    body.y = far;
    if (body.vy < 0) body.vy = 0;
  }

  // Smoothly slide movers around the far-corner hay piles and boulders so boots/capes never clip into them.
  const minDist = CORNER_HAY_R + body.r;
  for (const side of [-1, 1]) {
    const cx = side * CORNER_HAY_X;
    const dx = body.x - cx;
    const dy = body.y - CORNER_HAY_Y;
    const d2 = dx * dx + dy * dy;
    if (d2 >= minDist * minDist) continue;
    const d = Math.sqrt(d2) || 1e-4;
    const nx = dx / d;
    const ny = dy / d;
    body.x = cx + nx * minDist;
    body.y = CORNER_HAY_Y + ny * minDist;
    const into = body.vx * nx + body.vy * ny;
    if (into < 0) {
      body.vx -= into * nx;
      body.vy -= into * ny;
    }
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
