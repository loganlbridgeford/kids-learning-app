// Painterly seeded canvas textures (colour + bump) in the den3d style, for levels that load THREE from the CDN.
// Every painter takes THREE so it never mixes with den3d's vendored copy.

export const PX_PER_METRE = 128;

export function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pair(w, h) {
  const color = document.createElement("canvas");
  const bump = document.createElement("canvas");
  color.width = bump.width = w;
  color.height = bump.height = h;
  return { color, bump, g: color.getContext("2d"), b: bump.getContext("2d") };
}

export function canvasTex(THREE, canvas, opts) {
  const o = opts || {};
  const tex = new THREE.CanvasTexture(canvas);
  if (o.srgb !== false) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (o.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(o.repeat[0], o.repeat[1]);
  }
  return tex;
}

function texPair(THREE, p, repeat) {
  return {
    map: canvasTex(THREE, p.color, { repeat }),
    bump: canvasTex(THREE, p.bump, { repeat, srgb: false })
  };
}

const rgb = (c, k = 1) => `rgb(${Math.min(255, c[0] * k) | 0}, ${Math.min(255, c[1] * k) | 0}, ${Math.min(255, c[2] * k) | 0})`;

function speckle(g, b, rand, w, h, count, light, dark) {
  for (let i = 0; i < count; i++) {
    const up = rand() > 0.5;
    const x = rand() * w;
    const y = rand() * h;
    const s = 1 + rand() * 2;
    g.fillStyle = up ? light : dark;
    g.fillRect(x, y, s, s * (0.6 + rand() * 0.8));
    if (b) {
      b.fillStyle = up ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.2)";
      b.fillRect(x, y, s, s);
    }
  }
}

function blob(g, x, y, r, inner, outer) {
  const rad = g.createRadialGradient(x, y, 0, x, y, r);
  rad.addColorStop(0, inner);
  rad.addColorStop(1, outer);
  g.fillStyle = rad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

// Soft dark radial contact shadow (den3d paint.js), laid flat under props and characters.
export function paintContactShadow(THREE) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const rad = g.createRadialGradient(64, 64, 15, 64, 64, 64);
  rad.addColorStop(0, "rgba(18, 11, 6, 0.72)");
  rad.addColorStop(0.55, "rgba(18, 11, 6, 0.36)");
  rad.addColorStop(1, "rgba(18, 11, 6, 0)");
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  return canvasTex(THREE, c);
}

