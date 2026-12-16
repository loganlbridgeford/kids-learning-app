export const TAU = Math.PI * 2;
const SPARK_LIFE = 0.4;
export const RING_LIFE = 0.35;
export const SWIPE_LIFE = 0.28;
export const SMOKE_LIFE = 0.55;

export const sparks = Array.from({ length: 48 }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));
export const rings = Array.from({ length: 8 }, () => ({ life: 0, x: 0, y: 0, hot: false }));
export const swipes = Array.from({ length: 3 }, () => ({ life: 0, x: 0, y: 0, aim: 0, reach: 0 }));
export const smokes = Array.from({ length: 6 }, () => ({ life: 0, x: 0, y: 0, art: "sword", meters: 1 }));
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
