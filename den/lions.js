import { LION } from "./config.js";
import { approachVelocity, steerAround } from "./crowd.js";
import { random } from "./world.js";

const want = { x: 0, y: 0 };

function chooseGoal(world, lion) {
  const { daniel, depth } = world;
  for (let tries = 0; tries < 6; tries++) {
    const x = (random(world) * 2 - 1) * LION.wanderRadius;
    const y = depth * (0.16 + random(world) * 0.42);
    if (Math.hypot(x - daniel.x, y - daniel.y) > daniel.r + 1) {
      lion.goalX = x;
      lion.goalY = y;
      return;
    }
  }
}

// Lions pad around Daniel on their own paths and never stand still for long.
export function updateLions(world, dt) {
  for (const lion of world.lions) {
    const dx = lion.goalX - lion.x;
    const dy = lion.goalY - lion.y;
    const dist = Math.hypot(dx, dy);
    want.x = 0;
    want.y = 0;
    if (lion.rest > 0) lion.rest -= dt;
    else if (dist < 0.15) {
      lion.rest = 1.5 + random(world) * 3;
      chooseGoal(world, lion);
    } else {
      const speed = LION.speed * Math.min(1, dist / 0.8);
      want.x = (dx / dist) * speed;
      want.y = (dy / dist) * speed;
      steerAround(lion, want, world.bodies, null);
    }
    approachVelocity(lion, want.x, want.y, 1.1, 1.8, dt);
    lion.x += lion.vx * dt;
    lion.y += lion.vy * dt;
    if (Math.abs(lion.vx) > 0.04) lion.flip = lion.vx < 0;
  }
}
