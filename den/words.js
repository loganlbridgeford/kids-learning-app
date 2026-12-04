import { project } from "./view.js";

const LIFE = 0.7;
const point = { x: 0, y: 0, s: 1 };
const words = Array.from({ length: 6 }, () => ({ life: 0, x: 0, y: 0, rise: 0, text: "" }));
let oldest = 0;

// Short floating labels sit next to the event instead of covering the play area.
export function floatText(x, y, text, rise) {
  const word = words[oldest];
  oldest = (oldest + 1) % words.length;
  word.life = LIFE;
  word.x = x;
  word.y = y;
  word.rise = rise;
  word.text = text;
}

export function clearWords() {
  for (const word of words) word.life = 0;
}

export function updateWords(dt) {
  for (const word of words) if (word.life > 0) word.life -= dt;
}

export function drawWords(ctx, view) {
  ctx.font = "800 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(20, 14, 8, 0.85)";
  ctx.fillStyle = "#f6dd9a";
  for (const word of words) {
    if (word.life <= 0) continue;
    const u = 1 - word.life / LIFE;
    project(view, word.x, word.y, point);
    const y = point.y - word.rise * view.ppm * point.s - u * 22;
    ctx.globalAlpha = Math.min(1, (1 - u) * 2.4);
    ctx.strokeText(word.text, point.x, y);
    ctx.fillText(word.text, point.x, y);
  }
  ctx.globalAlpha = 1;
}
