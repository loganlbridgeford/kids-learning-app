const PART = "assets/concept/parts/";
const ART = "assets/concept/";
const images = {};
const deaths = [];
const dust = [];

function img(src) {
  if (!images[src]) {
    const el = new Image();
    el.src = src;
    images[src] = el;
  }
  return images[src];
}

function ready(el) {
  return el && el.complete && el.naturalWidth > 0;
}

const KNIGHT = {
  front: {
    h: 342,
    body: "front-body.png",
    arm: { file: "front-arm.png", pivot: [109, 163] },
    shield: { file: "front-shield.png", pivot: [220, 133] },
    legL: { file: "front-legL.png", pivot: [139, 275], sole: 341 },
    legR: { file: "front-legR.png", pivot: [208, 275], sole: 339 },
  },
  side: {
    h: 338,
    body: "side-body.png",
    cape: { file: "side-cape.png", pivot: [99, 151] },
    arm: { file: "side-arm.png", pivot: [77, 199] },
    legL: { file: "side-leg.png", pivot: [68, 263], sole: 337 },
  },
  back: {
    h: 338,
    body: "back-body.png",
    cape: { file: "back-cape.png", pivot: [101, 221] },
    shield: { file: "back-shield.png", pivot: [38, 146] },
    arm: { file: "back-sword.png", pivot: [178, 170] },
    legL: { file: "back-legL.png", pivot: [78, 309], sole: 337 },
    legR: { file: "back-legR.png", pivot: [138, 309], sole: 337 },
  },
};

function visual() {
  const g = window.game;
  if (!g.visual) {
    g.visual = { dist: 0, phase: 0, walk: 0, cape: 0, last: performance.now(), riseStart: 0, dt: 0.016 };
  }
  return g.visual;
}

function tickVisual(now) {
  const v = visual();
  const dt = Math.min(0.05, Math.max(0, (now - v.last) / 1000));
  v.last = now;
  v.dt = dt;
  return { v, dt };
}

function dirOf(facing) {
  const fx = Math.cos(facing);
  const fy = Math.sin(facing);
  if (Math.abs(fy) >= Math.abs(fx)) return { dir: fy > 0 ? "front" : "back", flip: false };
  return { dir: "side", flip: fx > 0 };
}

function legPose(phase, amp) {
  const u = ((phase % 1) + 1) % 1;
  if (u < 0.5) {
    const t = u / 0.5;
    return { rot: amp * (1 - 2 * t), lift: 0 };
  }
  const t = (u - 0.5) / 0.5;
  return { rot: -amp + t * 2 * amp, lift: -Math.sin(t * Math.PI) * 12 };
}

function paintBone(ctx, el, drawH, pivot, rot, lift) {
  if (!ready(el)) return false;
  const s = drawH / el.naturalHeight;
  const w = el.naturalWidth * s;
  const x = -w / 2 + pivot[0] * s;
  const y = -drawH + pivot[1] * s;
  ctx.save();
  ctx.translate(x, y + (lift || 0));
  ctx.rotate(rot || 0);
  ctx.translate(-x, -y);
  ctx.drawImage(el, -w / 2, -drawH, w, drawH);
  ctx.restore();
  return true;
}

function bootLength(spec, drawH) {
  const leg = spec.legL;
  return ((leg.sole - leg.pivot[1]) * drawH) / spec.h;
}

