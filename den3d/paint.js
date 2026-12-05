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

// Knight face mapped onto a sphere where u=0.5, v=0.5 faces +Z (after rotation.y = -PI/2).
export function paintKnightFace() {
  return makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = "#edc09a";
    g.fillRect(0, 0, w, h);

    // Subtle warm cheek shading and chin shadow
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(255, 232, 210, 0.25)");
    grad.addColorStop(0.7, "rgba(220, 155, 115, 0.05)");
    grad.addColorStop(1, "rgba(175, 110, 80, 0.28)");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.50;

    // Rosy cheek warmth
    for (const dir of [-1, 1]) {
      const cg = g.createRadialGradient(cx + dir * 50, cy + 22, 2, cx + dir * 50, cy + 22, 28);
      cg.addColorStop(0, "rgba(226, 128, 108, 0.28)");
      cg.addColorStop(1, "rgba(226, 128, 108, 0)");
      g.fillStyle = cg;
      g.beginPath();
      g.arc(cx + dir * 50, cy + 22, 28, 0, Math.PI * 2);
      g.fill();
    }

    // Expressive storybook eyes
    for (const dir of [-1, 1]) {
      const ex = cx + dir * 35;
      const ey = cy - 4;
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.ellipse(ex, ey, 17, 13, 0, 0, Math.PI * 2);
      g.fill();

      // Cobalt blue iris
      const ig = g.createRadialGradient(ex, ey + 2, 1, ex, ey, 11);
      ig.addColorStop(0, "#4689ed");
      ig.addColorStop(0.75, "#19438f");
      ig.addColorStop(1, "#0f2454");
      g.fillStyle = ig;
      g.beginPath();
      g.arc(ex - dir * 1, ey + 1, 10.5, 0, Math.PI * 2);
      g.fill();

      // Pupil
      g.fillStyle = "#0e172c";
      g.beginPath();
      g.arc(ex - dir * 1, ey + 1, 5.2, 0, Math.PI * 2);
      g.fill();

      // Catchlights
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(ex - dir * 1 - 3.5, ey - 3.5, 3.4, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(ex - dir * 1 + 4, ey + 4.5, 1.8, 0, Math.PI * 2);
      g.fill();

      // Upper lash line
      g.strokeStyle = "#2b2a34";
      g.lineWidth = 3.6;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(ex - 17 * dir, ey + 1);
      g.quadraticCurveTo(ex, ey - 15, ex + 18 * dir, ey - 1);
      g.stroke();

      // Silver-slate heroic eyebrow
      g.strokeStyle = "#6e7688";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(ex - 16 * dir, ey - 20);
      g.quadraticCurveTo(ex + 2 * dir, ey - 28, ex + 19 * dir, ey - 20);
      g.stroke();
    }

    // Subtle nose shadow
    g.strokeStyle = "rgba(168, 108, 76, 0.55)";
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(cx - 2, cy + 14);
    g.quadraticCurveTo(cx + 3, cy + 19, cx + 6, cy + 14);
    g.stroke();

    // Confident gentle smile
    g.strokeStyle = "#96533e";
    g.lineWidth = 3.4;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx - 19, cy + 33);
    g.quadraticCurveTo(cx, cy + 43, cx + 19, cy + 32);
    g.stroke();
  });
}