// Earthen shipyard ground: a worn, trampled dirt work area around the hull that frays into dusk grass, with
// sawdust drifts, pitch spills, cart ruts, clods and pebbles. `area` maps world x/z to the canvas.
export function paintYardGround(THREE, area, marks, seed = 11) {
  const px = area.px;
  const p = pair(px, px);
  const { g, b } = p;
  const rand = seeded(seed);
  const k = px / area.size;
  const X = (x) => (x - area.x0) * k;
  const Y = (z) => (z - area.z0) * k;

  g.fillStyle = "#4f5a2c";
  g.fillRect(0, 0, px, px);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, px, px);

  const grassTones = ["#5d6a32", "#4a5626", "#6b7236", "#55602b", "#717a3c", "#3f4a22"];
  for (let i = 0; i < 2600; i++) {
    blob(g, rand() * px, rand() * px, (0.25 + rand() * 0.7) * k, grassTones[i % grassTones.length] + "cc", grassTones[i % grassTones.length] + "00");
  }

  const dirt = (cx, cz, rx, rz, tone, alpha, frays) => {
    for (let i = 0; i < frays; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      const x = X(cx + Math.cos(a) * rx * r);
      const y = Y(cz + Math.sin(a) * rz * r);
      const s = (0.5 + rand() * 1.3) * k * (1.15 - r * 0.5);
      blob(g, x, y, s, `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, ${alpha})`, `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, 0)`);
    }
  };
  for (const d of marks.dirt) dirt(d.x, d.z, d.rx, d.rz, d.tone || [122, 92, 60], d.alpha ?? 0.5, d.frays || 900);

  for (const r of marks.ruts || []) {
    g.lineCap = b.lineCap = "round";
    for (const off of [-0.32, 0.32]) {
      g.beginPath();
      b.beginPath();
      r.pts.forEach(([x, z], i) => {
        const fx = X(x) + off * k * r.nx;
        const fy = Y(z) + off * k * r.nz;
        if (i) { g.lineTo(fx, fy); b.lineTo(fx, fy); } else { g.moveTo(fx, fy); b.moveTo(fx, fy); }
      });
      g.strokeStyle = "rgba(70, 48, 28, 0.42)";
      g.lineWidth = 0.16 * k;
      g.stroke();
      b.strokeStyle = "rgba(20, 20, 20, 0.5)";
      b.lineWidth = 0.12 * k;
      b.stroke();
    }
  }

  for (const s of marks.sawdust || []) {
    for (let i = 0; i < 70; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * s.r;
      blob(g, X(s.x + Math.cos(a) * r), Y(s.z + Math.sin(a) * r), (0.12 + rand() * 0.3) * k, "rgba(214, 176, 118, 0.42)", "rgba(214, 176, 118, 0)");
    }
  }
  for (const s of marks.pitch || []) {
    for (let i = 0; i < 14; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * s.r;
      const x = X(s.x + Math.cos(a) * r);
      const y = Y(s.z + Math.sin(a) * r);
      const sz = (0.12 + rand() * 0.34) * k;
      g.fillStyle = "rgba(22, 14, 8, 0.55)";
      g.beginPath();
      g.ellipse(x, y, sz, sz * (0.5 + rand() * 0.5), rand() * 3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(120, 90, 60, 0.18)";
      g.beginPath();
      g.ellipse(x - sz * 0.2, y - sz * 0.2, sz * 0.4, sz * 0.18, rand() * 3, 0, Math.PI * 2);
      g.fill();
      b.fillStyle = "rgba(170,170,170,0.7)";
      b.beginPath();
      b.ellipse(x, y, sz, sz * 0.7, 0, 0, Math.PI * 2);
      b.fill();
    }
  }
  for (const s of marks.shade || []) blob(g, X(s.x), Y(s.z), s.r * k, `rgba(26, 17, 9, ${s.a || 0.4})`, "rgba(26, 17, 9, 0)");

  const area2 = (px / 1024) ** 2;
  for (let i = 0; i < 2200 * area2; i++) {
    const x = rand() * px;
    const y = rand() * px;
    const r = 1.2 + rand() * 3.2;
    const tone = 70 + rand() * 80;
    g.fillStyle = `rgba(${tone + 40}, ${tone + 20}, ${tone}, 0.5)`;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.75, rand() * 3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255, 236, 200, 0.22)";
    g.fillRect(x - r * 0.4, y - r * 0.5, r * 0.6, r * 0.3);
    const bv = 170 + rand() * 80;
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.beginPath();
    b.ellipse(x, y, r, r * 0.75, 0, 0, Math.PI * 2);
    b.fill();
  }
  speckle(g, b, rand, px, px, 26000 * area2, "rgba(255, 236, 200, 0.1)", "rgba(24, 14, 6, 0.2)");

  g.lineCap = "round";
  for (let i = 0; i < 900 * area2; i++) {
    const x = rand() * px;
    const y = rand() * px;
    const len = 3 + rand() * 7;
    const a = -Math.PI / 2 + (rand() - 0.5) * 0.9;
    g.strokeStyle = rand() > 0.5 ? "rgba(132, 140, 70, 0.35)" : "rgba(40, 46, 20, 0.3)";
    g.lineWidth = 1 + rand();
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  for (let i = 0; i < 40 * area2; i++) {
    let x = rand() * px;
    let y = rand() * px;
    let a = rand() * Math.PI * 2;
    g.beginPath();
    b.beginPath();
    g.moveTo(x, y);
    b.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      a += (rand() - 0.5) * 1.1;
      x += Math.cos(a) * 9;
      y += Math.sin(a) * 9;
      g.lineTo(x, y);
      b.lineTo(x, y);
    }
    g.lineWidth = 1.3;
    g.strokeStyle = "rgba(30, 18, 8, 0.45)";
    g.stroke();
    b.lineWidth = 2.6;
    b.strokeStyle = "rgba(0,0,0,0.6)";
    b.stroke();
  }
  const out = texPair(THREE, p);
  out.map.anisotropy = 8;
  return out;
}

// Tiling dusk meadow for the land beyond the yard.
export function paintMeadow(THREE, repeat, seed = 5) {
  const p = pair(512, 512);
  const { g, b } = p;
  const rand = seeded(seed);
  g.fillStyle = "#4c5729";
  g.fillRect(0, 0, 512, 512);
  b.fillStyle = "#7a7a7a";
  b.fillRect(0, 0, 512, 512);
  const tones = ["#5b6630", "#435022", "#6c7438", "#525d2a", "#3a4520"];
  for (let i = 0; i < 260; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 14 + rand() * 40;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) blob(g, x + ox, y + oy, r, tones[i % tones.length] + "aa", tones[i % tones.length] + "00");
  }
  g.lineCap = "round";
  for (let i = 0; i < 5200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 4 + rand() * 9;
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.1;
    g.strokeStyle = rand() > 0.55 ? "rgba(150, 150, 76, 0.32)" : "rgba(30, 36, 14, 0.32)";
    g.lineWidth = 1 + rand() * 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
    b.strokeStyle = rand() > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.18)";
    b.lineWidth = 1.4;
    b.beginPath();
    b.moveTo(x, y);
    b.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    b.stroke();
  }
  return texPair(THREE, p, repeat);
}

