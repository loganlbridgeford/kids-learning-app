import { project } from "./view.js";
import { drawSheet } from "./sheet.js";

const point = { x: 0, y: 0, s: 1 };
const motion = { shift: 0, sx: 1, sy: 1, lift: 0, lean: 0, breath: 1, tail: 0 };

// Lean and forward shift (metres) for each of the eight attack frames: crouch back, snap forward, settle.
const ATTACK_LEAN = [0, -0.05, -0.13, 0.1, 0.2, 0.16, 0.08, 0.02];
const ATTACK_SHIFT = [0, -0.03, -0.07, 0.05, 0.15, 0.15, 0.08, 0.02];

function rest() {
  motion.shift = 0;
  motion.sx = 1;
  motion.sy = 1;
  motion.lift = 0;
  motion.lean = 0;
  motion.breath = 1;
  motion.tail = 0;
}

function flashed(ctx, rig, x, y, height, amount) {
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = amount;
  drawSheet(ctx, rig, x, y, height, motion);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

export function drawKnight(ctx, view, knight, now) {
  project(view, knight.x, knight.y, point);
  const { rig } = knight;
  const unit = view.ppm * point.s;
  const height = rig.sheet.worldHeight * unit;
  if (knight.shield) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(unit, view.vy);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, knight.reach, knight.aim - knight.shieldArc, knight.aim + knight.shieldArc);
    ctx.closePath();
    ctx.fillStyle = "rgba(122, 176, 236, 0.22)";
    ctx.fill();
    ctx.lineWidth = 0.04;
    ctx.strokeStyle = "rgba(210, 232, 255, 0.75)";
    ctx.stroke();
    ctx.restore();
  }
  const pose = rig.player.pose();
  rest();
  rig.flip = knight.flip;
  const step = Math.abs(Math.sin(rig.phase));
  motion.lift = -step * 0.035 * unit * rig.pace;
  motion.lean = 0.07 * rig.pace;
  motion.breath = 1 + Math.sin(now / 420) * 0.011 * (1 - rig.pace);
  if (pose.name === "attack") {
    motion.lean += ATTACK_LEAN[pose.frame];
    motion.shift = ATTACK_SHIFT[pose.frame] * unit;
  }
  const kick = knight.kick;
  motion.sx = 1 + 0.14 * kick;
  motion.sy = knight.rise * (1 - 0.14 * kick);
  motion.lean -= 0.22 * kick;
  drawSheet(ctx, rig, point.x, point.y, height, motion);
  if (kick > 0.05) flashed(ctx, rig, point.x, point.y, height, Math.min(1, kick * 0.9));
}

export function drawLion(ctx, view, lion, now) {
  project(view, lion.x, lion.y, point);
  const { rig } = lion;
  const unit = view.ppm * point.s;
  const height = rig.sheet.worldHeight * unit * lion.scale;
  rest();
  rig.flip = lion.flip;
  const pace = rig.pace;
  const t = now / 1000 + lion.phase;
  motion.lift = -Math.abs(Math.sin(rig.phase)) * 0.03 * unit * pace;
  motion.lean = Math.sin(rig.phase * 2) * 0.035 * pace + Math.sin(t * 1.3) * 0.012;
  motion.breath = 1 + Math.sin(t * 2.1) * 0.016;
  motion.tail = Math.sin(t * (2.2 + pace * 3)) * (0.1 + pace * 0.1);
  drawSheet(ctx, rig, point.x, point.y, height, motion);
}