// Royal blue kite shield with gold border & 4-point star emblem (matches knight_turnaround_sheet.png).
export function paintKnightShield() {
  return makeCanvas(256, 320, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#2b5ab0");
    bg.addColorStop(0.5, "#1f458c");
    bg.addColorStop(1, "#163169");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle painted highlight sheen
    const sheen = g.createLinearGradient(0, 0, w * 0.7, h * 0.6);
    sheen.addColorStop(0, "rgba(180, 215, 255, 0.22)");
    sheen.addColorStop(0.5, "rgba(255, 255, 255, 0)");
    g.fillStyle = sheen;
    g.fillRect(0, 0, w, h);

    // Gold border framing
    const cx = w * 0.5;
    const cy = h * 0.45;
    g.strokeStyle = "#deb357";
    g.lineWidth = 10;
    g.strokeRect(14, 14, w - 28, h - 28);

    // Crisp 4-pointed star emblem
    function drawStar(rx, ry, fill, stroke) {
      g.beginPath();
      g.moveTo(cx, cy - ry);
      g.quadraticCurveTo(cx + rx * 0.16, cy - ry * 0.16, cx + rx, cy);
      g.quadraticCurveTo(cx + rx * 0.16, cy + ry * 0.16, cx, cy + ry);
      g.quadraticCurveTo(cx - rx * 0.16, cy + ry * 0.16, cx - rx, cy);
      g.quadraticCurveTo(cx - rx * 0.16, cy - ry * 0.16, cx, cy - ry);
      g.closePath();
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = 5;
        g.stroke();
      }
    }

    drawStar(72, 92, "#19397a", "#e8be63");
    drawStar(48, 64, "#e6bb60", null);
    drawStar(28, 38, "#fff2c2", null);

    // Small gold accent dots above and below star
    g.fillStyle = "#ecc56b";
    for (const dy of [-108, 108]) {
      g.beginPath();
      g.arc(cx, cy + dy, 5, 0, Math.PI * 2);
      g.fill();
    }
  });
}

// Royal blue cloth with soft folds and warm gold border hem (cape & tabard).
export function paintRoyalBlueTrim(bottomTrim = true) {
  return makeCanvas(256, 256, (g, w, h) => {
    const base = g.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, "#244d9c");
    base.addColorStop(0.75, "#1d3f85");
    base.addColorStop(1, "#17326c");
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);

    // Vertical drapery folds
    for (let i = 0; i < 6; i++) {
      const fx = (i + 0.5) * (w / 6);
      const fg = g.createLinearGradient(fx - 18, 0, fx + 18, 0);
      fg.addColorStop(0, "rgba(10, 22, 56, 0)");
      fg.addColorStop(0.5, i % 2 ? "rgba(10, 22, 56, 0.24)" : "rgba(110, 165, 255, 0.14)");
      fg.addColorStop(1, "rgba(10, 22, 56, 0)");
      g.fillStyle = fg;
      g.fillRect(fx - 18, 0, 36, h);
    }

    // Gold border trim along sides (and bottom when bottomTrim is true)
    g.fillStyle = "#d5a74f";
    if (bottomTrim) g.fillRect(0, h - 18, w, 18);
    g.fillRect(0, 0, 14, h);
    g.fillRect(w - 14, 0, 14, h);
    g.fillStyle = "#8a6220";
    g.fillRect(14, 0, 3, bottomTrim ? h - 18 : h);
    g.fillRect(w - 17, 0, 3, bottomTrim ? h - 18 : h);
    if (bottomTrim) g.fillRect(14, h - 21, w - 28, 3);
  });
}

// Daniel's warm weathered elder face.
export function paintDanielFace() {
  return makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = "#e3a97d";
    g.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;

    // Warm cheek tint
    for (const dir of [-1, 1]) {
      const cg = g.createRadialGradient(cx + dir * 44, cy + 16, 2, cx + dir * 44, cy + 16, 26);
      cg.addColorStop(0, "rgba(210, 112, 88, 0.3)");
      cg.addColorStop(1, "rgba(210, 112, 88, 0)");
      g.fillStyle = cg;
      g.beginPath();
      g.arc(cx + dir * 44, cy + 16, 26, 0, Math.PI * 2);
      g.fill();
    }

    // Kind warm brown eyes & bushy white eyebrows
    for (const dir of [-1, 1]) {
      const ex = cx + dir * 30;
      const ey = cy - 4;
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.ellipse(ex, ey, 12, 10, 0, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = "#3b2314";
      g.beginPath();
      g.arc(ex, ey, 7, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(ex - 2.5, ey - 2.5, 2.4, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = "#3c2618";
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(ex, ey + 1, 12, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();

      // Bushy white eyebrows
      g.fillStyle = "#efeae0";
      g.strokeStyle = "#c8bfb0";
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(ex + dir * 2, ey - 18, 17, 6.5, dir * -0.12, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }

    // Gentle smile under mustache
    g.strokeStyle = "#8c4d38";
    g.lineWidth = 3;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx - 14, cy + 28);
    g.quadraticCurveTo(cx, cy + 35, cx + 14, cy + 28);
    g.stroke();
  });
}

// Maroon outer robe with Babylonian gold geometric border trim (matches daniel-turnaround.png).
export function paintDanielRobe() {
  return makeCanvas(256, 256, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#682930");
    bg.addColorStop(0.6, "#572027");
    bg.addColorStop(1, "#45171d");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle soft fabric folds
    for (let i = 0; i < 8; i++) {
      const fx = (i + 0.5) * (w / 8);
      const fg = g.createLinearGradient(fx - 14, 0, fx + 14, 0);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.5, i % 2 ? "rgba(25, 6, 10, 0.25)" : "rgba(170, 90, 95, 0.12)");
      fg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = fg;
      g.fillRect(fx - 14, 0, 28, h);
    }

    // Ornate Babylonian gold-ochre hem band
    g.fillStyle = "#a8793b";
    g.fillRect(0, h - 30, w, 30);
    g.fillStyle = "#5c2429";
    g.fillRect(0, h - 25, w, 20);
    g.strokeStyle = "#d4a65a";
    g.lineWidth = 2.2;
    for (let x = 0; x < w; x += 20) {
      g.beginPath();
      g.moveTo(x, h - 15);
      g.lineTo(x + 10, h - 23);
      g.lineTo(x + 20, h - 15);
      g.lineTo(x + 10, h - 7);
      g.closePath();
      g.stroke();
    }
  });
}

