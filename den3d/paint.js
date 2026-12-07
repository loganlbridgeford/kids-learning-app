import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "./vendor/three.min.js";

function makeCanvas(w, h, draw, repeat, srgb = true) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const tex = new CanvasTexture(canvas);
  if (srgb) tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roughBlockPath(g, x, y, w, h, jitter, rand) {
  const j = () => (rand() - 0.5) * jitter;
  g.beginPath();
  g.moveTo(x + j(), y + j());
  g.lineTo(x + w * 0.35 + j(), y + j() * 0.6);
  g.lineTo(x + w * 0.72 + j(), y + j() * 0.6);
  g.lineTo(x + w + j(), y + j());
  g.lineTo(x + w + j() * 0.7, y + h * 0.52 + j());
  g.lineTo(x + w + j(), y + h + j());
  g.lineTo(x + w * 0.65 + j(), y + h + j() * 0.6);
  g.lineTo(x + w * 0.30 + j(), y + h + j() * 0.6);
  g.lineTo(x + j(), y + h + j());
  g.lineTo(x + j() * 0.7, y + h * 0.48 + j());
  g.closePath();
}

// Rough-cut weathered sheer pit stone with vertical pit-depth shading (dark damp base, shadowed upper shaft).
// Returns { map, bump } with repeatX horizontally and 1 vertically so height shading stays anchored to the pit.
export function paintPitStone(repeatX = 2.5, seed = 23) {
  const w = 512;
  const h = 768;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = w;
  colorCanvas.height = bumpCanvas.height = h;
  const g = colorCanvas.getContext("2d");
  const b = bumpCanvas.getContext("2d");
  const rand = seeded(seed);

  // Deep recessed mortar bed
  g.fillStyle = "#1c130d";
  g.fillRect(0, 0, w, h);
  b.fillStyle = "#121212";
  b.fillRect(0, 0, w, h);

  // Irregular rough-cut quarry stone courses (heavier blocks at the pit floor, weathered courses climbing high)
  const palette = [
    [132, 102, 72], [118, 90, 64], [142, 110, 78], [106, 80, 56], [126, 96, 68], [112, 86, 62],
  ];
  let y = 0;
  let row = 0;
  while (y < h) {
    const tHeight = 1 - y / h; // 0 at pit floor (bottom of canvas), 1 high up pit shaft (top)
    const rowH = Math.round((46 + rand() * 24) * (1.08 - tHeight * 0.16));
    const cols = 4 + (row % 2);
    const offset = (row % 2) * (w / cols * 0.5);
    let x = -offset;
    while (x < w + 64) {
      const bw = Math.round((w / cols) * (0.78 + rand() * 0.44));
      const pad = 3.5;
      const sx = x + pad;
      const sy = y + pad;
      const sw = bw - pad * 2;
      const sh = rowH - pad * 2;
      const col = palette[Math.floor(rand() * palette.length)];
      const v = 0.82 + rand() * 0.34;

      const drawStone = (ox) => {
        roughBlockPath(g, sx + ox, sy, sw, sh, 3.6, rand);
        const bg = g.createLinearGradient(sx + ox, sy, sx + ox + sw * 0.35, sy + sh);
        bg.addColorStop(0, `rgb(${Math.min(255, col[0] * v * 1.12)}, ${Math.min(255, col[1] * v * 1.1)}, ${Math.min(255, col[2] * v * 1.08)})`);
        bg.addColorStop(0.65, `rgb(${col[0] * v * 0.94}, ${col[1] * v * 0.92}, ${col[2] * v * 0.9})`);
        bg.addColorStop(1, `rgb(${col[0] * v * 0.72}, ${col[1] * v * 0.7}, ${col[2] * v * 0.68})`);
        g.fillStyle = bg;
        g.fill();
        g.strokeStyle = "rgba(18, 11, 6, 0.75)";
        g.lineWidth = 2.4;
        g.stroke();

        // Chipped chisel facets inside block
        g.fillStyle = "rgba(255, 224, 178, 0.12)";
        g.fillRect(sx + ox + 4, sy + 3, sw - 8, 3);
        g.fillStyle = "rgba(16, 9, 4, 0.28)";
        g.fillRect(sx + ox + 3, sy + sh - 5, sw - 6, 4);

        const bumpVal = 135 + Math.floor(rand() * 95);
        b.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
        roughBlockPath(b, sx + ox, sy, sw, sh, 2.5, rand);
        b.fill();
      };

      drawStone(0);
      // Seamless horizontal wrap for blocks crossing the right/left seam
      if (sx + sw > w) drawStone(-w);
      if (sx < 0) drawStone(w);

      x += bw;
    }
    y += rowH;
    row++;
  }

  // Rough quarry grain, chisel marks, and weathered pits
  for (let i = 0; i < 6500; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const bright = rand() > 0.55;
    g.fillStyle = bright ? "rgba(248, 220, 175, 0.08)" : "rgba(16, 9, 5, 0.18)";
    g.fillRect(px, py, 1.5 + rand() * 2.5, 1 + rand() * 2);
    b.fillStyle = bright ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.22)";
    b.fillRect(px, py, 2, 2);
  }

  // Vertical water/soot streaks running down the sheer pit walls
  for (let i = 0; i < 18; i++) {
    const sx = rand() * w;
    const sy = rand() * h * 0.5;
    const sh = 120 + rand() * 340;
    const sw = 10 + rand() * 24;
    const streak = g.createLinearGradient(sx, sy, sx, sy + sh);
    streak.addColorStop(0, "rgba(14, 10, 8, 0)");
    streak.addColorStop(0.25, "rgba(14, 10, 8, 0.22)");
    streak.addColorStop(1, "rgba(14, 10, 8, 0)");
    g.fillStyle = streak;
    g.fillRect(sx - sw * 0.5, sy, sw, sh);
  }

  // Hairline stone fractures
  g.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    let cx = rand() * w;
    let cy = rand() * h;
    let a = rand() * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx, cy);
    b.beginPath();
    b.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      a += (rand() - 0.5) * 1.1;
      cx += Math.cos(a) * 12;
      cy += Math.sin(a) * 12;
      g.lineTo(cx, cy);
      b.lineTo(cx, cy);
    }
    g.strokeStyle = "rgba(14, 9, 5, 0.58)";
    g.lineWidth = 1.4;
    g.stroke();
    b.strokeStyle = "rgba(0, 0, 0, 0.8)";
    b.lineWidth = 2.6;
    b.stroke();
  }

  // Pit vertical depth gradient: damp dark grime at bottom (y=h), warm mid-pit stone, cool deep shadow climbing up (y=0)
  const pitDepth = g.createLinearGradient(0, 0, 0, h);
  pitDepth.addColorStop(0.0, "rgba(10, 12, 22, 0.62)");
  pitDepth.addColorStop(0.32, "rgba(14, 14, 22, 0.28)");
  pitDepth.addColorStop(0.65, "rgba(0, 0, 0, 0)");
  pitDepth.addColorStop(0.88, "rgba(20, 13, 8, 0.16)");
  pitDepth.addColorStop(1.0, "rgba(16, 10, 6, 0.46)");
  g.fillStyle = pitDepth;
  g.fillRect(0, 0, w, h);

  const map = new CanvasTexture(colorCanvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.repeat.set(repeatX, 1);

  const bump = new CanvasTexture(bumpCanvas);
  bump.anisotropy = 4;
  bump.wrapS = RepeatWrapping;
  bump.wrapT = RepeatWrapping;
  bump.repeat.set(repeatX, 1);

  return { map, bump };
}

