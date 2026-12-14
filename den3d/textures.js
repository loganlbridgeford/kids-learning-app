import { CanvasTexture, SRGBColorSpace } from "./vendor/three.min.js";

const PX_PER_METRE = 128;
const SLAB_COLORS = [[126, 98, 70], [116, 90, 65], [134, 106, 76], [108, 84, 60], [122, 95, 68]];

// Small seeded generator so the floor looks the same on every load.
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slabPath(g, x, y, w, h, jitter, rand) {
  const c = () => (rand() - 0.5) * jitter;
  const p = [[x + c(), y + c()], [x + w + c(), y + c()], [x + w + c(), y + h + c()], [x + c(), y + h + c()]];
  const radius = 5 + rand() * 5;
  g.beginPath();
  g.moveTo((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2);
  for (let i = 1; i <= 4; i++) g.arcTo(p[i % 4][0], p[i % 4][1], p[(i + 1) % 4][0], p[(i + 1) % 4][1], radius);
  g.closePath();
}

// Rows of irregular flagstones with mortar, edge wear, cracks, stains and loose straw.
export function createFloorTextures(width, depth, seed = 7) {
  const rand = seeded(seed);
  const w = Math.round(width * PX_PER_METRE);
  const h = Math.round(depth * PX_PER_METRE);
  const color = document.createElement("canvas");
  const bump = document.createElement("canvas");
  color.width = bump.width = w;
  color.height = bump.height = h;
  const g = color.getContext("2d");
  const b = bump.getContext("2d");
  g.fillStyle = "#2c231c";
  g.fillRect(0, 0, w, h);
  b.fillStyle = "#000";
  b.fillRect(0, 0, w, h);

  let y = -20;
  while (y < h) {
    const rowH = (0.55 + rand() * 0.3) * PX_PER_METRE;
    let x = -rand() * 0.5 * PX_PER_METRE;
    while (x < w) {
      const slabW = (0.6 + rand() * 0.55) * PX_PER_METRE;
      const base = SLAB_COLORS[Math.floor(rand() * SLAB_COLORS.length)];
      const shade = 0.88 + rand() * 0.28;
      const gap = 3;
      const sx = x + gap;
      const sy = y + gap;
      const sw = slabW - gap * 2;
      const sh = rowH - gap * 2;
      slabPath(g, sx, sy, sw, sh, 6, rand);
      const lit = g.createLinearGradient(sx, sy, sx + sw * 0.6, sy + sh);
      lit.addColorStop(0, `rgb(${Math.min(255, base[0] * shade * 1.15)}, ${Math.min(255, base[1] * shade * 1.15)}, ${Math.min(255, base[2] * shade * 1.2)})`);
      lit.addColorStop(1, `rgb(${base[0] * shade}, ${base[1] * shade}, ${base[2] * shade * 1.05})`);
      g.fillStyle = lit;
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = "rgba(24, 16, 10, 0.6)";
      g.stroke();
      g.lineWidth = 1.5;
      g.strokeStyle = "rgba(255, 236, 200, 0.2)";
      g.save();
      g.translate(-1.5, -1.5);
      slabPath(g, sx, sy, sw, sh, 0, rand);
      g.stroke();
      g.restore();

      const level = 150 + Math.floor(rand() * 70);
      slabPath(b, sx, sy, sw, sh, 6, rand);
      b.shadowColor = `rgb(${level}, ${level}, ${level})`;
      b.shadowBlur = 9;
      b.fillStyle = `rgb(${level}, ${level}, ${level})`;
      b.fill();
      b.shadowBlur = 0;
      x += slabW;
    }
    y += rowH;
  }

  const areaScale = Math.max(1, (width * depth) / 50);
  for (let i = 0; i < Math.round(26 * areaScale); i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const r = (0.25 + rand() * 0.55) * PX_PER_METRE;
    const stain = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    stain.addColorStop(0, "rgba(30, 20, 10, 0.21)");
    stain.addColorStop(1, "rgba(30, 20, 10, 0)");
    g.fillStyle = stain;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // Subtle sandy pit dust & worn stone patches across the larger floor so no section reads bare
  for (let i = 0; i < Math.round(14 * areaScale); i++) {
    const cx = (0.12 + rand() * 0.76) * w;
    const cy = (0.10 + rand() * 0.80) * h;
    const r = (0.35 + rand() * 0.65) * PX_PER_METRE;
    const dust = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    dust.addColorStop(0, "rgba(182, 146, 98, 0.11)");
    dust.addColorStop(1, "rgba(182, 146, 98, 0)");
    g.fillStyle = dust;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  for (let i = 0; i < Math.round(9000 * areaScale); i++) {
    const light = rand() > 0.5;
    g.fillStyle = light ? "rgba(255, 240, 210, 0.12)" : "rgba(20, 12, 6, 0.2)";
    g.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1 + rand() * 1.4);
  }
  g.lineCap = "round";
  for (let i = 0; i < Math.round(14 * areaScale); i++) {
    let px = rand() * w;
    let py = rand() * h;
    let angle = rand() * Math.PI * 2;
    g.beginPath();
    g.moveTo(px, py);
    for (let step = 0; step < 5; step++) {
      angle += (rand() - 0.5) * 1.1;
      px += Math.cos(angle) * 11;
      py += Math.sin(angle) * 11;
      g.lineTo(px, py);
    }
    g.lineWidth = 1.4;
    g.strokeStyle = "rgba(20, 12, 6, 0.6)";
    g.stroke();
    b.lineWidth = 3;
    b.strokeStyle = "rgba(0, 0, 0, 0.7)";
    b.stroke();
  }

  // Damp pit perimeter grime darkening around wall bases so the floor reads as the bottom of a sunken pit
  const edgeX = g.createLinearGradient(0, 0, w, 0);
  edgeX.addColorStop(0, "rgba(18, 12, 8, 0.42)");
  edgeX.addColorStop(0.14, "rgba(18, 12, 8, 0)");
  edgeX.addColorStop(0.86, "rgba(18, 12, 8, 0)");
  edgeX.addColorStop(1, "rgba(18, 12, 8, 0.42)");
  g.fillStyle = edgeX;
  g.fillRect(0, 0, w, h);

  const edgeTop = g.createLinearGradient(0, 0, 0, h * 0.22);
  edgeTop.addColorStop(0, "rgba(16, 11, 8, 0.45)");
  edgeTop.addColorStop(1, "rgba(16, 11, 8, 0)");
  g.fillStyle = edgeTop;
  g.fillRect(0, 0, w, h * 0.22);

  const map = new CanvasTexture(color);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return { map, bump: new CanvasTexture(bump) };
}