// Adzed gopher-wood timber: knots, checks, adze scallops, weathering. Painted with the grain running down a
// 256x512 sheet, then turned so the returned 512x256 texture runs its grain along u.
export function paintTimber(THREE, tone, repeat, seed = 31) {
  const w = 256;
  const h = 512;
  const p = pair(w, h);
  const { g, b } = p;
  const rand = seeded(seed);
  g.fillStyle = rgb(tone);
  g.fillRect(0, 0, w, h);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const x = rand() * w;
    const bw = 6 + rand() * 26;
    const k = 0.82 + rand() * 0.34;
    g.fillStyle = rgb(tone, k);
    g.globalAlpha = 0.5;
    g.fillRect(x, 0, bw, h);
    g.fillRect(x - w, 0, bw, h);
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 120; i++) {
    let x = rand() * w;
    const dark = rand() > 0.35;
    g.strokeStyle = dark ? "rgba(40, 22, 10, 0.32)" : "rgba(255, 226, 180, 0.12)";
    b.strokeStyle = dark ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.2)";
    g.lineWidth = b.lineWidth = 0.8 + rand() * 1.6;
    g.beginPath();
    b.beginPath();
    g.moveTo(x, 0);
    b.moveTo(x, 0);
    for (let y = 0; y <= h; y += 32) {
      x += (rand() - 0.5) * 3;
      g.lineTo(x, y);
      b.lineTo(x, y);
    }
    g.stroke();
    b.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 4 + rand() * 7;
    g.fillStyle = "rgba(48, 26, 12, 0.75)";
    g.beginPath();
    g.ellipse(x, y, r, r * 1.6, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(48, 26, 12, 0.35)";
    for (let ring = 1; ring < 4; ring++) {
      g.beginPath();
      g.ellipse(x, y, r + ring * 3, (r + ring * 3) * 2.2, 0, 0, Math.PI * 2);
      g.stroke();
    }
    b.fillStyle = "rgba(0,0,0,0.5)";
    b.beginPath();
    b.ellipse(x, y, r, r * 1.6, 0, 0, Math.PI * 2);
    b.fill();
  }
  for (let i = 0; i < 40; i++) {
    const y = rand() * h;
    const x = rand() * w;
    const sw = 30 + rand() * 60;
    const grad = g.createLinearGradient(0, y, 0, y + 16);
    grad.addColorStop(0, "rgba(255, 230, 190, 0.1)");
    grad.addColorStop(1, "rgba(30, 16, 6, 0.12)");
    g.fillStyle = grad;
    g.fillRect(x, y, sw, 16);
    b.fillStyle = "rgba(255,255,255,0.08)";
    b.fillRect(x, y, sw, 8);
  }
  for (let i = 0; i < 14; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 20 + rand() * 60;
    g.strokeStyle = "rgba(26, 14, 6, 0.6)";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rand() - 0.5) * 3, y + len);
    g.stroke();
    b.strokeStyle = "rgba(0,0,0,0.8)";
    b.lineWidth = 2;
    b.beginPath();
    b.moveTo(x, y);
    b.lineTo(x, y + len);
    b.stroke();
  }
  speckle(g, b, rand, w, h, 2600, "rgba(255, 236, 200, 0.08)", "rgba(20, 10, 4, 0.16)");
  const turn = (src) => {
    const c = document.createElement("canvas");
    c.width = h;
    c.height = w;
    const x = c.getContext("2d");
    x.translate(h, 0);
    x.rotate(Math.PI / 2);
    x.drawImage(src, 0, 0);
    return c;
  };
  return texPair(THREE, { color: turn(p.color), bump: turn(p.bump) }, repeat || [1, 1]);
}