export function drawKnightRig(ctx, now) {
  const pack = dirOf(window.game.facing);
  const spec = KNIGHT[pack.dir];
  const body = img(PART + spec.body);
  if (!ready(body)) return false;
  const { v, dt } = tickVisual(now);
  const g = window.game;
  const drawH = g.swingAnim > 0 ? 118 : 108;
  const reach = bootLength(spec, drawH);
  const amp = pack.dir === "side" ? 0.4 : 0.62;
  const step = 2 * Math.sin(amp) * reach;
  const stride = step * 2;
  if (v.lx == null) {
    v.lx = g.kx;
    v.ly = g.ky;
  }
  const moved = Math.hypot(g.kx - v.lx, g.ky - v.ly);
  v.lx = g.kx;
  v.ly = g.ky;
  if (moved > 0.05) v.dist += moved;
  const stepping = moved > 0.2;
  v.walk = stepping ? Math.min(1, v.walk + dt * 8) : Math.max(0, v.walk - dt * 6);
  const phase = stride > 1 ? (v.dist / stride) % 1 : 0;
  const prev = v.phase || 0;
  v.phase = phase;
  if (stepping && v.walk > 0.6 && crossed(prev, phase)) {
    dust.push({ x: g.kx + (phase < 0.5 ? -8 : 8), y: g.ky + 2, life: 0.35, r: 4 });
  }
  const bob = stepping ? -Math.abs(Math.sin(phase * Math.PI * 2)) * 2.4 : Math.sin(now / 520) * 0.8;
  const breath = stepping ? 0 : Math.sin(now / 480) * 0.012;
  let armRot = Math.sin((phase + 0.5) * Math.PI * 2) * 0.42 * v.walk;
  if (!stepping) armRot = Math.sin(now / 700) * 0.06;
  if (g.swingAnim > 0) {
    const u = 1 - g.swingAnim / 0.32;
    armRot = u < 0.28 ? -1.2 * (u / 0.28) : -1.2 + ((u - 0.28) / 0.72) * 2.55;
  }
  let shieldRot = Math.sin(phase * Math.PI * 2) * 0.22 * v.walk;
  let shieldLift = 0;
  if (g.shieldUp) {
    shieldRot = -0.75;
    shieldLift = -12;
  }
  const capeTarget = stepping ? -Math.cos(phase * Math.PI * 2) * 0.22 : Math.sin(now / 640) * 0.06;
  v.cape += (capeTarget - v.cape) * Math.min(1, dt * 8);
  const flinch = Math.min(1, (g.shake || 0) / 0.16);
  const left = legPose(phase, amp);
  const right = legPose(phase + 0.5, amp);
  ctx.save();
  ctx.translate(g.kx, g.ky + bob);
  if (flinch > 0) {
    ctx.translate(-Math.cos(g.facing) * 7 * flinch, -Math.sin(g.facing) * 7 * flinch);
    ctx.rotate(flinch * 0.14);
  }
  if (pack.flip) ctx.scale(-1, 1);
  ctx.save();
  ctx.filter = "blur(3.5px)";
  ctx.fillStyle = "rgba(28, 16, 8, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, -2, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.scale(1 + breath, 1 - breath);
  const order = right.lift < left.lift ? ["R", "L"] : ["L", "R"];
  if (spec.cape) {
    paintBone(ctx, img(PART + spec.cape.file), drawH, spec.cape.pivot, v.cape, 0);
  }
  paintBone(ctx, body, drawH, [body.naturalWidth / 2, body.naturalHeight - 1], flinch * -0.08, 0);
  for (const which of order) {
    const leg = which === "L" ? spec.legL : spec.legR;
    if (!leg) continue;
    const pose = which === "L" ? left : right;
    if (leg.far) ctx.globalAlpha = 0.82;
    paintBone(ctx, img(PART + leg.file), drawH, leg.pivot, pose.rot * v.walk, pose.lift * v.walk + (leg.far ? -3 : 0));
    ctx.globalAlpha = 1;
  }
  if (spec.arm) paintBone(ctx, img(PART + spec.arm.file), drawH, spec.arm.pivot, armRot, 0);
  if (spec.shield) paintBone(ctx, img(PART + spec.shield.file), drawH, spec.shield.pivot, shieldRot, shieldLift);
  ctx.restore();
  return true;
}

function crossed(prev, next) {
  const a = Math.floor(prev * 2);
  const b = Math.floor(next * 2);
  return a !== b;
}