// Shallow carved-in-stone Babylonian lion relief course (weathered sandstone bas-relief cut directly into masonry).
// No bright painted panels: monochrome warm stone with chiseled shadow recesses, sunlit top bevels, and worn stone gaps.
export function paintCarvedRelief(repeatX = 3, seed = 51) {
  const w = 512;
  const h = 160;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = w;
  colorCanvas.height = bumpCanvas.height = h;
  const g = colorCanvas.getContext("2d");
  const b = bumpCanvas.getContext("2d");
  const rand = seeded(seed);

  // Carved stone band matching pit sandstone (recessed slightly darker in the relief field)
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#6c523a");
  bg.addColorStop(0.18, "#58402c");
  bg.addColorStop(0.82, "#5f4731");
  bg.addColorStop(1, "#4a3524");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  b.fillStyle = "#5a5a5a";
  b.fillRect(0, 0, w, h);

  // Carved masonry joint seams running straight through the frieze (it's carved into real blocks!)
  g.strokeStyle = "rgba(20, 12, 7, 0.55)";
  g.lineWidth = 2.4;
  b.strokeStyle = "#181818";
  b.lineWidth = 3;
  for (let x = 0; x < w; x += 128) {
    g.beginPath(); g.moveTo(x + 2, 0); g.lineTo(x + 2, h); g.stroke();
    b.beginPath(); b.moveTo(x + 2, 0); b.lineTo(x + 2, h); b.stroke();
  }

  // Carved upper & lower chiseled stone molding ledges with subtle notched Babylonian rosettes
  const drawStoneMolding = (y0) => {
    g.fillStyle = "#8a6b4b";
    g.fillRect(0, y0, w, 18);
    g.fillStyle = "rgba(248, 224, 182, 0.25)";
    g.fillRect(0, y0 + 1, w, 3);
    g.fillStyle = "rgba(18, 11, 6, 0.55)";
    g.fillRect(0, y0 + 15, w, 4);

    b.fillStyle = "#d8d8d8";
    b.fillRect(0, y0, w, 18);
    b.fillStyle = "#222222";
    b.fillRect(0, y0 + 16, w, 3);

    // Subtle carved geometric dentil notches
    for (let x = 10; x < w; x += 24) {
      g.fillStyle = "rgba(32, 20, 12, 0.32)";
      g.fillRect(x, y0 + 5, 10, 8);
      b.fillStyle = "#888888";
      b.fillRect(x, y0 + 5, 10, 8);
    }
  };
  drawStoneMolding(0);
  drawStoneMolding(h - 18);

  // Draw ONE sparse carved bas-relief Babylonian lion per tile (so reliefs feel ancient & architectural, not crowded wallpaper)
  const drawCarvedLion = (ctx, ox, fillCol, dx, dy) => {
    ctx.save();
    ctx.translate(ox + dx, h * 0.54 + dy);
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = fillCol;
    ctx.lineCap = "round";

    // Striding feline torso
    ctx.beginPath();
    ctx.ellipse(0, 4, 48, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Muscular striding legs
    ctx.lineWidth = 10;
    for (const [x0, y0, x1, y1] of [
      [-36, 10, -45, 38], [-22, 12, -16, 38],
      [24, 10, 18, 38], [35, 10, 48, 38],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Curled tail
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-45, 0);
    ctx.bezierCurveTo(-70, -6, -68, -32, -48, -29);
    ctx.stroke();

    // Layered mane & noble head
    ctx.beginPath();
    ctx.ellipse(36, -6, 25, 24, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(54, -12, 15, 11, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(46, -24, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Sparse spacing: one carved lion at center + one weathered geometric Babylonian rosette medallion
  const ox = 188;
  // Deep chiseled shadow under-cut (bottom-right)
  drawCarvedLion(g, ox, "rgba(18, 10, 5, 0.78)", 4, 5);
  // Crisp chiseled stone top-left catchlight bevel
  drawCarvedLion(g, ox, "rgba(235, 202, 152, 0.65)", -2.5, -2.5);
  // Main carved sandstone relief body
  drawCarvedLion(g, ox, "#a38259", 0, 0);
  // Raised relief height on bump map
  drawCarvedLion(b, ox, "#e4e4e4", 0, 0);

  // Small weathered carved rosette medallion in the open stone bay (x = 420)
  const rx = 420;
  const ry = h * 0.52;
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    const px = rx + Math.cos(a) * 18;
    const py = ry + Math.sin(a) * 18;
    g.fillStyle = "rgba(18, 10, 5, 0.68)";
    g.beginPath(); g.ellipse(px + 2.5, py + 2.5, 9, 4.5, a, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#a28158";
    g.beginPath(); g.ellipse(px, py, 9, 4.5, a, 0, Math.PI * 2); g.fill();
    b.fillStyle = "#d8d8d8";
    b.beginPath(); b.ellipse(px, py, 9, 4.5, a, 0, Math.PI * 2); b.fill();
  }
  g.fillStyle = "#b59366";
  g.beginPath(); g.arc(rx, ry, 7, 0, Math.PI * 2); g.fill();
  b.fillStyle = "#eeeeee";
  b.beginPath(); b.arc(rx, ry, 7, 0, Math.PI * 2); b.fill();

  // Weathered pitting & chipped stone wear over the relief so it looks centuries old
  for (let i = 0; i < 1800; i++) {
    const px = rand() * w;
    const py = rand() * h;
    g.fillStyle = rand() > 0.5 ? "rgba(240, 210, 165, 0.08)" : "rgba(18, 10, 5, 0.22)";
    g.fillRect(px, py, 2, 2);
    b.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.24)";
    b.fillRect(px, py, 2, 2);
  }

  const map = new CanvasTexture(colorCanvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.repeat.set(repeatX, 1);

  const bump = new CanvasTexture(bumpCanvas);
  bump.anisotropy = 4;
  bump.wrapS = RepeatWrapping;
  bump.wrapT = RepeatWrapping;
  bump.repeat.set(repeatX, 1);

  return { map, bump };
}

// Woven golden-ochre dried straw texture + bump map for volumetric 3D hay mounds.
export function paintHayTexture() {
  const w = 256;
  const h = 256;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = w;
  colorCanvas.height = bumpCanvas.height = h;
  const g = colorCanvas.getContext("2d");
  const b = bumpCanvas.getContext("2d");
  const rand = seeded(77);

  g.fillStyle = "#6e4e22";
  g.fillRect(0, 0, w, h);
  b.fillStyle = "#303030";
  b.fillRect(0, 0, w, h);

  const tones = ["#c89b44", "#b28232", "#d8b058", "#8f6526", "#e0be6c", "#9c722d"];
  g.lineCap = "round";
  b.lineCap = "round";
  for (let i = 0; i < 650; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const ang = (rand() - 0.5) * Math.PI;
    const len = 16 + rand() * 34;
    const lw = 1.6 + rand() * 2.2;
    const col = tones[Math.floor(rand() * tones.length)];
    const bv = 110 + Math.floor(rand() * 140);
    for (const ox of [-w, 0, w]) {
      for (const oy of [-h, 0, h]) {
        const sx = x + ox;
        const sy = y + oy;
        if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
        g.stroke();

        b.strokeStyle = `rgb(${bv},${bv},${bv})`;
        b.lineWidth = lw;
        b.beginPath();
        b.moveTo(sx, sy);
        b.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
        b.stroke();
      }
    }
  }

  const map = new CanvasTexture(colorCanvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.repeat.set(2, 2);

  const bump = new CanvasTexture(bumpCanvas);
  bump.wrapS = RepeatWrapping;
  bump.wrapT = RepeatWrapping;
  bump.repeat.set(2, 2);

  return { map, bump };
}

// Soft dark radial contact-shadow disc to ground 3D hay mounds & pit boulders solidly into flagstones.
export function paintContactShadow() {
  return makeCanvas(128, 128, (g, w, h) => {
    const rad = g.createRadialGradient(w * 0.5, h * 0.5, w * 0.12, w * 0.5, h * 0.5, w * 0.5);
    rad.addColorStop(0, "rgba(18, 11, 6, 0.72)");
    rad.addColorStop(0.55, "rgba(18, 11, 6, 0.36)");
    rad.addColorStop(1, "rgba(18, 11, 6, 0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, w, h);
  });
}

// Starry Babylonian night sky seen high through the barred pit shaft window.
export function paintNightWindow() {
  return makeCanvas(384, 384, (g, w, h) => {
    const rand = seeded(99);
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#050c1e");
    sky.addColorStop(0.55, "#0d1f47");
    sky.addColorStop(1, "#18315e");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    for (let i = 0; i < 65; i++) {
      const sx = rand() * w;
      const sy = rand() * h * 0.68;
      const sr = 0.8 + rand() * 1.5;
      g.fillStyle = `rgba(235, 244, 255, ${0.4 + rand() * 0.6})`;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }

    const mx = w * 0.54;
    const my = h * 0.28;
    const halo = g.createRadialGradient(mx, my, 12, mx, my, 115);
    halo.addColorStop(0, "rgba(215, 236, 255, 0.95)");
    halo.addColorStop(0.3, "rgba(130, 185, 255, 0.42)");
    halo.addColorStop(1, "rgba(40, 85, 170, 0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(mx, my, 115, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "#f2f7ff";
    g.beginPath();
    g.arc(mx, my, 24, 0, Math.PI * 2);
    g.fill();

    // Distant Babylonian stepped ziggurat silhouette
    const zig = g.createLinearGradient(0, h * 0.52, 0, h);
    zig.addColorStop(0, "#4f4240");
    zig.addColorStop(1, "#21191d");
    g.fillStyle = zig;
    const cx = w * 0.52;
    g.fillRect(cx - 115, h * 0.80, 230, h * 0.22);
    g.fillRect(cx - 86, h * 0.68, 172, h * 0.14);
    g.fillRect(cx - 56, h * 0.58, 112, h * 0.11);
    g.fillRect(cx - 28, h * 0.50, 56, h * 0.09);

    g.fillStyle = "#141626";
    g.fillRect(0, h * 0.86, w, h * 0.14);

    for (const [lx, ly] of [
      [cx - 42, h * 0.75], [cx + 32, h * 0.75], [cx - 6, h * 0.64],
      [cx - 72, h * 0.86], [cx + 68, h * 0.86], [cx, h * 0.87],
    ]) {
      const lg = g.createRadialGradient(lx, ly, 1, lx, ly, 11);
      lg.addColorStop(0, "rgba(255, 206, 110, 0.95)");
      lg.addColorStop(1, "rgba(255, 160, 50, 0)");
      g.fillStyle = lg;
      g.beginPath();
      g.arc(lx, ly, 11, 0, Math.PI * 2);
      g.fill();
    }
  });
}