// The hull's strake sheet: `rows` plank courses across the height, butt joints staggered along the width,
// trenail pegs, and black pitch that coats the stern end and the lower courses. Also returns a roughness map
// so the pitch reads wet against dry timber.
export function paintStrakes(THREE, rows, pitchEnd, seed = 41) {
  const w = 2048;
  const h = 1024;
  const p = pair(w, h);
  const { g, b } = p;
  const rough = document.createElement("canvas");
  rough.width = 512;
  rough.height = 256;
  const r = rough.getContext("2d");
  const rand = seeded(seed);
  const rowH = h / rows;
  const woods = [[124, 90, 62], [112, 80, 54], [136, 100, 68], [104, 76, 52], [120, 88, 60]];
  g.fillStyle = "#24160c";
  g.fillRect(0, 0, w, h);
  b.fillStyle = "#202020";
  b.fillRect(0, 0, w, h);
  for (let row = 0; row < rows; row++) {
    const y = row * rowH;
    let x = -rand() * 300;
    while (x < w) {
      const pw = 380 + rand() * 360;
      const c = woods[Math.floor(rand() * woods.length)];
      const k = 0.86 + rand() * 0.26;
      const grad = g.createLinearGradient(0, y, 0, y + rowH);
      grad.addColorStop(0, rgb(c, k * 1.16));
      grad.addColorStop(0.55, rgb(c, k));
      grad.addColorStop(1, rgb(c, k * 0.7));
      g.fillStyle = grad;
      g.fillRect(x + 2, y + 2, pw - 4, rowH - 4);
      for (let i = 0; i < 9; i++) {
        let gy = y + 4 + rand() * (rowH - 8);
        g.strokeStyle = rand() > 0.4 ? "rgba(52, 28, 12, 0.3)" : "rgba(255, 226, 180, 0.12)";
        g.lineWidth = 0.8 + rand() * 1.2;
        g.beginPath();
        g.moveTo(x, gy);
        for (let gx = x; gx < x + pw; gx += 40) {
          gy += (rand() - 0.5) * 2.2;
          g.lineTo(gx, gy);
        }
        g.stroke();
      }
      const bv = 150 + Math.floor(rand() * 60);
      const bg = b.createLinearGradient(0, y, 0, y + rowH);
      bg.addColorStop(0, `rgb(${bv + 40},${bv + 40},${bv + 40})`);
      bg.addColorStop(1, `rgb(${bv - 50},${bv - 50},${bv - 50})`);
      b.fillStyle = bg;
      b.fillRect(x + 3, y + 3, pw - 6, rowH - 6);
      g.fillStyle = "rgba(30, 16, 6, 0.8)";
      for (const ex of [x + 14, x + pw - 16]) {
        for (const ey of [y + rowH * 0.3, y + rowH * 0.7]) {
          g.beginPath();
          g.arc(ex, ey, 3.2, 0, Math.PI * 2);
          g.fill();
        }
      }
      x += pw;
    }
    g.fillStyle = "rgba(255, 232, 190, 0.16)";
    g.fillRect(0, y + 2, w, 2);
  }
  r.fillStyle = "rgb(0, 232, 0)";
  r.fillRect(0, 0, 512, 256);
  const pitchX = pitchEnd * w;
  for (let i = 0; i < 1400; i++) {
    const u = Math.pow(rand(), 1.6);
    const x = u * pitchX * 1.25;
    const y = h * (0.05 + rand() * 0.95);
    const fade = 1 - Math.min(1, x / (pitchX * 1.25));
    if (rand() > fade * 1.15) continue;
    const s = 30 + rand() * 90;
    blob(g, x, y, s, "rgba(18, 11, 7, 0.55)", "rgba(18, 11, 7, 0)");
    blob(r, x / 4, y / 4, s / 4, "rgba(0, 120, 0, 0.6)", "rgba(0, 120, 0, 0)");
  }
  const coat = g.createLinearGradient(0, 0, pitchX * 1.1, 0);
  coat.addColorStop(0, "rgba(16, 10, 6, 0.86)");
  coat.addColorStop(0.7, "rgba(16, 10, 6, 0.7)");
  coat.addColorStop(1, "rgba(16, 10, 6, 0)");
  g.fillStyle = coat;
  g.fillRect(0, 0, pitchX * 1.1, h);
  const low = g.createLinearGradient(0, h, 0, h * 0.62);
  low.addColorStop(0, "rgba(16, 10, 6, 0.7)");
  low.addColorStop(1, "rgba(16, 10, 6, 0)");
  g.fillStyle = low;
  g.fillRect(0, h * 0.62, w * 0.78, h * 0.38);
  const rc = r.createLinearGradient(0, 0, pitchX * 0.28, 0);
  rc.addColorStop(0, "rgb(0, 110, 0)");
  rc.addColorStop(1, "rgba(0, 110, 0, 0)");
  r.fillStyle = rc;
  r.fillRect(0, 0, pitchX * 0.28, 256);
  for (let i = 0; i < 260; i++) {
    const x = rand() * pitchX;
    const y = rand() * h;
    const len = 20 + rand() * 70;
    g.strokeStyle = "rgba(70, 50, 34, 0.28)";
    g.lineWidth = 1.5 + rand() * 2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rand() - 0.5) * 6, y + len);
    g.stroke();
    g.strokeStyle = "rgba(255, 220, 170, 0.1)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x + 2, y);
    g.lineTo(x + 2, y + len * 0.6);
    g.stroke();
  }
  speckle(g, b, rand, w, h, 16000, "rgba(255, 236, 200, 0.07)", "rgba(20, 10, 4, 0.16)");
  const out = texPair(THREE, p);
  out.rough = canvasTex(THREE, rough, { srgb: false });
  return out;
}

