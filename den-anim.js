const PART = "assets/concept/parts/";
const ART = "assets/concept/";
const images = {};
const deaths = [];
const dust = [];
const SWING_VIS = 0.7;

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
    amp: 0.56,
  },
  side: {
    h: 338,
    body: "side-body.png",
    cape: { file: "side-cape.png", pivot: [99, 151] },
    arm: { file: "side-arm.png", pivot: [77, 199] },
    legL: { file: "side-leg.png", pivot: [68, 263], sole: 337 },
    amp: 0.63,
  },
  back: {
    h: 338,
    body: "back-body.png",
    cape: { file: "back-cape.png", pivot: [101, 221] },
    shield: { file: "back-shield.png", pivot: [38, 146] },
    arm: { file: "back-sword.png", pivot: [178, 170] },
    legL: { file: "back-legL.png", pivot: [78, 309], sole: 337 },
    legR: { file: "back-legR.png", pivot: [138, 309], sole: 337 },
    amp: 0.56,
  },
};

function visual() {
  const g = window.game;
  if (!g.visual) {
    g.visual = { dist: 0, phase: 0, walk: 0, cape: 0, last: performance.now(), riseStart: 0, dt: 0.016, turn: 1 };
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
  const rot = Math.cos(phase * Math.PI * 2) * amp;
  const pass = Math.max(0, Math.sin(phase * Math.PI * 2));
  return { rot: rot + pass * 0.22, lift: -pass * 5 };
}

function strikeArm(swingAnim) {
  const u = 1 - swingAnim / SWING_VIS;
  let deg;
  if (u < 0.34) deg = 70 * (u / 0.34);
  else if (u < 0.58) deg = 70 - ((u - 0.34) / 0.24) * 110;
  else deg = -40 + ((u - 0.58) / 0.42) * 18;
  return -deg * Math.PI / 180;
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

function paintParts(ctx, pack, pose, now) {
  const spec = KNIGHT[pack.dir];
  const body = img(PART + spec.body);
  const drawH = pose.drawH;
  if (pack.flip) ctx.scale(-1, 1);
  ctx.scale(1 + pose.breath, 1 - pose.breath * 0.6);
  if (spec.cape) paintBone(ctx, img(PART + spec.cape.file), drawH, spec.cape.pivot, pose.cape, 0);
  paintBone(ctx, body, drawH, [body.naturalWidth / 2, body.naturalHeight - 1], pose.flinch * -0.12, 0);
  const order = pose.right.lift < pose.left.lift ? ["R", "L"] : ["L", "R"];
  for (const which of order) {
    const leg = which === "L" ? spec.legL : spec.legR;
    if (!leg) continue;
    const step = which === "L" ? pose.left : pose.right;
    paintBone(ctx, img(PART + leg.file), drawH, leg.pivot, step.rot, step.lift);
  }
  if (spec.arm) paintBone(ctx, img(PART + spec.arm.file), drawH, spec.arm.pivot, pose.arm, 0);
  if (spec.shield) {
    paintBone(ctx, img(PART + spec.shield.file), drawH, spec.shield.pivot, pose.shieldRot, pose.shieldLift);
    if (pose.shieldUp) {
      const s = drawH / spec.h;
      const x = -body.naturalWidth * s / 2 + spec.shield.pivot[0] * s;
      const y = -drawH + (spec.shield.pivot[1] + 48) * s + pose.shieldLift;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.7);
      ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(now / 70));
      ctx.strokeStyle = "#fffaf0";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.shadowColor = "#fff6d0";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(-10, -16);
      ctx.lineTo(8, 14);
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function drawKnightRig(ctx, now) {
  const g = window.game;
  const pack = dirOf(g.facing);
  const spec = KNIGHT[pack.dir];
  const body = img(PART + spec.body);
  if (!ready(body)) return false;
  const { v, dt } = tickVisual(now);
  const drawH = g.swingAnim > 0 ? 118 : 108;
  const reach = bootLength(spec, drawH);
  const stepLen = 2 * Math.sin(spec.amp) * reach;
  const stride = Math.max(28, stepLen * 2);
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
  if (stepping && v.walk > 0.6 && Math.floor(prev * 2) !== Math.floor(phase * 2)) {
    dust.push({ x: g.kx + (phase < 0.5 ? -8 : 8), y: g.ky + 2, life: 0.35, r: 4 });
  }
  const bob = stepping ? -Math.abs(Math.sin(phase * Math.PI * 2)) * 3 : Math.sin(now / 520) * 1.4;
  const breath = stepping ? 0 : Math.sin(now / 480) * 0.028;
  let arm = -Math.cos(phase * Math.PI * 2) * 0.59 * v.walk;
  if (!stepping) arm = Math.sin(now / 700) * 0.05;
  if (g.swingAnim > 0) arm = strikeArm(g.swingAnim);
  let shieldRot = Math.sin(phase * Math.PI * 2) * 0.16 * v.walk;
  let shieldLift = 0;
  if (g.shieldUp) {
    shieldRot = -0.8;
    shieldLift = -30;
  }
  const capeTarget = stepping ? -Math.cos(phase * Math.PI * 2) * 0.45 : Math.sin(now / 640) * 0.08;
  v.cape += (capeTarget - v.cape) * Math.min(1, dt * 7);
  const flinch = Math.min(1, Math.max((g.shake || 0) / 0.16, g.hurt > 0.45 ? (g.hurt - 0.45) / 0.55 : 0));
  const key = pack.dir + (pack.flip ? "R" : "L");
  if (v.shown !== key) {
    v.from = v.shownPack || pack;
    v.shown = key;
    v.shownPack = pack;
    v.turn = 0;
  } else {
    v.shownPack = pack;
  }
  v.turn = Math.min(1, (v.turn == null ? 1 : v.turn) + dt / 0.16);
  const pose = {
    drawH,
    bob,
    breath,
    arm,
    cape: v.cape,
    flinch,
    left: legPose(phase, spec.amp * v.walk + (stepping ? 0 : 0)),
    right: legPose(phase + 0.5, spec.amp * v.walk),
    shieldRot,
    shieldLift,
    shieldUp: !!g.shieldUp,
    flinch,
  };
  if (!stepping) {
    pose.left = { rot: 0, lift: 0 };
    pose.right = { rot: 0, lift: 0 };
  }
  ctx.save();
  ctx.translate(g.kx, g.ky + bob);
  if (flinch > 0) {
    ctx.translate(-Math.cos(g.facing) * 10 * flinch, -Math.sin(g.facing) * 10 * flinch);
    ctx.rotate(flinch * 0.16);
  }
  ctx.save();
  ctx.filter = "blur(3.5px)";
  ctx.fillStyle = "rgba(28, 16, 8, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, -2, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (v.from && v.turn < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - v.turn;
    paintParts(ctx, v.from, pose, now);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = v.turn;
    paintParts(ctx, pack, pose, now);
    ctx.restore();
  } else {
    paintParts(ctx, pack, pose, now);
  }
  ctx.restore();
  return true;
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
  sword: { h: 118, file: "spirit-sword.png" },
  spear: { h: 128, file: "spirit-spear.png" },
  club: { h: 114, file: "spirit-club.png" },
  archer: { h: 122, file: "spirit-archer.png" },
};

function drawHem(ctx, el, drawW, drawH, now, phase) {
  const bands = 10;
  const srcW = el.naturalWidth;
  const srcH = el.naturalHeight;
  const sh = srcH / bands;
  const dh = drawH / bands;
  for (let i = 0; i < bands; i++) {
    const sy = Math.floor(i * sh);
    const sheight = Math.max(1, Math.ceil((i + 1) * sh) - sy);
    const hem = i / bands;
    const wave = hem > 0.62 ? Math.sin(now / 260 + phase + i * 0.7) * (hem - 0.62) * 16 : 0;
    ctx.drawImage(el, 0, sy, srcW, Math.min(sheight, srcH - sy), -drawW / 2 + wave, -drawH + i * dh, drawW, dh + 1.25);
  }
}

export function drawSpiritRig(ctx, actor, now, opts) {
  const kind = actor.kind || "sword";
  const spec = SPIRIT[kind] || SPIRIT.sword;
  const cloak = img(PART + spec.file);
  if (!ready(cloak)) return false;
  const phase = actor.phase || 0;
  const bob = Math.sin(now / 420 + phase) * 4.5;
  const drawH = (opts && opts.scale ? opts.scale : 1) * spec.h;
  const drawW = cloak.naturalWidth * (drawH / cloak.naturalHeight);
  const wind = actor.windup > 0 ? 1 - actor.windup / 1.5 : 0;
  const swingU = actor.swing > 0 && actor.swingDur ? 1 - actor.swing / actor.swingDur : 0;
  const lunge = actor.swing > 0 ? Math.sin(Math.min(1, swingU / 0.55) * Math.PI) * 18 : 0;
  const recoil = actor.stagger > 0 ? Math.min(1, actor.stagger * 2.2) : 0;
  const face = actor.facing || 0;
  ctx.save();
  ctx.translate(actor.x, actor.y + bob);
  if (lunge > 0) ctx.translate(Math.cos(face) * lunge, Math.sin(face) * lunge * 0.65);
  if (recoil > 0) ctx.translate(-Math.cos(face) * 12 * recoil, -Math.sin(face) * 8 * recoil);
  if (Math.cos(face) > 0.2) ctx.scale(-1, 1);
  ctx.rotate(-wind * 0.32 + (actor.swing > 0 ? Math.sin(swingU * Math.PI) * 0.35 : 0));
  if (wind > 0.15) {
    const glow = ctx.createRadialGradient(0, -drawH * 0.55, 4, 0, -drawH * 0.4, drawW * 0.7);
    glow.addColorStop(0, "rgba(186, 120, 255, " + (0.18 + wind * 0.45) + ")");
    glow.addColorStop(1, "rgba(186, 120, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -drawH * 0.62, drawH * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  if (recoil > 0.2) ctx.filter = "brightness(" + (1.4 + recoil * 3.2) + ")";
  drawHem(ctx, cloak, drawW, drawH, now, phase);
  ctx.filter = "none";
  ctx.restore();
  return true;
}

export function noteDeath(actor) {
  const spec = SPIRIT[actor.kind] || SPIRIT.sword;
  deaths.push({
    x: actor.x,
    y: actor.y,
    kind: actor.kind || "sword",
    t: performance.now(),
    life: 0.72,
    h: spec.h,
    file: spec.file,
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
    const cloak = img(PART + d.file);
    const fade = Math.max(0, 1 - u * 1.7);
    ctx.save();
    ctx.globalAlpha = fade * 0.95;
    ctx.translate(d.x, d.y - u * 22);
    ctx.scale(1 + u * 0.22, 1 - u * 0.12);
    if (ready(cloak) && fade > 0.05) {
      const drawH = d.h * (1 - u * 0.35);
      const drawW = cloak.naturalWidth * (drawH / cloak.naturalHeight);
      ctx.drawImage(cloak, -drawW / 2, -drawH, drawW, drawH);
    }
    ctx.restore();
    for (let n = 0; n < 22; n++) {
      const a = (n / 22) * Math.PI * 2 + u * 2.1;
      const dist = 10 + u * (36 + (n % 5) * 18);
      const rise = u * (10 + (n % 4) * 14);
      const rad = (20 + (n % 4) * 9) * (0.55 + u * 0.7);
      ctx.globalAlpha = Math.max(0, (1 - u) * 0.92);
      ctx.fillStyle = n % 3 === 0 ? "rgba(232, 196, 255, 0.95)" : n % 3 === 1 ? "rgba(150, 78, 214, 0.9)" : "rgba(72, 28, 120, 0.88)";
      ctx.beginPath();
      ctx.ellipse(d.x + Math.cos(a) * dist, d.y - 40 + Math.sin(a) * dist * 0.7 - rise, rad, rad * 0.78, a * 0.2, 0, Math.PI * 2);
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
  const breath = Math.sin(now / 480) * (1 - rise);
  const pray = Math.sin(now / 360);
  const flinch = !won && g.hurt > 0 ? Math.min(1, g.hurt) : 0;
  const drawH = 78 + rise * 22;
  ctx.save();
  const foot = (g.floorY || g.viewCy + 78) - 16;
  ctx.translate(g.viewCx, foot - rise * 18 + breath * 2.2);
  ctx.fillStyle = "rgba(40, 22, 8, 0.32)";
  ctx.beginPath();
  ctx.ellipse(0, -2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (flinch > 0) {
    ctx.translate(flinch * 5, flinch * 4);
    ctx.rotate(-0.14 * flinch);
  }
  ctx.scale(1 + breath * 0.03, 1 + breath * 0.028 + rise * 0.08);
  paintBone(ctx, body, drawH, [body.naturalWidth / 2, body.naturalHeight - 1], 0, 0);
  if (ready(head)) paintBone(ctx, head, drawH, [209, 156], breath * 0.1, breath * -4.2 - flinch * 3);
  if (ready(hands)) paintBone(ctx, hands, drawH, [259, 145], pray * 0.2, pray * 4.2);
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
  const breathe = Math.sin(now / 480 + (side === "right" ? 1.2 : 0));
  const tall = 116;
  const w = el.naturalWidth * (tall / el.naturalHeight);
  const cycle = (now / 1000 + (side === "right" ? 0.85 : 0)) % 2.15;
  const flick = cycle < 0.18 ? Math.sin((cycle / 0.18) * Math.PI) : 0;
  ctx.save();
  ctx.translate(x, y + breathe * 1.6);
  ctx.fillStyle = "rgba(20, 12, 8, 0.28)";
  ctx.beginPath();
  ctx.ellipse(side === "right" ? 4 : -4, 6, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const tail = img(PART + "lion-tail.png");
  if (ready(tail)) {
    const wag = Math.sin(now / 240 + (side === "right" ? 1 : 0)) * 0.62;
    ctx.save();
    ctx.translate(side === "right" ? w * 0.32 : -w * 0.32, -tall * 0.28);
    ctx.rotate((side === "right" ? 0.35 : -0.35) + wag);
    ctx.drawImage(tail, side === "right" ? 0 : -48, -8, 48, 16);
    ctx.restore();
  }
  const chest = 1 + breathe * 0.08;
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
  ctx.rotate(flick * (side === "right" ? -0.22 : 0.22));
  ctx.drawImage(el, 0, 0, el.naturalWidth, headH, -w / 2, -headDraw, w, headDraw);
  ctx.restore();
  ctx.restore();
  return true;
}