export function drawDust(ctx) {
  const dt = visual().dt || 0.016;
  for (let i = dust.length - 1; i >= 0; i--) {
    const p = dust[i];
    p.life -= dt;
    p.r += dt * 10;
    if (p.life <= 0) {
      dust.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.fillStyle = "rgba(120, 96, 70, 0.45)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

const SPIRIT = {
  sword: { h: 96, file: "spirit-sword.png", srcH: 270, shoulder: [109, 76], wisps: [[51, 234], [70, 234], [101, 234], [121, 234], [143, 234]] },
  spear: { h: 112, file: "spirit-spear.png", srcH: 300, shoulder: [108, 66], wisps: [[53, 264], [71, 264], [101, 264], [121, 264], [145, 264]] },
  club: { h: 86, file: "spirit-club.png", srcH: 250, shoulder: [128, 96], wisps: [[62, 214], [91, 214], [115, 214], [140, 214], [163, 214]] },
  archer: { h: 100, file: "spirit-archer.png", srcH: 280, shoulder: [114, 72], wisps: [[52, 244], [81, 244], [99, 244], [127, 244], [153, 244]] },
};

function paintSpiritWeapon(ctx, kind) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const sleeve = ctx.createLinearGradient(0, -6, 18, 6);
  sleeve.addColorStop(0, "#4a2868");
  sleeve.addColorStop(1, "#1a0c22");
  ctx.fillStyle = sleeve;
  ctx.beginPath();
  ctx.ellipse(8, 0, 10, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#140814";
  ctx.beginPath();
  ctx.arc(16, 1, 3.2, 0, Math.PI * 2);
  ctx.fill();
  if (kind === "spear") {
    const wood = ctx.createLinearGradient(18, -2, 18, 3);
    wood.addColorStop(0, "#c4925a");
    wood.addColorStop(1, "#6a3e22");
    ctx.strokeStyle = wood;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(46, 0);
    ctx.stroke();
    const steel = ctx.createLinearGradient(40, 0, 56, 0);
    steel.addColorStop(0, "#d8d4cc");
    steel.addColorStop(1, "#f7f4ee");
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.moveTo(56, 0);
    ctx.lineTo(42, -3.4);
    ctx.lineTo(42, 3.4);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "club") {
    const wood = ctx.createLinearGradient(0, -8, 0, 8);
    wood.addColorStop(0, "#e0b070");
    wood.addColorStop(0.45, "#a56a38");
    wood.addColorStop(1, "#6a3c1c");
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.ellipse(30, 0, 14, 7, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(70, 36, 16, 0.7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(30, 0, 8, 0.4, 2.2);
    ctx.stroke();
  } else if (kind === "archer") {
    ctx.strokeStyle = "#a56a38";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(20, 0, 14, -1.15, 1.15);
    ctx.stroke();
    ctx.strokeStyle = "#e6d8c0";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    const x1 = 20 + Math.cos(-1.15) * 14;
    const y1 = Math.sin(-1.15) * 14;
    const x2 = 20 + Math.cos(1.15) * 14;
    const y2 = Math.sin(1.15) * 14;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = "#c4925a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(20, 0, 14, -1.05, 1.05);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#c8a15a";
    ctx.fillRect(16, -5, 3, 10);
    const blade = ctx.createLinearGradient(20, 0, 48, 0);
    blade.addColorStop(0, "#f4f1ea");
    blade.addColorStop(0.55, "#c5c9d2");
    blade.addColorStop(1, "#8e96a4");
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(20, -3.6);
    ctx.lineTo(46, 0);
    ctx.lineTo(20, 3.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 236, 170, 0.7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(24, -1);
    ctx.lineTo(40, 0);
    ctx.stroke();
  }
}

function spiritPhase(actor, dt, speed) {
  if (actor._vis == null) actor._vis = { phase: actor.phase || 0, x: actor.x, y: actor.y };
  const moved = Math.hypot(actor.x - actor._vis.x, actor.y - actor._vis.y);
  actor._vis.x = actor.x;
  actor._vis.y = actor.y;
  if (moved > 0.2) actor._vis.phase += moved / 28;
  return actor._vis.phase;
}

export function drawSpiritRig(ctx, actor, now, opts) {
  const kind = actor.kind || "sword";
  const spec = SPIRIT[kind] || SPIRIT.sword;
  const cloak = img(PART + spec.file);
  if (!ready(cloak)) return false;
  const dt = opts && opts.dt ? opts.dt : 0.016;
  const phase = spiritPhase(actor, dt, 0);
  const bob = Math.sin(now / 480 + (actor.phase || 0)) * 3.2;
  const drawH = (opts && opts.scale ? opts.scale : 1) * spec.h;
  const s = drawH / spec.srcH;
  const drawW = cloak.naturalWidth * (drawH / cloak.naturalHeight);
  let ang = Math.sin(now / 620 + phase) * 0.1;
  if (actor.windup > 0) ang = -0.15 - (1 - actor.windup / 1.5) * 1.15;
  if (actor.swing > 0 && actor.swingDur) ang = -1.3 + (1 - actor.swing / actor.swingDur) * 2.25;
  const recoil = actor.stagger > 0 ? Math.min(1, actor.stagger * 3) : 0;
  ctx.save();
  ctx.translate(actor.x, actor.y + bob);
  if (recoil > 0) {
    const away = actor.facing || 0;
    ctx.translate(Math.cos(away) * 6 * recoil, Math.sin(away) * 6 * recoil);
  }
  if (actor.stagger > 0) ctx.filter = "brightness(2.4)";
  ctx.drawImage(cloak, -drawW / 2, -drawH, drawW, drawH);
  ctx.filter = "none";
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const hx = -drawW * 0.28 + t * drawW * 0.56 + Math.sin(now / 300 + i * 1.7 + phase) * 2;
    const hy = -drawH * 0.04 + Math.sin(now / 240 + i) * 2.4;
    const rad = drawW * 0.13;
    const smoke = ctx.createRadialGradient(hx, hy, 1, hx, hy, rad);
    smoke.addColorStop(0, "rgba(22, 10, 34, 0.45)");
    smoke.addColorStop(1, "rgba(22, 10, 34, 0)");
    ctx.fillStyle = smoke;
    ctx.beginPath();
    ctx.arc(hx, hy, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  const sx = drawW * 0.18;
  const sy = -drawH * 0.62;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ang);
  paintSpiritWeapon(ctx, kind);
  ctx.restore();
  ctx.restore();
  return true;
}

export function noteDeath(actor) {
  deaths.push({
    x: actor.x,
    y: actor.y,
    kind: actor.kind || "sword",
    t: performance.now(),
    life: 0.85,
  });
}

export function drawDeaths(ctx, now) {
  for (let i = deaths.length - 1; i >= 0; i--) {
    const d = deaths[i];
    const u = (now - d.t) / 1000 / d.life;
    if (u >= 1) {
      deaths.splice(i, 1);
      continue;
    }
    const spec = SPIRIT[d.kind] || SPIRIT.sword;
    const cloak = img(PART + spec.file);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - u) * 0.85;
    ctx.translate(d.x, d.y - u * 10);
    ctx.scale(1 + u * 0.35, 1 + u * 0.15);
    if (ready(cloak)) {
      const drawH = spec.h * (1 - u * 0.4);
      const drawW = cloak.naturalWidth * (drawH / cloak.naturalHeight);
      ctx.drawImage(cloak, -drawW / 2, -drawH, drawW, drawH);
    }
    ctx.restore();
    for (let n = 0; n < 14; n++) {
      const a = (n / 14) * Math.PI * 2 + u;
      const dist = u * (16 + (n % 4) * 9);
      ctx.globalAlpha = (1 - u) * 0.65;
      ctx.fillStyle = n % 2 ? "rgba(88, 48, 120, 0.9)" : "rgba(20, 10, 28, 0.85)";
      ctx.beginPath();
      ctx.ellipse(d.x + Math.cos(a) * dist, d.y - 30 + Math.sin(a) * dist * 0.6 - u * 22, 7 * (1 - u) + 2, 5 * (1 - u) + 1.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawDanielRig(ctx, now) {
  const body = img(PART + "daniel-body.png");
  const head = img(PART + "daniel-head.png");
  const hands = img(PART + "daniel-hands.png");
  const calm = img(ART + "daniel-calm.png");
  if (!ready(body)) return false;
  const v = visual();
  const g = window.game;
  const won = g.screen === "win";
  if (won && !v.riseStart) v.riseStart = now;
  if (!won) v.riseStart = 0;
  const rise = won ? Math.min(1, (now - v.riseStart) / 820) : 0;
  const breath = Math.sin(now / 520) * (1 - rise);
  const flinch = !won && g.hurt > 0 ? Math.min(1, g.hurt) : 0;
  const drawH = 78 + rise * 22;
  ctx.save();
  ctx.translate(g.viewCx, g.viewCy + 46 - rise * 18);
  ctx.fillStyle = "rgba(40, 22, 8, 0.32)";
  ctx.beginPath();
  ctx.ellipse(0, -2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (flinch > 0) {
    ctx.translate(0, flinch * 3);
    ctx.rotate(-0.08 * flinch);
  }
  ctx.scale(1, 1 + breath * 0.02 + rise * 0.08);
  paintBone(ctx, body, drawH, [body.naturalWidth / 2, body.naturalHeight - 1], 0, 0);
  if (ready(head)) paintBone(ctx, head, drawH, [209, 156], breath * 0.03, breath * -1.6 - flinch * 2);
  if (ready(hands)) paintBone(ctx, hands, drawH, [259, 145], breath * -0.04, breath * 1.1);
  if (rise > 0.35 && ready(calm)) {
    ctx.globalAlpha = Math.min(1, (rise - 0.35) / 0.5);
    const ch = 88 + rise * 10;
    const cw = calm.naturalWidth * (ch / calm.naturalHeight);
    ctx.drawImage(calm, -cw / 2, -ch, cw, ch);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  return true;
}

export function drawLionRig(ctx, x, y, side, now) {
  const file = side === "right" ? "lion-right.png" : "lion-left.png";
  const el = img(ART + file);
  if (!ready(el)) return false;
  const breathe = Math.sin(now / 520 + (side === "right" ? 1 : 0));
  const tall = 116;
  const w = el.naturalWidth * (tall / el.naturalHeight);
  const twitch = Math.pow(Math.max(0, Math.sin(now / 900 + (side === "right" ? 2 : 0))), 12);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(20, 12, 8, 0.28)";
  ctx.beginPath();
  ctx.ellipse(side === "right" ? 4 : -4, 6, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const tail = img(PART + "lion-tail.png");
  if (ready(tail)) {
    ctx.save();
    ctx.translate(side === "right" ? w * 0.28 : -w * 0.28, -tall * 0.22);
    ctx.rotate((side === "right" ? 0.4 : -0.4) + Math.sin(now / 340) * 0.18 + twitch * 0.4);
    ctx.drawImage(tail, side === "right" ? 0 : -36, -6, 36, 12);
    ctx.restore();
  }
  const chest = 1 + breathe * 0.045;
  const srcH = el.naturalHeight;
  const headH = Math.round(srcH * 0.42);
  const midH = Math.round(srcH * 0.33);
  const lowH = srcH - headH - midH;
  const base = 4;
  const lowDraw = (lowH / srcH) * tall;
  const midDraw = (midH / srcH) * tall * chest;
  const headDraw = (headH / srcH) * tall;
  let cursor = base;
  ctx.drawImage(el, 0, headH + midH, el.naturalWidth, lowH, -w / 2, cursor - lowDraw, w, lowDraw);
  cursor -= lowDraw;
  ctx.drawImage(el, 0, headH, el.naturalWidth, midH, -w / 2, cursor - midDraw, w, midDraw);
  cursor -= midDraw;
  ctx.save();
  ctx.translate(0, cursor);
  ctx.rotate(twitch * (side === "right" ? -0.06 : 0.06));
  ctx.drawImage(el, 0, 0, el.naturalWidth, headH, -w / 2, -headDraw, w, headDraw);
  ctx.restore();
  ctx.restore();
  return true;
}

export function dustDt(now) {
  const v = visual();
  return Math.min(0.05, Math.max(0, (now - (v.dustLast || now)) / 1000));
}