// Cream inner tunic with gold-ochre embroidered hem.
export function paintDanielTunic() {
  return makeCanvas(256, 256, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#f0e5ce");
    bg.addColorStop(1, "#ddd0b4");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Soft folds
    for (let i = 0; i < 6; i++) {
      const fx = i * (w / 6) + 20;
      g.fillStyle = "rgba(130, 105, 75, 0.1)";
      g.fillRect(fx, 0, 10, h);
    }

    // Embroidered gold hem
    g.fillStyle = "#c2944c";
    g.fillRect(0, h - 22, w, 16);
    g.fillStyle = "#ece0c7";
    for (let x = 4; x < w; x += 16) g.fillRect(x, h - 18, 8, 8);
  });
}

// Mustard-ochre draped shawl.
export function paintDanielShawl() {
  return makeCanvas(256, 256, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#c89342");
    bg.addColorStop(0.6, "#b27d32");
    bg.addColorStop(1, "#956422");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    for (let i = 0; i < 7; i++) {
      const fx = (i + 0.5) * (w / 7);
      const fg = g.createLinearGradient(fx - 16, 0, fx + 16, 0);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.5, i % 2 ? "rgba(75, 42, 10, 0.2)" : "rgba(255, 224, 150, 0.14)");
      fg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = fg;
      g.fillRect(fx - 16, 0, 32, h);
    }
    g.fillStyle = "#7a4e1a";
    g.fillRect(0, h - 10, w, 6);
  });
}

// Lion painted fur coat (golden tawny top, warm cream belly, painterly brush strokes).
export function paintLionCoat() {
  return makeCanvas(256, 256, (g, w, h) => {
    const rand = seeded(41);
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#c88234");
    bg.addColorStop(0.55, "#d29042");
    bg.addColorStop(0.85, "#e2b878");
    bg.addColorStop(1, "#ebd0a0");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle painterly fur strokes
    g.lineCap = "round";
    for (let i = 0; i < 550; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 6 + rand() * 14;
      g.strokeStyle = rand() > 0.45 ? "rgba(248, 212, 148, 0.18)" : "rgba(128, 70, 22, 0.16)";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rand() - 0.5) * 4, y + len);
      g.stroke();
    }
  });
}

// Lion mane painted texture: golden-chestnut upper transitioning to rich dark chocolate lower mane.
export function paintLionMane() {
  return makeCanvas(256, 256, (g, w, h) => {
    const rand = seeded(83);
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#a86224");
    bg.addColorStop(0.38, "#7e4418");
    bg.addColorStop(0.72, "#4f2912");
    bg.addColorStop(1, "#32190c");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    g.lineCap = "round";
    for (let i = 0; i < 800; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 10 + rand() * 24;
      const bright = y < h * 0.42;
      g.strokeStyle = bright
        ? (rand() > 0.4 ? "rgba(218, 144, 62, 0.34)" : "rgba(85, 42, 14, 0.28)")
        : (rand() > 0.5 ? "rgba(130, 72, 30, 0.25)" : "rgba(24, 10, 4, 0.32)");
      g.lineWidth = 2 + rand() * 1.8;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (rand() - 0.5) * 6, y + len * 0.5, x + (rand() - 0.5) * 8, y + len);
      g.stroke();
    }
  });
}