// Twisted hemp rope: diagonal strands with shadowed lays.
export function paintRope(THREE, repeat) {
  const p = pair(128, 128);
  const { g, b } = p;
  const rand = seeded(61);
  g.fillStyle = "#8c6a3e";
  g.fillRect(0, 0, 128, 128);
  b.fillStyle = "#606060";
  b.fillRect(0, 0, 128, 128);
  for (let i = -8; i < 16; i++) {
    const x = i * 16;
    const grad = g.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, "#5a3e20");
    grad.addColorStop(0.45, "#b89060");
    grad.addColorStop(1, "#5a3e20");
    g.save();
    g.translate(x, 0);
    g.transform(1, 0, 0.6, 1, 0, 0);
    g.fillStyle = grad;
    g.fillRect(0, 0, 16, 128);
    g.restore();
    const bg = b.createLinearGradient(x, 0, x + 16, 0);
    bg.addColorStop(0, "#202020");
    bg.addColorStop(0.45, "#f0f0f0");
    bg.addColorStop(1, "#202020");
    b.save();
    b.translate(x, 0);
    b.transform(1, 0, 0.6, 1, 0, 0);
    b.fillStyle = bg;
    b.fillRect(0, 0, 16, 128);
    b.restore();
  }
  speckle(g, null, rand, 128, 128, 900, "rgba(255, 236, 200, 0.16)", "rgba(30, 16, 6, 0.22)");
  return texPair(THREE, p, repeat);
}

// Weathered fieldstone: mottled lichen-warm rock with fractures and pits.
export function paintStone(THREE, repeat, seed = 71) {
  const p = pair(256, 256);
  const { g, b } = p;
  const rand = seeded(seed);
  g.fillStyle = "#77685a";
  g.fillRect(0, 0, 256, 256);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 256, 256);
  const tones = ["#8a7a68", "#6a5c4e", "#958670", "#5c5046", "#7e745e"];
  for (let i = 0; i < 160; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 8 + rand() * 30;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
      blob(g, x + ox, y + oy, r, tones[i % tones.length] + "bb", tones[i % tones.length] + "00");
      const v = 90 + Math.floor(rand() * 90);
      blob(b, x + ox, y + oy, r, `rgba(${v},${v},${v},0.6)`, `rgba(${v},${v},${v},0)`);
    }
  }
  for (let i = 0; i < 40; i++) blob(g, rand() * 256, rand() * 256, 4 + rand() * 10, "rgba(120, 130, 70, 0.3)", "rgba(120, 130, 70, 0)");
  for (let i = 0; i < 12; i++) {
    let x = rand() * 256;
    let y = rand() * 256;
    let a = rand() * Math.PI * 2;
    g.beginPath();
    b.beginPath();
    g.moveTo(x, y);
    b.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      a += (rand() - 0.5) * 1.2;
      x += Math.cos(a) * 10;
      y += Math.sin(a) * 10;
      g.lineTo(x, y);
      b.lineTo(x, y);
    }
    g.strokeStyle = "rgba(26, 18, 12, 0.55)";
    g.lineWidth = 1.3;
    g.stroke();
    b.strokeStyle = "rgba(0,0,0,0.8)";
    b.lineWidth = 2.4;
    b.stroke();
  }
  speckle(g, b, rand, 256, 256, 3400, "rgba(255, 240, 214, 0.1)", "rgba(16, 10, 6, 0.2)");
  return texPair(THREE, p, repeat);
}

// Glossy black-brown pitch with streaks, for barrels, the cauldron and drips.
export function paintPitch(THREE, repeat) {
  const p = pair(256, 256);
  const { g, b } = p;
  const rand = seeded(83);
  g.fillStyle = "#1a110b";
  g.fillRect(0, 0, 256, 256);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 30 + rand() * 120;
    g.strokeStyle = rand() > 0.5 ? "rgba(80, 56, 36, 0.3)" : "rgba(6, 4, 2, 0.5)";
    g.lineWidth = 2 + rand() * 5;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + 6, y + len * 0.3, x - 6, y + len * 0.6, x + (rand() - 0.5) * 10, y + len);
    g.stroke();
    b.strokeStyle = rand() > 0.5 ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)";
    b.lineWidth = 3;
    b.stroke();
  }
  speckle(g, b, rand, 256, 256, 1200, "rgba(255, 220, 170, 0.08)", "rgba(0, 0, 0, 0.25)");
  return texPair(THREE, p, repeat);
}

