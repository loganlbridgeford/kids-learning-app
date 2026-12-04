import { project } from "./view.js";

const TAU = Math.PI * 2;
const SPARK_LIFE = 0.4;
const RING_LIFE = 0.35;
const SWIPE_LIFE = 0.28;
const SMOKE_LIFE = 0.55;
const PUFFS = 7;
const SMOKE_COLORS = ["rgba(232, 196, 255, 0.9)", "rgba(150, 78, 214, 0.85)", "rgba(72, 28, 120, 0.85)"];
const point = { x: 0, y: 0, s: 1 };

const sparks = Array.from({ length: 48 }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));
const rings = Array.from({ length: 8 }, () => ({ life: 0, x: 0, y: 0, hot: false }));
const swipes = Array.from({ length: 3 }, () => ({ life: 0, x: 0, y: 0, aim: 0, reach: 0 }));
const smokes = Array.from({ length: 6 }, () => ({ life: 0, x: 0, y: 0, art: "sword", meters: 1 }));
const timed = [sparks, rings, swipes, smokes];
const fading = [rings, swipes, smokes];

function take(list) {
  return list.find((item) => item.life <= 0) || list[0];
}

export function burst(x, y) {
  for (let i = 0; i < 8; i++) {
    const spark = take(sparks);
    const angle = (i / 8) * TAU;
    const speed = 0.8 + (i % 3) * 0.35;
    spark.life = SPARK_LIFE;
    spark.x = x;
    spark.y = y;
    spark.z = 0.7;
    spark.vx = Math.cos(angle) * speed;
    spark.vy = Math.sin(angle) * speed * 0.6;
    spark.vz = 0.6 + (i % 2) * 0.5;
  }
}

export function ring(x, y, hot) {
  const item = take(rings);
  item.life = RING_LIFE;
  item.x = x;
  item.y = y;
  item.hot = hot;
}

export function swipe(x, y, aim, reach) {
  const item = take(swipes);
  item.life = SWIPE_LIFE;
  item.x = x;
  item.y = y;
  item.aim = aim;
  item.reach = reach;
}

export function smoke(spirit, meters) {
  const item = take(smokes);
  item.life = SMOKE_LIFE;
  item.x = spirit.x;
  item.y = spirit.y;
  item.art = spirit.art;
  item.meters = meters;
}

export function clearFx() {
  for (const list of timed) for (const item of list) item.life = 0;
}

export function updateFx(dt) {
  for (const spark of sparks) {
    if (spark.life <= 0) continue;
    spark.life -= dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vz -= 2.6 * dt;
    spark.z = Math.max(0, spark.z + spark.vz * dt);
  }
  for (const list of fading) for (const item of list) if (item.life > 0) item.life -= dt;
}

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