// Lion face texture: tawny forehead, golden eyes with dark rims, cream muzzle/chin, dark nose.
export function paintLionFace() {
  return makeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = "#cc893b";
    g.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.48;

    // Forehead warm shading
    const fh = g.createLinearGradient(0, 0, 0, h * 0.5);
    fh.addColorStop(0, "rgba(128, 70, 22, 0.35)");
    fh.addColorStop(1, "rgba(128, 70, 22, 0)");
    g.fillStyle = fh;
    g.fillRect(0, 0, w, h * 0.5);

    // Cream cheeks / muzzle base / chin
    const mg = g.createRadialGradient(cx, cy + 36, 6, cx, cy + 36, 56);
    mg.addColorStop(0, "#f2dbb0");
    mg.addColorStop(0.65, "#e6c38c");
    mg.addColorStop(1, "rgba(204, 137, 59, 0)");
    g.fillStyle = mg;
    g.beginPath();
    g.arc(cx, cy + 36, 56, 0, Math.PI * 2);
    g.fill();

    // Calm regal amber feline eyes (slightly hooded brow like lion_turnaround_sheet.png)
    for (const dir of [-1, 1]) {
      const ex = cx + dir * 32;
      const ey = cy - 6;

      // Soft dark feline eye socket & rim
      g.fillStyle = "#3c2010";
      g.beginPath();
      g.ellipse(ex, ey, 14, 8.5, dir * 0.12, 0, Math.PI * 2);
      g.fill();

      // Warm golden-amber iris
      const ig = g.createRadialGradient(ex, ey, 1, ex, ey, 9);
      ig.addColorStop(0, "#f5be50");
      ig.addColorStop(0.75, "#c2781a");
      ig.addColorStop(1, "#6b380c");
      g.fillStyle = ig;
      g.beginPath();
      g.ellipse(ex, ey + 0.5, 10, 6.2, dir * 0.12, 0, Math.PI * 2);
      g.fill();

      // Pupil
      g.fillStyle = "#140b05";
      g.beginPath();
      g.arc(ex, ey + 0.5, 3.6, 0, Math.PI * 2);
      g.fill();

      // Catchlight
      g.fillStyle = "#fff6e0";
      g.beginPath();
      g.arc(ex - 2.5, ey - 1.5, 1.8, 0, Math.PI * 2);
      g.fill();

      // Regal furrowed brow ridge above eye
      g.strokeStyle = "rgba(115, 60, 20, 0.65)";
      g.lineWidth = 4;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(ex - dir * 14, ey - 8);
      g.quadraticCurveTo(ex, ey - 13, ex + dir * 14, ey - 6);
      g.stroke();
    }

    // Dark brown nose bridge shading
    g.fillStyle = "rgba(115, 62, 22, 0.25)";
    g.fillRect(cx - 10, cy - 8, 20, 32);

    // Triangular dark feline nose
    g.fillStyle = "#3b1f12";
    g.beginPath();
    g.moveTo(cx - 17, cy + 20);
    g.quadraticCurveTo(cx, cy + 16, cx + 17, cy + 20);
    g.lineTo(cx, cy + 36);
    g.closePath();
    g.fill();

    // Mouth cleft & whisker pads
    g.strokeStyle = "#3a1e10";
    g.lineWidth = 3;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx, cy + 35);
    g.lineTo(cx, cy + 46);
    g.moveTo(cx, cy + 46);
    g.quadraticCurveTo(cx - 14, cy + 54, cx - 24, cy + 46);
    g.moveTo(cx, cy + 46);
    g.quadraticCurveTo(cx + 14, cy + 54, cx + 24, cy + 46);
    g.stroke();
  });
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
