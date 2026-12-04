import { DANIEL, SPIRIT } from "./config.js";
import { project } from "./view.js";
import { drawSheetFrame } from "./art.js";
import { SWORD_HITS } from "../sword-hit.js";

const TAU = Math.PI * 2;
const HEM_BANDS = 10;
const point = { x: 0, y: 0, s: 1 };

const spiritGlow = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const g = canvas.getContext("2d");
  const fade = g.createRadialGradient(48, 48, 2, 48, 48, 48);
  fade.addColorStop(0, "rgba(190, 124, 255, 0.95)");
  fade.addColorStop(1, "rgba(190, 124, 255, 0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 96, 96);
  return canvas;
})();

function groundShadow(ctx, view, x, y, radius, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#05060a";
  ctx.beginPath();
  ctx.ellipse(x, y, radius * view.ppm * point.s, radius * view.vy, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawBone(ctx, img, width, height, pivot, rotation, lift) {
  const k = height / img.height;
  const px = -width / 2 + pivot[0] * k;
  const py = -height + pivot[1] * k + lift;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(rotation);
  ctx.translate(-px, -py - lift);
  ctx.drawImage(img, -width / 2, -height + lift, width, height);
  ctx.restore();
}

export function drawKnight(ctx, view, knight) {
  project(view, knight.x, knight.y, point);
  const rig = knight.rig;
  const height = rig.sheet.worldHeight * view.ppm * point.s;
  if (knight.shield) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(view.ppm * point.s, view.vy);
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
  groundShadow(ctx, view, point.x, point.y, 0.42, 0.42);
  rig.flip = knight.flip;
  drawSheetFrame(ctx, rig, point.x, point.y, height, knight.rise);
}

export function drawLion(ctx, view, lion) {
  project(view, lion.x, lion.y, point);
  const height = lion.rig.sheet.worldHeight * view.ppm * point.s;
  groundShadow(ctx, view, point.x, point.y, lion.shadow, 0.4);
  lion.rig.flip = lion.flip;
  drawSheetFrame(ctx, lion.rig, point.x, point.y, height, 1);
}

export function drawDaniel(ctx, view, parts, daniel, now) {
  project(view, daniel.x, daniel.y, point);
  const rise = daniel.rise;
  const breath = Math.sin(now / 480) * (1 - rise);
  const pray = Math.sin(now / 360);
  const body = parts["daniel-body"];
  const height = (DANIEL.height + rise * 0.3) * view.ppm * point.s;
  const width = body.width * (height / body.height);
  groundShadow(ctx, view, point.x, point.y, 0.5, 0.4);
  ctx.save();
  ctx.translate(point.x, point.y - rise * 0.2 * view.vy + breath * 1.6);
  if (daniel.flinch > 0) {
    ctx.translate(daniel.flinch * 5, daniel.flinch * 4);
    ctx.rotate(-0.14 * daniel.flinch);
  }
  ctx.scale(1 + breath * 0.03, 1 + breath * 0.028 + rise * 0.08);
  drawBone(ctx, body, width, height, [0, 0], 0, 0);
  drawBone(ctx, parts["daniel-head"], width, height, [209, 156], breath * 0.1, breath * -3 - daniel.flinch * 3);
  drawBone(ctx, parts["daniel-hands"], width, height, [259, 145], pray * 0.2, pray * 3);
  if (rise > 0.35) {
    const calm = parts["daniel-calm"];
    const calmHeight = height * 1.1;
    ctx.globalAlpha = Math.min(1, (rise - 0.35) / 0.5);
    ctx.drawImage(calm, (-calm.width * calmHeight) / calm.height / 2, -calmHeight, (calm.width * calmHeight) / calm.height, calmHeight);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Spirits hover and sway; wind-up, lunge and recoil are drawn from their combat state.
export function drawSpirit(ctx, view, parts, spirit, now) {
  project(view, spirit.x, spirit.y, point);
  const img = parts["spirit-" + spirit.art];
  const unit = view.ppm * point.s;
  const meters = SPIRIT.heights[spirit.kind];
  const height = meters * unit;
  const width = img.width * (height / img.height);
  const hover = (0.14 + Math.sin(now / 420 + spirit.phase) * 0.05) * unit;
  const wind = spirit.windup > 0 ? 1 - spirit.windup / SPIRIT.windup : 0;
  const swing = spirit.swing > 0 ? 1 - spirit.swing / SPIRIT.swingSec : 0;
  const lunge = Math.sin(Math.min(1, swing / 0.55) * Math.PI) * 0.3 * unit;
  const recoil = spirit.stagger > 0 ? Math.min(1, spirit.stagger * 2.2) : 0;
  const side = spirit.flip ? 1 : -1;
  groundShadow(ctx, view, point.x, point.y, meters * 0.28, 0.34);
  ctx.save();
  ctx.translate(point.x + side * (lunge - recoil * 0.2 * unit), point.y - hover);
  ctx.rotate(Math.max(-0.2, Math.min(0.2, spirit.vx * 0.18)));
  if (spirit.flip) ctx.scale(-1, 1);
  ctx.rotate(-wind * 0.32 + Math.sin(swing * Math.PI) * 0.35);
  if (wind > 0.15) {
    const glow = height * 0.7;
    ctx.globalAlpha = 0.25 + wind * 0.6;
    ctx.drawImage(spiritGlow, -glow / 2, -height * 0.9, glow, glow);
    ctx.globalAlpha = 1;
  }
  const energy = 1 + Math.hypot(spirit.vx, spirit.vy) * 1.5;
  drawHem(ctx, img, width, height, now, spirit.phase, energy);
  if (recoil > 0.2) {
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = recoil * 0.7;
    drawHem(ctx, img, width, height, now, spirit.phase, 1);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.restore();
  if (spirit.kind === "sword") drawPips(ctx, point.x, point.y - hover - height - 8, spirit.hits);
}

function drawHem(ctx, img, width, height, now, phase, energy) {
  const bandSrc = img.height / HEM_BANDS;
  const bandDst = height / HEM_BANDS;
  for (let i = 0; i < HEM_BANDS; i++) {
    const hem = i / HEM_BANDS;
    const wave = hem > 0.62 ? Math.sin(now / 260 + phase + i * 0.7) * (hem - 0.62) * 0.035 * width * energy : 0;
    const sy = Math.floor(i * bandSrc);
    ctx.drawImage(img, 0, sy, img.width, Math.min(Math.ceil(bandSrc), img.height - sy), -width / 2 + wave, -height + i * bandDst, width, bandDst + 1.2);
  }
}

function drawPips(ctx, x, y, hits) {
  for (let i = 0; i < SWORD_HITS; i++) {
    ctx.fillStyle = i < hits ? "#f2d48a" : "#2a2018";
    ctx.beginPath();
    ctx.arc(x + (i - (SWORD_HITS - 1) / 2) * 7, y, 2.4, 0, TAU);
    ctx.fill();
  }
}

export function drawArrow(ctx, view, arrow) {
  project(view, arrow.x, arrow.y, point);
  const lift = 0.7 * view.ppm * point.s;
  ctx.save();
  ctx.translate(point.x, point.y - lift);
  ctx.rotate(Math.atan2(arrow.dy * view.vy, arrow.dx * view.ppm * point.s));
  ctx.strokeStyle = "#e4dcc8";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(8, 0);
  ctx.stroke();
  ctx.fillStyle = "#d9d0bc";
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(2, -4);
  ctx.lineTo(2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