// Dabbed leaf clusters for cedar and olive canopies.
export function paintFoliage(THREE, base, repeat, seed = 91) {
  const p = pair(256, 256);
  const { g, b } = p;
  const rand = seeded(seed);
  g.fillStyle = rgb(base, 0.6);
  g.fillRect(0, 0, 256, 256);
  b.fillStyle = "#404040";
  b.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 3 + rand() * 7;
    const k = 0.55 + rand() * 0.85;
    const a = rand() * Math.PI;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
      if (x + ox < -12 || x + ox > 268 || y + oy < -12 || y + oy > 268) continue;
      g.fillStyle = rgb(base, k);
      g.beginPath();
      g.ellipse(x + ox, y + oy, r, r * 0.55, a, 0, Math.PI * 2);
      g.fill();
      const v = Math.floor(80 + k * 120);
      b.fillStyle = `rgb(${v},${v},${v})`;
      b.beginPath();
      b.ellipse(x + ox, y + oy, r, r * 0.55, a, 0, Math.PI * 2);
      b.fill();
    }
  }
  return texPair(THREE, p, repeat);
}

// Cloud sheet for the sky dome: A = cloud cover, R = how sunlit that cloud is, G = how much of it is storm.
// Tiles horizontally (azimuth) over the band from the horizon (bottom) to the zenith (top).
export function paintSkyClouds(THREE, sunU, stormU) {
  const w = 1024;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const rand = seeded(17);
  g.fillStyle = "rgba(0, 0, 0, 0)";
  g.fillRect(0, 0, w, h);
  const wrapDist = (u, v) => Math.min(Math.abs(u - v), 1 - Math.abs(u - v));
  const puff = (x, y, rx, ry, lit, storm, fair) => {
    for (const ox of [-w, 0, w]) {
      const cx = x + ox;
      if (cx < -rx || cx > w + rx) continue;
      g.save();
      g.translate(cx, y);
      g.scale(1, ry / rx);
      const rad = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      rad.addColorStop(0, `rgba(${lit}, ${storm}, 0, ${fair})`);
      rad.addColorStop(0.6, `rgba(${lit}, ${storm}, 0, ${fair * 0.6})`);
      rad.addColorStop(1, `rgba(${lit}, ${storm}, 0, 0)`);
      g.fillStyle = rad;
      g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    }
  };
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 260; i++) {
    const u = rand();
    const v = Math.pow(rand(), 1.7);
    const toSun = wrapDist(u, sunU);
    const toStorm = wrapDist(u, stormU);
    const stormy = Math.max(0, 1 - toStorm / 0.3);
    const lit = Math.round(255 * Math.max(0.08, 1 - toSun / 0.42) * (1 - v * 0.5));
    const rx = (40 + rand() * 110) * (1 + stormy * 0.8);
    const ry = rx * (0.18 + rand() * 0.16) * (1 + stormy * 0.6);
    const y = h - 8 - v * h * 0.85;
    puff(u * w, y, rx, ry, lit, Math.round(stormy * 255), 0.05 + 0.1 * (1 - v) + stormy * 0.08);
  }
  g.globalCompositeOperation = "source-over";
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

function glowCanvas(stops, size) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const h = size / 2;
  const rad = g.createRadialGradient(h, h, 1, h, h, h);
  for (const [at, col] of stops) rad.addColorStop(at, col);
  g.fillStyle = rad;
  g.fillRect(0, 0, size, size);
  return c;
}

export function paintGlowHalo(THREE) {
  return canvasTex(THREE, glowCanvas([[0, "rgba(255, 210, 120, 0.65)"], [0.4, "rgba(255, 125, 32, 0.26)"], [1, "rgba(255, 80, 12, 0)"]], 64));
}

export function paintMote(THREE) {
  return canvasTex(THREE, glowCanvas([[0, "rgba(255, 248, 225, 1)"], [0.45, "rgba(255, 200, 140, 0.5)"], [1, "rgba(255, 200, 140, 0)"]], 32));
}

// den3d's procedural flame: upward-scrolling turbulence, hot white core to orange body to red licking tips.
const FLAME_VERT = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float t = uTime * 6.5 + uPhase;
    pos.x += sin(t + uv.y * 4.5) * 0.022 * uv.y + sin(t * 1.9 + uv.y * 7.0) * 0.012 * uv.y * uv.y;
    pos.z += cos(t * 1.3 + uv.y * 5.0) * 0.014 * uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;
