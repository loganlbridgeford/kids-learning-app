import { RING_LIFE, SMOKE_LIFE, SWIPE_LIFE, TAU, rings, smokes, sparks, swipes } from "./fx.js";
import { WORD_LIFE, words } from "./words.js";
import { project } from "./view.js";

const PUFFS = 7;
const SMOKE_COLORS = ["rgba(232, 196, 255, 0.9)", "rgba(150, 78, 214, 0.85)", "rgba(72, 28, 120, 0.85)"];
const point = { x: 0, y: 0, s: 1 };

function drawSparks(ctx, view) {
  ctx.fillStyle = "#f2d48a";
  for (const spark of sparks) {
    if (spark.life <= 0) continue;
    project(view, spark.x, spark.y, point);
    ctx.globalAlpha = Math.min(1, spark.life * 2.5);
    ctx.beginPath();
    ctx.arc(point.x, point.y - spark.z * view.ppm * point.s, 3, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawGroundFx(ctx, view) {
  for (const ring of rings) {
    if (ring.life <= 0) continue;
    const u = 1 - ring.life / RING_LIFE;
    project(view, ring.x, ring.y, point);
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = ring.hot ? "#f2d48a" : "#f4ecd6";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y, (0.25 + u * 0.6) * view.ppm * point.s, (0.25 + u * 0.6) * view.vy, 0, 0, TAU);
    ctx.stroke();
  }
  for (const swipe of swipes) {
    if (swipe.life <= 0) continue;
    const u = 1 - swipe.life / SWIPE_LIFE;
    project(view, swipe.x, swipe.y, point);
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(view.ppm * point.s, view.vy);
    ctx.lineCap = "round";
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = "#ffb54a";
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    ctx.arc(0, 0, swipe.reach * 0.85, swipe.aim - 1 + u * 1.4, swipe.aim - 0.2 + u * 1.2);
    ctx.stroke();
    ctx.strokeStyle = "#fff8e2";
    ctx.lineWidth = 0.07;
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawSmoke(ctx, view, parts) {
  for (const item of smokes) {
    if (item.life <= 0) continue;
    const u = 1 - item.life / SMOKE_LIFE;
    project(view, item.x, item.y, point);
    const unit = view.ppm * point.s;
    const img = parts["spirit-" + item.art];
    const fade = Math.max(0, 1 - u * 1.7);
    if (fade > 0.05) {
      const height = item.meters * unit * (1 - u * 0.35);
      ctx.globalAlpha = fade * 0.95;
      const width = (img.width * height) / img.height * (1 + u * 0.2);
      ctx.drawImage(img, point.x - width / 2, point.y - u * 0.3 * unit - height, width, height);
    }
    for (let n = 0; n < PUFFS; n++) {
      const angle = (n / PUFFS) * TAU + u * 2.1;
      const spread = (0.12 + u * (0.3 + (n % 5) * 0.16)) * unit;
      const radius = (0.16 + (n % 4) * 0.07) * (0.55 + u * 0.6) * unit;
      ctx.globalAlpha = Math.max(0, (1 - u) * 0.65);
      ctx.fillStyle = SMOKE_COLORS[n % 3];
      ctx.beginPath();
      ctx.ellipse(point.x + Math.cos(angle) * spread, point.y - 0.55 * unit - Math.sin(angle) * spread * 0.7 - u * 0.25 * unit, radius, radius * 0.78, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawAirFx(ctx, view, parts) {
  drawSmoke(ctx, view, parts);
  drawSparks(ctx, view);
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
    const u = 1 - word.life / WORD_LIFE;
    project(view, word.x, word.y, point);
    const half = ctx.measureText(word.text).width / 2 + 6;
    const x = Math.min(Math.max(point.x, half), view.w - half);
    const y = Math.min(Math.max(point.y - word.rise * view.ppm * point.s - u * 22, view.top + 18), view.h - 6);
    ctx.globalAlpha = Math.min(1, (1 - u) * 2.4);
    ctx.strokeText(word.text, x, y);
    ctx.fillText(word.text, x, y);
  }
  ctx.globalAlpha = 1;
}
