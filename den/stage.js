import { FLOOR_HALF_WIDTH, WALL_RISE, project } from "./view.js";
import { SPAWN_DOORS } from "./config.js";

const LEAN = 1.26;
const STONE = [60, 65, 78];
const MORTAR = "#0d0f15";

function noise(a, b = 0, c = 0) {
  let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 13, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function tone(base, light, jitter) {
  const k = light * (1 + jitter);
  return "rgb(" + Math.round(base[0] * k) + "," + Math.round(base[1] * k) + "," + Math.round(base[2] * k) + ")";
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// A wall face is four screen points; (along, up) in 0..1 walk across it.
function facePoint(face, along, up, out) {
  out.x = lerp(lerp(face.b0.x, face.b1.x, along), lerp(face.t0.x, face.t1.x, along), up);
  out.y = lerp(lerp(face.b0.y, face.b1.y, along), lerp(face.t0.y, face.t1.y, along), up);
  return out;
}

function makeFace(b0, b1, view, centerX) {
  const lean = (p, rise) => ({ x: centerX + (p.x - centerX) * LEAN, y: p.y - rise });
  const rise = (s) => WALL_RISE * view.ppm * s * 0.78;
  return { b0, b1, t0: lean(b0, rise(b0.s)), t1: lean(b1, rise(b1.s)) };
}

function drawBlocks(g, face, seed, blockLength, courses) {
  const corners = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
  for (let row = 0; row < courses; row++) {
    const lo = row / courses;
    const hi = (row + 1) / courses;
    let at = -noise(seed, row) * blockLength;
    for (let col = 0; at < 1; col++) {
      const width = blockLength * (0.75 + noise(seed, row, col) * 0.6);
      const a0 = Math.max(0, at);
      const a1 = Math.min(1, at + width);
      at += width;
      if (a1 - a0 < 0.01) continue;
      facePoint(face, a0, lo, corners[0]);
      facePoint(face, a1, lo, corners[1]);
      facePoint(face, a1, hi, corners[2]);
      facePoint(face, a0, hi, corners[3]);
      const light = 1.05 - hi * 0.42;
      g.beginPath();
      g.moveTo(corners[0].x, corners[0].y);
      for (let i = 1; i < 4; i++) g.lineTo(corners[i].x, corners[i].y);
      g.closePath();
      g.fillStyle = tone(STONE, light, (noise(seed, row, col + 40) - 0.5) * 0.22);
      g.fill();
      g.strokeStyle = MORTAR;
      g.lineWidth = 1.4;
      g.stroke();
      g.beginPath();
      g.moveTo(corners[3].x, corners[3].y);
      g.lineTo(corners[2].x, corners[2].y);
      g.strokeStyle = "rgba(170, 190, 225, 0.14)";
      g.lineWidth = 1;
      g.stroke();
    }
  }
}

function drawFloor(g, view, depth) {
  const pt = { x: 0, y: 0, s: 1 };
  const hw = FLOOR_HALF_WIDTH;
  const quad = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
  let row = 0;
  for (let y0 = 0; y0 < depth; row++) {
    const y1 = Math.min(depth, y0 + 0.85 + noise(row, 1) * 0.5);
    let x = -hw - noise(row, 2) * 0.7;
    for (let col = 0; x < hw; col++) {
      const width = 0.75 + noise(row, col, 3) * 0.7;
      const x0 = Math.max(-hw, x) + 0.03;
      const x1 = Math.min(hw, x + width) - 0.03;
      x += width;
      if (x1 - x0 < 0.12) continue;
      const ya = y0 + 0.03;
      const yb = y1 - 0.03;
      const spots = [[x0, ya], [x1, ya], [x1, yb], [x0, yb]];
      for (let i = 0; i < 4; i++) {
        project(view, spots[i][0], spots[i][1], pt);
        quad[i].x = pt.x;
        quad[i].y = pt.y;
      }
      const light = 0.62 + 0.4 * ((y0 + y1) / 2 / depth);
      g.beginPath();
      g.moveTo(quad[0].x, quad[0].y);
      for (let i = 1; i < 4; i++) g.lineTo(quad[i].x, quad[i].y);
      g.closePath();
      g.fillStyle = tone(STONE, light, (noise(row, col, 9) - 0.5) * 0.2);
      g.fill();
      g.lineWidth = 1.2;
      g.strokeStyle = "rgba(190, 205, 235, 0.2)";
      g.beginPath();
      g.moveTo(quad[3].x, quad[3].y);
      g.lineTo(quad[0].x, quad[0].y);
      g.lineTo(quad[1].x, quad[1].y);
      g.stroke();
      g.strokeStyle = "rgba(0, 0, 0, 0.38)";
      g.beginPath();
      g.moveTo(quad[1].x, quad[1].y);
      g.lineTo(quad[2].x, quad[2].y);
      g.lineTo(quad[3].x, quad[3].y);
      g.stroke();
      for (let n = 0; n < 7; n++) {
        const u = noise(row, col, 20 + n);
        const v = noise(row, col, 30 + n);
        const sx = lerp(lerp(quad[0].x, quad[1].x, u), lerp(quad[3].x, quad[2].x, u), v);
        const sy = lerp(lerp(quad[0].y, quad[1].y, u), lerp(quad[3].y, quad[2].y, u), v);
        g.fillStyle = n % 2 ? "rgba(0, 0, 0, 0.16)" : "rgba(200, 215, 240, 0.09)";
        g.fillRect(sx, sy, 1.6, 1.2);
      }
      if (noise(row, col, 50) < 0.16) {
        const sx = lerp(quad[0].x, quad[2].x, 0.5);
        const sy = lerp(quad[0].y, quad[2].y, 0.5);
        g.strokeStyle = "rgba(0, 0, 0, 0.45)";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(quad[0].x + 2, quad[0].y + 1);
        g.lineTo(lerp(quad[0].x, sx, 0.8), lerp(quad[0].y, sy, 0.9));
        g.lineTo(lerp(quad[0].x, sx, 1.1) + 3, lerp(quad[0].y, sy, 1.4));
        g.stroke();
      }
    }
    y0 = y1;
  }
}

function drawStraw(g, view, depth) {
  const a = { x: 0, y: 0, s: 1 };
  const b = { x: 0, y: 0, s: 1 };
  const patches = [[-1.75, 0.38], [1.7, 0.42], [-1.0, 0.7], [1.15, 0.22], [0.2, 0.9], [-1.9, 0.92]];
  g.lineCap = "round";
  patches.forEach(([px, frac], n) => {
    for (let i = 0; i < 16; i++) {
      const x = px + (noise(n, i, 1) - 0.5) * 0.9;
      const y = depth * frac + (noise(n, i, 2) - 0.5) * 0.7;
      const ang = noise(n, i, 3) * Math.PI;
      const len = 0.18 + noise(n, i, 4) * 0.2;
      project(view, x, y, a);
      project(view, x + Math.cos(ang) * len, y + Math.sin(ang) * len, b);
      g.strokeStyle = noise(n, i, 5) > 0.5 ? "rgba(160, 134, 84, 0.62)" : "rgba(118, 98, 62, 0.62)";
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
  });
}

function radialPool(g, x, y, rx, ry, color) {
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  const fade = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  fade.addColorStop(0, color);
  fade.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.fillStyle = fade;
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawWindow(g, view, far) {
  const width = 0.98 * view.ppm * 0.8;
  const base = far.b0.y - (far.b0.y - far.t0.y) * 0.3;
  const top = far.b0.y - (far.b0.y - far.t0.y) * 0.9;
  const left = view.cx - width / 2;
  const arch = (inset) => {
    g.beginPath();
    g.moveTo(left + inset, base);
    g.lineTo(left + inset, top + width / 2);
    g.arc(view.cx, top + width / 2, width / 2 - inset, Math.PI, 0);
    g.lineTo(left + width - inset, base);
    g.closePath();
  };
  arch(-5);
  g.fillStyle = "#7d8498";
  g.fill();
  arch(0);
  const sky = g.createLinearGradient(0, top, 0, base);
  sky.addColorStop(0, "#080c1c");
  sky.addColorStop(1, "#27406c");
  g.fillStyle = sky;
  g.fill();
  g.fillStyle = "#e8eefc";
  for (let i = 0; i < 9; i++) {
    g.globalAlpha = 0.4 + noise(i, 4) * 0.5;
    g.fillRect(left + 4 + noise(i, 1) * (width - 8), top + 6 + noise(i, 2) * (base - top - 14), 1.5, 1.5);
  }
  g.globalAlpha = 1;
  g.fillStyle = "#14161e";
  for (let i = 1; i < 4; i++) g.fillRect(left + (width * i) / 4 - 1, top + 4, 2.2, base - top - 4);
  g.fillStyle = "#9aa2b8";
  g.fillRect(left - 7, base, width + 14, 5);
  return { x: view.cx, top, base, width };
}

function drawDoorway(g, view, x, far) {
  const mid = project(view, x, 0, { x: 0, y: 0, s: 1 });
  const width = 0.95 * view.ppm * mid.s;
  const height = (far.b0.y - far.t0.y) * 0.68;
  const outline = (grow) => {
    g.beginPath();
    g.moveTo(mid.x - width / 2 - grow, mid.y);
    g.lineTo(mid.x - width / 2 - grow, mid.y - height + width / 2);
    g.arc(mid.x, mid.y - height + width / 2, width / 2 + grow, Math.PI, 0);
    g.lineTo(mid.x + width / 2 + grow, mid.y);
    g.closePath();
  };
  outline(4);
  g.fillStyle = "#858ca2";
  g.fill();
  outline(0);
  const dark = g.createLinearGradient(0, mid.y - height, 0, mid.y);
  dark.addColorStop(0, "#030408");
  dark.addColorStop(1, "#10121a");
  g.fillStyle = dark;
  g.fill();
}

function drawTorch(g, x, y, scale) {
  g.fillStyle = "#2a2118";
  g.fillRect(x - 1.6 * scale, y, 3.2 * scale, 12 * scale);
  g.fillStyle = "#1b160f";
  g.fillRect(x - 5 * scale, y + 8 * scale, 10 * scale, 3 * scale);
  g.fillStyle = "#e9852f";
  g.beginPath();
  g.ellipse(x, y - 4 * scale, 4 * scale, 8 * scale, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#ffd98a";
  g.beginPath();
  g.ellipse(x, y - 2 * scale, 2 * scale, 4.5 * scale, 0, 0, Math.PI * 2);
  g.fill();
}

function shadeEdge(g, from, to, dx, dy) {
  const fade = g.createLinearGradient(from.x, from.y, from.x + dx, from.y + dy);
  fade.addColorStop(0, "rgba(0, 0, 0, 0.55)");
  fade.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.fillStyle = fade;
  g.beginPath();
  g.moveTo(from.x, from.y);
  g.lineTo(to.x, to.y);
  g.lineTo(to.x + dx, to.y + dy);
  g.lineTo(from.x + dx, from.y + dy);
  g.closePath();
  g.fill();
}

function baseShadows(g, floor) {
  const inset = 26;
  shadeEdge(g, floor.l0, floor.r0, 0, inset);
  shadeEdge(g, floor.l0, floor.l1, inset, 0);
  shadeEdge(g, floor.r0, floor.r1, -inset, 0);
}

function makeGlow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d");
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "rgba(255, 176, 92, 0.9)");
  fade.addColorStop(1, "rgba(255, 140, 60, 0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  return canvas;
}

export function createStage() {
  const canvas = document.createElement("canvas");
  const glow = makeGlow();
  const torches = [];

  function rebuild(view) {
    canvas.width = Math.round(view.w * view.dpr);
    canvas.height = Math.round(view.h * view.dpr);
    const g = canvas.getContext("2d");
    g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    const hw = FLOOR_HALF_WIDTH;
    const at = (x, y) => project(view, x, y, { x: 0, y: 0, s: 1 });
    const floor = { l0: at(-hw, 0), r0: at(hw, 0), l1: at(-hw, view.depth), r1: at(hw, view.depth) };
    g.fillStyle = "#06070b";
    g.fillRect(0, 0, view.w, view.h);
    g.fillStyle = MORTAR;
    g.beginPath();
    g.moveTo(floor.l0.x, floor.l0.y);
    g.lineTo(floor.r0.x, floor.r0.y);
    g.lineTo(floor.r1.x, floor.r1.y);
    g.lineTo(floor.l1.x, floor.l1.y);
    g.closePath();
    g.fill();
    drawFloor(g, view, view.depth);
    drawStraw(g, view, view.depth);

    const far = makeFace(floor.l0, floor.r0, view, view.cx);
    drawBlocks(g, far, 1, 0.2, 6);
    drawBlocks(g, makeFace(floor.l0, floor.l1, view, view.cx), 2, 0.12, 6);
    drawBlocks(g, makeFace(floor.r0, floor.r1, view, view.cx), 3, 0.12, 6);
    baseShadows(g, floor);

    const win = drawWindow(g, view, far);
    for (const x of SPAWN_DOORS) drawDoorway(g, view, x, far);
    torches.length = 0;
    for (const x of [-0.95, 0.95]) {
      const p = at(x, 0);
      const y = p.y - (far.b0.y - far.t0.y) * 0.55;
      drawTorch(g, p.x, y, p.s);
      torches.push({ x: p.x, y: y - 4 * p.s, r: 70 * p.s });
    }

    g.globalCompositeOperation = "lighter";
    const moon = at(0, view.depth * 0.32);
    const shaft = g.createLinearGradient(0, win.base, 0, moon.y);
    shaft.addColorStop(0, "rgba(140, 170, 220, 0.2)");
    shaft.addColorStop(1, "rgba(140, 170, 220, 0)");
    g.fillStyle = shaft;
    g.beginPath();
    g.moveTo(win.x - win.width * 0.4, win.base);
    g.lineTo(win.x + win.width * 0.4, win.base);
    g.lineTo(win.x + view.ppm * 1.7, moon.y);
    g.lineTo(win.x - view.ppm * 1.7, moon.y);
    g.closePath();
    g.fill();
    radialPool(g, moon.x, moon.y, view.ppm * 2.6, view.ppm * 1.7, "rgba(120, 150, 205, 0.34)");
    for (const x of [-hw + 0.3, hw - 0.3]) {
      const p = at(x, 0.6);
      radialPool(g, p.x, p.y, view.ppm * 1.9, view.ppm * 1.0, "rgba(255, 160, 80, 0.16)");
    }
    g.globalCompositeOperation = "source-over";
    const vignette = g.createRadialGradient(view.cx, view.h * 0.55, view.h * 0.25, view.cx, view.h * 0.55, view.h * 0.82);
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.62)");
    g.fillStyle = vignette;
    g.fillRect(0, 0, view.w, view.h);
  }

  function draw(ctx, view, now) {
    ctx.drawImage(canvas, 0, 0, view.w, view.h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < torches.length; i++) {
      const torch = torches[i];
      ctx.globalAlpha = 0.5 + 0.18 * Math.sin(now / 130 + i * 2.1) + 0.08 * Math.sin(now / 47 + i);
      ctx.drawImage(glow, torch.x - torch.r, torch.y - torch.r, torch.r * 2, torch.r * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  return { rebuild, draw };
}