const FLAME_FRAG = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) { return 0.58 * noise(p) + 0.28 * noise(p * 2.13 + vec2(1.7, 9.2)) + 0.14 * noise(p * 4.21 + vec2(8.3, 2.8)); }
  void main() {
    float t = uTime + uPhase * 0.7;
    vec2 uv = vUv;
    float xOff = (sin(uv.y * 6.0 - t * 9.5) * 0.08 + sin(uv.y * 11.0 - t * 14.0) * 0.04) * uv.y;
    float cx = (uv.x - 0.5) * 2.0 + xOff;
    float baseRound = smoothstep(0.0, 0.16, uv.y);
    float width = mix(0.86, 0.06, pow(uv.y, 0.78));
    float dist = abs(cx) / max(width, 0.001);
    float turb = fbm(vec2(uv.x * 3.4 + uPhase, uv.y * 3.2 - t * 3.4)) * 0.65 + fbm(vec2(uv.x * 6.5 - uPhase, uv.y * 5.0 - t * 5.6)) * 0.35;
    float verticalFade = 1.0 - smoothstep(0.32, 0.98, uv.y + (0.5 - turb) * 0.42);
    float shape = (1.0 - smoothstep(0.28, 1.08, dist + (0.5 - turb) * 0.55)) * baseRound * verticalFade;
    float intensity = clamp(shape * 1.75, 0.0, 1.0);
    if (intensity < 0.02) discard;
    float coreMask = clamp((1.0 - dist * 1.35) * (1.0 - uv.y * 1.35) * 1.6 + turb * 0.25, 0.0, 1.0);
    vec3 col = mix(vec3(0.88, 0.16, 0.02), vec3(1.0, 0.48, 0.06), smoothstep(0.05, 0.45, intensity));
    col = mix(col, vec3(1.0, 0.84, 0.28), smoothstep(0.42, 0.80, intensity));
    col = mix(col, vec3(1.0, 0.99, 0.88), smoothstep(0.55, 0.95, coreMask * intensity));
    gl_FragColor = vec4(col * 1.18, intensity * 0.92);
  }
`;

export function createFlameMaterial(THREE, phase) {
  return new THREE.ShaderMaterial({
    vertexShader: FLAME_VERT,
    fragmentShader: FLAME_FRAG,
    uniforms: { uTime: { value: 0 }, uPhase: { value: phase } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false
  });
}

// ---- animal hides ------------------------------------------------------------------------------------------
// Low-poly palette models keep their texture only as a light/dark mask (eyes, hooves, tusks stay readable);
// the colour is replaced with a painted hide pattern computed in the model's bind-pose space, so it sticks to
// the skin while the rig animates.
const HIDE_NOISE = `
  varying vec3 vHideP;
  uniform vec3 uHideBase;
  uniform vec3 uHidePatch;
  uniform vec3 uHideLine;
  uniform float uHideScale;
  uniform float uHideL0;
  float hideHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  vec3 hideHash3(vec3 p) {
    return fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 43758.5453);
  }
  float hideNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hideHash(i), hideHash(i + vec3(1, 0, 0)), f.x), mix(hideHash(i + vec3(0, 1, 0)), hideHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hideHash(i + vec3(0, 0, 1)), hideHash(i + vec3(1, 0, 1)), f.x), mix(hideHash(i + vec3(0, 1, 1)), hideHash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float hideFbm(vec3 p) { return hideNoise(p) * 0.55 + hideNoise(p * 2.1 + 3.1) * 0.3 + hideNoise(p * 4.3 + 7.7) * 0.15; }
  vec3 hideVoronoi(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    float f1 = 8.0;
    float f2 = 8.0;
    vec3 cell = vec3(0.0);
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 g = vec3(float(x), float(y), float(z));
      vec3 o = hideHash3(i + g) * 0.8 + 0.1;
      float d = length(g + o - f);
      if (d < f1) { f2 = f1; f1 = d; cell = i + g; }
      else if (d < f2) f2 = d;
    }
    return vec3(f1, f2, hideHash(cell));
  }
