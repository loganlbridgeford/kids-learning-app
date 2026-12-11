import { FLOOR_HALF_WIDTH } from "./config.js";

const FAR_SCALE = 0.8;
const SQUASH = 0.64;
const SIDE_WALL = 0.5;

export const WALL_RISE = 1.7;

export function createView() {
  return { w: 1, h: 1, dpr: 1, cx: 0, ppm: 60, vy: 38, farY: 0, nearY: 1, depth: 8, top: 0 };
}

export function fitView(view, canvas, hudBottom) {
  const box = canvas.getBoundingClientRect();
  view.dpr = Math.min(window.devicePixelRatio || 1, 2);
  view.w = box.width;
  view.h = box.height;
  canvas.width = Math.round(view.w * view.dpr);
  canvas.height = Math.round(view.h * view.dpr);
  view.cx = view.w / 2;
  view.top = hudBottom;
  view.ppm = view.w / (2 * (FLOOR_HALF_WIDTH + SIDE_WALL));
  view.farY = Math.round(hudBottom + Math.max(44, Math.min(78, view.h * 0.1)));
  view.nearY = view.h - 2;
  view.vy = view.ppm * SQUASH;
  view.depth = (view.nearY - view.farY) / view.vy;
}

// Ground plane to screen: x is metres across, y is metres away from the far wall.
export function project(view, x, y, out) {
  const t = y / view.depth;
  out.s = FAR_SCALE + (1 - FAR_SCALE) * t;
  out.x = view.cx + x * view.ppm * out.s;
  out.y = view.farY + t * (view.nearY - view.farY);
  return out;
}
