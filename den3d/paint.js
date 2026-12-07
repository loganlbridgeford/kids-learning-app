import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "./vendor/three.min.js";

function makeCanvas(w, h, draw, repeat) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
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

// Warm Babylonian sandstone ashlar wall bricks (matching lions-den-scene-v3.png).
export function paintWallBrick(repeatX = 3, repeatY = 2) {
  return makeCanvas(512, 256, (g, w, h) => {
    const rand = seeded(17);
    g.fillStyle = "#38261a";
    g.fillRect(0, 0, w, h);

    const rows = 5;
    const rowH = h / rows;
    const cols = 6;
    const colW = w / cols;
    const palette = [
      [152, 114, 76], [140, 102, 68], [162, 124, 84], [130, 94, 62], [146, 108, 72],
    ];

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offset + 3;
        const by = r * rowH + 3;
        const bw = colW - 6;
        const bh = rowH - 6;
        const col = palette[Math.floor(rand() * palette.length)];
        const v = 0.9 + rand() * 0.22;
        const bg = g.createLinearGradient(bx, by, bx, by + bh);
        bg.addColorStop(0, `rgb(${Math.min(255, col[0] * v * 1.12)}, ${Math.min(255, col[1] * v * 1.1)}, ${Math.min(255, col[2] * v * 1.06)})`);
        bg.addColorStop(1, `rgb(${col[0] * v * 0.86}, ${col[1] * v * 0.84}, ${col[2] * v * 0.8})`);
        g.fillStyle = bg;
        g.fillRect(bx, by, bw, bh);

        // Top sunlit bevel
        g.fillStyle = "rgba(255, 224, 175, 0.22)";
        g.fillRect(bx, by, bw, 3);
        // Bottom shadow bevel
        g.fillStyle = "rgba(30, 18, 10, 0.35)";
        g.fillRect(bx, by + bh - 3, bw, 3);
      }
    }

    // Subtle stone grain
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = rand() > 0.5 ? "rgba(255, 226, 180, 0.08)" : "rgba(26, 15, 8, 0.14)";
      g.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }, [repeatX, repeatY]);
}

// Deep lapis-blue Babylonian Ishtar Gate frieze with marching golden relief lions (lions-den-scene-v3.png).
export function paintIshtarFrieze(repeatX = 4) {
  return makeCanvas(512, 160, (g, w, h) => {
    // Deep glazed lapis-blue brick field
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1d3d78");
    bg.addColorStop(0.5, "#173264");
    bg.addColorStop(1, "#12264e");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Glazed brick grid lines
    g.strokeStyle = "rgba(9, 18, 40, 0.42)";
    g.lineWidth = 1.5;
    for (let y = 26; y < h - 24; y += 22) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    for (let r = 0; r < 5; r++) {
      const y0 = 26 + r * 22;
      const off = (r % 2) * 24;
      for (let x = off; x < w; x += 48) {
        g.beginPath();
        g.moveTo(x, y0);
        g.lineTo(x, y0 + 22);
        g.stroke();
      }
    }

    // Top & bottom molded golden-ochre stone borders with rosette dots
    const drawTrim = (y) => {
      g.fillStyle = "#b08242";
      g.fillRect(0, y, w, 20);
      g.fillStyle = "#d9ae66";
      g.fillRect(0, y + 2, w, 4);
      g.fillStyle = "#6c4b22";
      g.fillRect(0, y + 16, w, 4);
      g.fillStyle = "#f0cf88";
      for (let x = 16; x < w; x += 32) {
        g.beginPath();
        g.arc(x, y + 10, 3.2, 0, Math.PI * 2);
        g.fill();
      }
    };
    drawTrim(0);
    drawTrim(h - 20);

    // Draw two golden relief lions striding across the tile
    const drawReliefLion = (ox) => {
      g.save();
      g.translate(ox, h * 0.54);

      // Subtle dark cast shadow behind relief
      const paintSilhouette = (dx, dy, bodyCol, maneCol) => {
        g.save();
        g.translate(dx, dy);
        // Body
        g.fillStyle = bodyCol;
        g.beginPath();
        g.ellipse(0, 4, 46, 18, 0, 0, Math.PI * 2);
        g.fill();
        // Legs (striding silhouette)
        g.lineCap = "round";
        g.strokeStyle = bodyCol;
        g.lineWidth = 11;
        for (const [x0, y0, x1, y1] of [
          [-34, 10, -44, 38], [-22, 12, -16, 38],
          [24, 10, 18, 38], [34, 10, 48, 38],
        ]) {
          g.beginPath();
          g.moveTo(x0, y0);
          g.lineTo(x1, y1);
          g.stroke();
        }
        // Tail curving up
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(-44, 0);
        g.bezierCurveTo(-68, -6, -68, -32, -48, -30);
        g.stroke();
        // Mane
        g.fillStyle = maneCol;
        g.beginPath();
        g.ellipse(36, -6, 26, 25, -0.15, 0, Math.PI * 2);
        g.fill();
        // Head & snout
        g.fillStyle = bodyCol;
        g.beginPath();
        g.ellipse(54, -12, 16, 12, 0.1, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(46, -24, 5, 0, Math.PI * 2);
        g.fill();
        g.restore();
      };

      paintSilhouette(3, 4, "rgba(8, 16, 36, 0.55)", "rgba(8, 16, 36, 0.55)");
      paintSilhouette(0, 0, "#d4a04e", "#a9702b");
      // Highlight along back & head
      g.strokeStyle = "#f2cb78";
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-36, -12);
      g.quadraticCurveTo(0, -16, 34, -26);
      g.stroke();
      g.restore();
    };

    drawReliefLion(130);
    drawReliefLion(386);
  }, [repeatX, 1]);
}