`;
const HIDE_COLOUR = `
  #include <map_fragment>
  {
    float lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    float shade = clamp(pow(lum / uHideL0, 0.6), 0.35, 1.15);
    vec3 p = vHideP * uHideScale;
    vec3 hide = uHideBase * (0.84 + 0.32 * hideFbm(p * 3.0));
    #ifdef HIDE_GIRAFFE
      vec3 v = hideVoronoi(p * 12.0 + hideFbm(p * 6.0) * 0.6);
      float edge = smoothstep(0.04, 0.1, v.y - v.x);
      vec3 patchCol = uHidePatch * (0.78 + 0.4 * v.z) * (0.9 + 0.2 * hideFbm(p * 14.0));
      hide = mix(uHideLine * (0.92 + 0.16 * hideFbm(p * 8.0)), patchCol, edge);
      hide = mix(hide, uHideLine, smoothstep(0.32, 0.1, vHideP.y * uHideScale) * 0.6);
    #endif
    #ifdef HIDE_WRINKLE
      float w = abs(sin(p.y * 70.0 + hideFbm(p * 7.0) * 8.0 + sin(p.z * 23.0) * 1.2));
      hide *= mix(0.88, 1.0, smoothstep(0.0, 0.3, w));
      vec3 cr = hideVoronoi(p * 38.0 + hideFbm(p * 11.0) * 0.5);
      hide *= 1.0 - (1.0 - smoothstep(0.0, 0.08, cr.y - cr.x)) * 0.22;
      hide *= 0.84 + 0.3 * hideFbm(p * 30.0);
    #endif
    diffuseColor.rgb = hide * shade;
  }
`;

function linearLum(r, g, b) {
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
}

function bodyLuminance(mesh) {
  const mat = mesh.material;
  const uv = mesh.geometry.attributes.uv;
  const img = mat.map && mat.map.image;
  if (!uv || !img || !img.width) return 0.3;
  const c = document.createElement("canvas");
  c.width = Math.min(256, img.width);
  c.height = Math.min(256, img.height);
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0, c.width, c.height);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const flip = mat.map.flipY;
  const vals = [];
  const step = Math.max(1, Math.floor(uv.count / 2000));
  for (let i = 0; i < uv.count; i += step) {
    const u = ((uv.getX(i) % 1) + 1) % 1;
    const v = ((uv.getY(i) % 1) + 1) % 1;
    const x = Math.min(c.width - 1, Math.floor(u * c.width));
    const y = Math.min(c.height - 1, Math.floor((flip ? 1 - v : v) * c.height));
    const k = (y * c.width + x) * 4;
    vals.push(linearLum(px[k], px[k + 1], px[k + 2]));
  }
  vals.sort((a, b) => a - b);
  return Math.max(0.02, vals[Math.floor(vals.length * 0.6)] || 0.3);
}

export function storybookHide(THREE, mesh, o) {
  const src = mesh.material;
  const box = new THREE.Box3().setFromBufferAttribute(mesh.geometry.attributes.position);
  const height = Math.max(1e-3, box.max.y - box.min.y);
  const base = new THREE.Color(o.base);
  const mat = new THREE.MeshStandardMaterial({
    map: src.map,
    roughness: o.roughness ?? 0.8,
    metalness: 0,
    emissive: base.clone().multiplyScalar(o.lift ?? 0.1)
  });
  mat.defines = {};
  if (o.kind === "giraffe") mat.defines.HIDE_GIRAFFE = "";
  if (o.kind === "elephant") mat.defines.HIDE_WRINKLE = "";
  const uniforms = {
    uHideBase: { value: base },
    uHidePatch: { value: new THREE.Color(o.patch ?? o.base) },
    uHideLine: { value: new THREE.Color(o.line ?? o.base) },
    uHideScale: { value: o.scale ?? 1 / height },
    uHideL0: { value: bodyLuminance(mesh) }
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = "varying vec3 vHideP;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvHideP = position;");
    shader.fragmentShader = HIDE_NOISE + shader.fragmentShader.replace("#include <map_fragment>", HIDE_COLOUR);
  };
  mat.customProgramCacheKey = () => "hide-" + (o.kind || "plain");
  return mat;
}

export function paintWool(THREE, seed = 61) {
  const p = pair(256, 256);
  const { g, b } = p;
  const rand = seeded(seed);
  g.fillStyle = "#d9ccb4";
  g.fillRect(0, 0, 256, 256);
  b.fillStyle = "#707070";
  b.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 4 + rand() * 7;
    const k = rand();
    g.fillStyle = k > 0.5 ? "rgba(245, 236, 216, 0.55)" : "rgba(160, 140, 110, 0.35)";
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(120, 100, 76, 0.35)";
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(x, y, r * 0.7, rand() * 6, rand() * 6 + 3.5);
    g.stroke();
    const grad = b.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.5)");
    grad.addColorStop(1, "rgba(0,0,0,0.25)");
    b.fillStyle = grad;
    b.beginPath();
    b.arc(x, y, r, 0, Math.PI * 2);
    b.fill();
  }
  return {
    map: canvasTex(THREE, p.color, { repeat: [3, 2] }),
    bump: canvasTex(THREE, p.bump, { repeat: [3, 2], srgb: false })
  };
}