// Starry Babylonian night window with full moon and distant stepped ziggurat (lions-den-scene-v3.png).
export function paintNightWindow() {
  return makeCanvas(384, 384, (g, w, h) => {
    const rand = seeded(99);
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#08122b");
    sky.addColorStop(0.5, "#122756");
    sky.addColorStop(1, "#1e3a6e");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    // Twinkling stars
    for (let i = 0; i < 65; i++) {
      const sx = rand() * w;
      const sy = rand() * h * 0.65;
      const sr = 0.8 + rand() * 1.6;
      g.fillStyle = `rgba(235, 244, 255, ${0.4 + rand() * 0.6})`;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }

    // Full moon & luminous halo
    const mx = w * 0.54;
    const my = h * 0.24;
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
    const zig = g.createLinearGradient(0, h * 0.48, 0, h);
    zig.addColorStop(0, "#5c4d49");
    zig.addColorStop(1, "#2a2024");
    g.fillStyle = zig;
    const cx = w * 0.52;
    g.fillRect(cx - 115, h * 0.78, 230, h * 0.24);
    g.fillRect(cx - 86, h * 0.65, 172, h * 0.14);
    g.fillRect(cx - 56, h * 0.54, 112, h * 0.12);
    g.fillRect(cx - 28, h * 0.46, 56, h * 0.09);

    // Side city walls & palm silhouettes
    g.fillStyle = "#191c2e";
    g.fillRect(0, h * 0.84, w, h * 0.16);

    // Warm golden temple torchlights on ziggurat
    for (const [lx, ly] of [
      [cx - 42, h * 0.72], [cx + 32, h * 0.72], [cx - 6, h * 0.61],
      [cx - 72, h * 0.85], [cx + 68, h * 0.85], [cx, h * 0.86],
    ]) {
      const lg = g.createRadialGradient(lx, ly, 1, lx, ly, 12);
      lg.addColorStop(0, "rgba(255, 206, 110, 0.95)");
      lg.addColorStop(1, "rgba(255, 160, 50, 0)");
      g.fillStyle = lg;
      g.beginPath();
      g.arc(lx, ly, 12, 0, Math.PI * 2);
      g.fill();
    }
  });
}
