// Concept-faithful 2D rigged knight and storybook people. Grounded at (x, y).

const INK = "#221a16";

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function polar(x, y, ang, len) {
  return { x: x + Math.sin(ang) * len, y: y + Math.cos(ang) * len };
}

function limb(ctx, a, b, r0, r1, fill, hi, ink = INK) {
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(ang);
  const path = (pad) => {
    ctx.beginPath();
    ctx.moveTo(0, -(r0 + pad));
    ctx.lineTo(len, -(r1 + pad));
    ctx.arc(len, 0, r1 + pad, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, r0 + pad);
    ctx.arc(0, 0, r0 + pad, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
  };
  path(1.5);
  ctx.fillStyle = ink;
  ctx.fill();
  path(0);
  ctx.fillStyle = fill;
  ctx.fill();
  if (hi) {
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.roundRect(len * 0.14, -r0 * 0.56, Math.max(2, len * 0.62), Math.max(1.8, r0 * 0.36), r0 * 0.2);
    ctx.fill();
  }
  ctx.restore();
}

function drawShield(ctx, u) {
  ctx.beginPath();
  ctx.moveTo(0, -28 * u);
  ctx.lineTo(22 * u, -17 * u);
  ctx.lineTo(20 * u, 6 * u);
  ctx.quadraticCurveTo(14 * u, 24 * u, 0, 32 * u);
  ctx.quadraticCurveTo(-14 * u, 24 * u, -20 * u, 6 * u);
  ctx.lineTo(-22 * u, -17 * u);
  ctx.closePath();
  ctx.fillStyle = "#d9ab4c";
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2 * u;
  ctx.stroke();

  ctx.save();
  ctx.scale(0.82, 0.84);
  const bg = ctx.createLinearGradient(-18 * u, -24 * u, 18 * u, 28 * u);
  bg.addColorStop(0, "#2f6cd0");
  bg.addColorStop(0.55, "#1b4a98");
  bg.addColorStop(1, "#102d66");
  ctx.beginPath();
  ctx.moveTo(0, -28 * u);
  ctx.lineTo(22 * u, -17 * u);
  ctx.lineTo(20 * u, 6 * u);
  ctx.quadraticCurveTo(14 * u, 24 * u, 0, 32 * u);
  ctx.quadraticCurveTo(-14 * u, 24 * u, -20 * u, 6 * u);
  ctx.lineTo(-22 * u, -17 * u);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = "#f4d888";
  ctx.lineWidth = 1.6 * u;
  ctx.stroke();
  ctx.restore();

  const star = (rx, ry, fill, stroke) => {
    ctx.beginPath();
    ctx.moveTo(0, -ry);
    ctx.quadraticCurveTo(rx * 0.18, -ry * 0.18, rx, 0);
    ctx.quadraticCurveTo(rx * 0.18, ry * 0.18, 0, ry);
    ctx.quadraticCurveTo(-rx * 0.18, ry * 0.18, -rx, 0);
    ctx.quadraticCurveTo(-rx * 0.18, -ry * 0.18, 0, -ry);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.2 * u; ctx.stroke(); }
  };
  star(13 * u, 19 * u, "#18428c", "#ecc66a");
  star(8.5 * u, 13 * u, "#f6da8a", null);
  star(4.5 * u, 7 * u, "#fff9e2", null);
}

function gait(phase, side, walk, kneel) {
  const p = phase + side;
  const s = Math.sin(p * Math.PI * 2);
  const lift = Math.max(0, Math.sin(p * Math.PI * 2));
  const plantThigh = side < 0.5 ? -0.45 : 0.72;
  const plantKnee = side < 0.5 ? 1.55 : -1.05;
  const thigh = lerp(s * 0.58 * walk, plantThigh, kneel);
  const knee = lerp(0.14 + lift * 1.05 * walk + Math.max(0, -s) * 0.25 * walk, plantKnee, kneel);
  const foot = lerp(-s * 0.34 * walk, side < 0.5 ? 0.35 : -0.1, kneel);
  return { thigh, knee, foot };
}

export function drawRiggedKnight(ctx, x, y, h, pose = {}) {
  const kneel = Math.max(0, Math.min(1, pose.kneel || 0));
  const walk = Math.max(0, Math.min(1, pose.walk || 0)) * (1 - kneel);
  const phase = pose.phase || 0;
  const time = pose.time || 0;
  const ready = Math.max(0, Math.min(1, pose.ready || 0));
  const hurt = Math.max(0, Math.min(1, pose.hurt || 0));
  const guard = Math.max(0, Math.min(1, pose.guard || 0));
  const facing = pose.facing == null ? 1 : pose.facing;
  const u = h / 215;

  const breath = Math.sin(time * 2.1) * (1 - walk * 0.6);
  const bob = walk > 0.04 ? -Math.abs(Math.sin(phase * Math.PI * 2)) * 7.5 * u * walk : breath * 2.2 * u;
  const hipDrop = kneel * 28 * u;

  ctx.save();
  ctx.translate(x, y);
  if (facing < 0) ctx.scale(-1, 1);

  ctx.fillStyle = "rgba(18, 12, 8, 0.34)";
  ctx.beginPath();
  ctx.ellipse(2 * u, 2 * u, (32 + kneel * 14 - Math.abs(bob) * 0.2) * u, 8.5 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);
  if (hurt > 0) {
    ctx.translate(-9 * u * hurt, 3 * u * hurt);
    ctx.rotate(-0.16 * hurt);
  }

  const hipY = -56 * u + hipDrop;
  const shoulderY = hipY - 52 * u - breath * 1.8 * u;
  const left = gait(phase, 0, walk, kneel);
  const right = gait(phase, 0.5, walk, kneel);

  const wind = Math.sin(time * 3.1) * 5 * u + walk * 16 * u + ready * 12 * u;
  const capeG = ctx.createLinearGradient(-42 * u, shoulderY, 26 * u, hipY + 24 * u);
  capeG.addColorStop(0, "#153d88");
  capeG.addColorStop(0.55, "#2358b4");
  capeG.addColorStop(1, "#12326e");
  ctx.fillStyle = capeG;
  ctx.beginPath();
  ctx.moveTo(-22 * u, shoulderY + 4 * u);
  ctx.quadraticCurveTo(-56 * u - wind, (shoulderY + hipY) * 0.52, -46 * u - wind * 0.9, hipY + 24 * u - kneel * 12 * u);
  ctx.quadraticCurveTo(-6 * u - wind * 0.3, hipY + 32 * u - kneel * 10 * u, 30 * u, hipY + 18 * u - kneel * 8 * u);
  ctx.quadraticCurveTo(40 * u, shoulderY + 22 * u, 22 * u, shoulderY + 4 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e2b54e";
  ctx.lineWidth = 3.2 * u;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4 * u;
  ctx.stroke();

  function drawLeg(ox, a, back) {
    const hip = { x: ox, y: hipY };
    const knee = polar(hip.x, hip.y, a.thigh, 29 * u);
    const ankle = polar(knee.x, knee.y, a.thigh + a.knee, 26 * u);
    const toe = polar(ankle.x, ankle.y, a.thigh + a.knee + a.foot - 1.25, 13 * u);
    limb(ctx, hip, knee, (back ? 6.8 : 7.5) * u, (back ? 5.6 : 6.2) * u, back ? "#482e1d" : "#5e3d26", null);
    limb(ctx, knee, ankle, (back ? 6.4 : 7) * u, (back ? 5.2 : 5.8) * u, back ? "#aeb9c6" : "#dce5ef", "rgba(255,255,255,0.34)");
    limb(ctx, ankle, toe, 5.4 * u, 4.4 * u, back ? "#8c98a6" : "#c6d2de", "rgba(255,255,255,0.38)");
    ctx.fillStyle = back ? "#b8c3d0" : "#e6eef6";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5 * u;
    ctx.beginPath();
    ctx.arc(knee.x, knee.y, 6.2 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e4b84e";
    ctx.beginPath();
    ctx.arc(knee.x + (back ? -3.2 : 3.2) * u, knee.y, 2.2 * u, 0, Math.PI * 2);
    ctx.fill();
  }

  drawLeg(-11 * u, left, true);
  drawLeg(11 * u, right, false);

  const sway = Math.sin(time * 1.6) * 0.03 * (1 - kneel) + walk * Math.sin(phase * Math.PI * 2) * 0.045 + ready * 0.06;
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(sway + hurt * 0.08);
  ctx.translate(0, -hipY);

  for (const s of [-1, 1]) {
    ctx.fillStyle = "#a8b4c2";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5 * u;
    ctx.beginPath();
    ctx.moveTo(s * 9 * u, hipY - 2 * u);
    ctx.lineTo(s * 24 * u, hipY - 1 * u);
    ctx.lineTo(s * 28 * u, hipY + 18 * u);
    ctx.lineTo(s * 11 * u, hipY + 14 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = "#1d4ea2";
  ctx.strokeStyle = "#e4b84e";
  ctx.lineWidth = 2.6 * u;
  ctx.beginPath();
  ctx.moveTo(-11 * u, hipY - 2 * u);
  ctx.lineTo(11 * u, hipY - 2 * u);
  ctx.lineTo(10 * u, hipY + 18 * u);
  ctx.lineTo(0, hipY + 29 * u);
  ctx.lineTo(-10 * u, hipY + 18 * u);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const chestG = ctx.createLinearGradient(-24 * u, shoulderY, 24 * u, hipY);
  chestG.addColorStop(0, "#eef4fa");
  chestG.addColorStop(0.5, "#c5d1de");
  chestG.addColorStop(1, "#8c99a8");
  ctx.fillStyle = chestG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9 * u;
  ctx.beginPath();
  ctx.moveTo(-24 * u, shoulderY + 3 * u);
  ctx.quadraticCurveTo(0, shoulderY - 3 * u, 24 * u, shoulderY + 3 * u);
  ctx.lineTo(19 * u, hipY - 2 * u);
  ctx.quadraticCurveTo(0, hipY + 4 * u, -19 * u, hipY - 2 * u);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 2 * u;
  ctx.beginPath();
  ctx.moveTo(0, shoulderY + 10 * u);
  ctx.lineTo(0, hipY - 8 * u);
  ctx.stroke();

  const beltAura = ctx.createRadialGradient(0, hipY - 3 * u, 4 * u, 0, hipY - 3 * u, 36 * u);
  beltAura.addColorStop(0, "rgba(255, 232, 130, 0.72)");
  beltAura.addColorStop(0.5, "rgba(255, 196, 64, 0.28)");
  beltAura.addColorStop(1, "rgba(255, 180, 40, 0)");
  ctx.fillStyle = beltAura;
  ctx.beginPath();
  ctx.ellipse(0, hipY - 3 * u, 38 * u, 16 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  const beltG = ctx.createLinearGradient(-22 * u, 0, 22 * u, 0);
  beltG.addColorStop(0, "#d49c30");
  beltG.addColorStop(0.5, "#fff2ad");
  beltG.addColorStop(1, "#d49c30");
  ctx.fillStyle = beltG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6 * u;
  ctx.beginPath();
  ctx.roundRect(-21 * u, hipY - 7.5 * u, 42 * u, 9 * u, 3 * u);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffe588";
  ctx.beginPath();
  ctx.moveTo(0, hipY - 12 * u);
  ctx.lineTo(8 * u, hipY - 3 * u);
  ctx.lineTo(0, hipY + 6 * u);
  ctx.lineTo(-8 * u, hipY - 3 * u);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const scarfG = ctx.createLinearGradient(-20 * u, shoulderY - 4 * u, 20 * u, shoulderY + 12 * u);
  scarfG.addColorStop(0, "#19438f");
  scarfG.addColorStop(0.5, "#2c66cc");
  scarfG.addColorStop(1, "#143778");
  ctx.fillStyle = scarfG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8 * u;
  ctx.beginPath();
  ctx.ellipse(0, shoulderY + 4 * u, 22 * u, 10 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const armSwing = walk * -Math.sin(phase * Math.PI * 2) * 0.55 + (1 - walk) * Math.sin(time * 1.3) * 0.05;
  const swordShoulder = { x: -24 * u, y: shoulderY + 4 * u };
  const keys = [
    { t: 0, ex: -10, ey: 20, hx: -16, hy: 38, tx: -58, ty: 68 },
    { t: 0.3, ex: -26, ey: -8, hx: -42, hy: -26, tx: -84, ty: -62 },
    { t: 0.62, ex: -24, ey: 6, hx: -44, hy: 14, tx: -104, ty: -14 },
    { t: 1, ex: -14, ey: 10, hx: -28, hy: 18, tx: -76, ty: -24 }
  ];
  let idx = 0;
  while (idx < keys.length - 2 && ready > keys[idx + 1].t) idx += 1;
  const ka = keys[idx];
  const kb = keys[idx + 1];
  const lt = (ready - ka.t) / (kb.t - ka.t || 1);
  const sw = ready < 0.05 ? armSwing : 0;
  const swordElbow = {
    x: swordShoulder.x + lerp(ka.ex, kb.ex, lt) * u + sw * 6 * u,
    y: swordShoulder.y + lerp(ka.ey, kb.ey, lt) * u
  };
  const swordHand = {
    x: swordShoulder.x + lerp(ka.hx, kb.hx, lt) * u + sw * 10 * u,
    y: swordShoulder.y + lerp(ka.hy, kb.hy, lt) * u
  };
  const bladeTip = {
    x: swordShoulder.x + lerp(ka.tx, kb.tx, lt) * u,
    y: swordShoulder.y + lerp(ka.ty, kb.ty, lt) * u
  };

  if (ready > 0.16 && ready < 0.9) {
    const smear = Math.sin(((ready - 0.16) / 0.74) * Math.PI);
    const ang = Math.atan2(bladeTip.y - swordShoulder.y, bladeTip.x - swordShoulder.x);
    const rad = Math.hypot(bladeTip.x - swordShoulder.x, bladeTip.y - swordShoulder.y);
    ctx.save();
    ctx.strokeStyle = "rgba(255, 228, 150, " + (0.7 * smear) + ")";
    ctx.lineWidth = (8 + 10 * smear) * u;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(swordShoulder.x, swordShoulder.y, rad, ang - 0.95 * smear, ang);
    ctx.stroke();
    ctx.restore();
  }

  limb(ctx, swordShoulder, swordElbow, 6 * u, 5 * u, "#5e3d26", null);
  limb(ctx, swordElbow, swordHand, 5.6 * u, 4.8 * u, "#d6e0ea", "rgba(255,255,255,0.4)");

  ctx.save();
  ctx.translate(swordHand.x, swordHand.y);
  ctx.rotate(Math.atan2(bladeTip.y - swordHand.y, bladeTip.x - swordHand.x));
  const glowA = 0.4 + ready * 0.45;
  const sg = ctx.createRadialGradient(34 * u, 0, 2, 34 * u, 0, 32 * u);
  sg.addColorStop(0, "rgba(255, 240, 175, " + glowA + ")");
  sg.addColorStop(1, "rgba(255, 210, 96, 0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.ellipse(34 * u, 0, 38 * u, 14 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#5e3d26";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4 * u;
  ctx.beginPath();
  ctx.roundRect(-14 * u, -3 * u, 15 * u, 6 * u, 2 * u);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#e4b84e";
  ctx.beginPath();
  ctx.arc(-15 * u, 0, 4.2 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffe89e";
  ctx.beginPath();
  ctx.moveTo(4 * u, -4.6 * u);
  ctx.lineTo(54 * u, -3.2 * u);
  ctx.lineTo(66 * u, 0);
  ctx.lineTo(54 * u, 3.2 * u);
  ctx.lineTo(4 * u, 4.6 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d99f30";
  ctx.lineWidth = 1.4 * u;
  ctx.stroke();
  ctx.fillStyle = "#fffdf0";
  ctx.beginPath();
  ctx.moveTo(8 * u, -1.6 * u);
  ctx.lineTo(56 * u, 0);
  ctx.lineTo(8 * u, 1.6 * u);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#e4b84e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4 * u;
  ctx.beginPath();
  ctx.moveTo(0, -13 * u);
  ctx.lineTo(6 * u, -10 * u);
  ctx.lineTo(8 * u, 0);
  ctx.lineTo(6 * u, 10 * u);
  ctx.lineTo(0, 13 * u);
  ctx.lineTo(-2 * u, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#4d311f";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4 * u;
  ctx.beginPath();
  ctx.arc(swordHand.x, swordHand.y, 4.8 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const shieldArm = { x: 24 * u, y: shoulderY + 4 * u };
  const armAng = lerp(0.35 + armSwing * 0.35, 1.85, guard);
  const foreAng = lerp(0.18, 2.75, guard);
  const shieldElbow = polar(shieldArm.x, shieldArm.y, armAng, 22 * u);
  const shieldHand = polar(shieldElbow.x, shieldElbow.y, foreAng, 18 * u);
  limb(ctx, shieldArm, shieldElbow, 6 * u, 5 * u, "#5e3d26", null);
  limb(ctx, shieldElbow, shieldHand, 5.6 * u, 4.8 * u, "#d6e0ea", "rgba(255,255,255,0.4)");

  ctx.save();
  ctx.translate(shieldHand.x + lerp(6, -12, guard) * u, shieldHand.y + lerp(6, 0, guard) * u);
  ctx.rotate(lerp(-0.18, -0.45, guard));
  drawShield(ctx, u * (0.94 + guard * 0.14));
  ctx.restore();

  for (const s of [-1, 1]) {
    const pg = ctx.createRadialGradient(s * 23 * u, shoulderY - 2 * u, 2 * u, s * 24 * u, shoulderY + 4 * u, 14 * u);
    pg.addColorStop(0, "#f5f9fc");
    pg.addColorStop(0.65, "#bcc8d6");
    pg.addColorStop(1, "#7d8b9b");
    ctx.fillStyle = pg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8 * u;
    ctx.beginPath();
    ctx.ellipse(s * 24 * u, shoulderY + 4 * u, 13 * u, 9.5 * u, s * 0.2, Math.PI, 0);
    ctx.quadraticCurveTo(s * 24 * u, shoulderY + 12 * u, s * 11 * u, shoulderY + 6 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e4b84e";
    ctx.beginPath();
    ctx.arc(s * 14 * u, shoulderY + 6 * u, 3.6 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const headY = shoulderY - 34 * u + kneel * 4 * u;
  const headTilt = kneel * 0.16 + hurt * -0.14;
  ctx.save();
  ctx.translate(0, headY);
  ctx.rotate(headTilt);

  for (const s of [-1, 1]) {
    ctx.fillStyle = "#e8b48e";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6 * u;
    ctx.beginPath();
    ctx.ellipse(s * 28 * u, 3 * u, 5.5 * u, 7.5 * u, s * -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const skinG = ctx.createRadialGradient(-6 * u, -6 * u, 4 * u, 0, 2 * u, 34 * u);
  skinG.addColorStop(0, "#fae0c6");
  skinG.addColorStop(0.7, "#f0c29a");
  skinG.addColorStop(1, "#d99e76");
  ctx.fillStyle = skinG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2 * u;
  ctx.beginPath();
  ctx.ellipse(0, 2 * u, 28 * u, 26 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const s of [-1, 1]) {
    const cg = ctx.createRadialGradient(s * 16 * u, 11 * u, 1 * u, s * 16 * u, 11 * u, 8 * u);
    cg.addColorStop(0, "rgba(232,126,110,0.34)");
    cg.addColorStop(1, "rgba(232,126,110,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(s * 16 * u, 11 * u, 8 * u, 0, Math.PI * 2);
    ctx.fill();
  }

  const blink = hurt > 0.25 ? 0.18 : (Math.sin(time * 0.9) > 0.985 ? 0.15 : 1);
  const eyeY = 2 * u + kneel * 3 * u;
  for (const s of [-1, 1]) {
    const ex = s * 11 * u;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 6.2 * u, 7.2 * u * blink, 0, 0, Math.PI * 2);
    ctx.fill();

    if (blink > 0.3) {
      const ig = ctx.createLinearGradient(ex, eyeY - 6 * u, ex, eyeY + 6 * u);
      ig.addColorStop(0, "#10326a");
      ig.addColorStop(0.55, "#2668c4");
      ig.addColorStop(1, "#62b0ff");
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.ellipse(ex - s * 0.8 * u, eyeY + 0.6 * u, 4.6 * u, 5.8 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0b1a36";
      ctx.beginPath();
      ctx.ellipse(ex - s * 0.8 * u, eyeY + 0.8 * u, 2.4 * u, 3.3 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex - 2 * u, eyeY - 2.2 * u, 1.8 * u, 0, Math.PI * 2);
      ctx.arc(ex + 1.8 * u, eyeY + 2.4 * u, 0.9 * u, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2 * u;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(ex, eyeY, 6.4 * u, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    const browDip = (ready > 0.1 || guard > 0.1) ? 2.4 * u : 1.2 * u;
    ctx.strokeStyle = "#4b382a";
    ctx.lineWidth = 2.6 * u;
    ctx.beginPath();
    ctx.moveTo(ex + s * 6.5 * u, eyeY - 10 * u);
    ctx.quadraticCurveTo(ex, eyeY - 11 * u, ex - s * 6 * u, eyeY - 9.5 * u + browDip);
    ctx.stroke();
  }

  ctx.fillStyle = "#d99f76";
  ctx.beginPath();
  ctx.ellipse(0, eyeY + 8 * u, 1.6 * u, 1.1 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#9c6244";
  ctx.lineWidth = 1.8 * u;
  ctx.beginPath();
  if (hurt > 0.25) {
    ctx.arc(0, eyeY + 15 * u, 3.6 * u, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.moveTo(-4.8 * u, eyeY + 14.5 * u);
    ctx.quadraticCurveTo(0, eyeY + 16 * u, 4.8 * u, eyeY + 14.5 * u);
  }
  ctx.stroke();

  const hairG = ctx.createLinearGradient(-24 * u, -38 * u, 20 * u, 12 * u);
  hairG.addColorStop(0, "#eef3f9");
  hairG.addColorStop(0.5, "#c5d1df");
  hairG.addColorStop(1, "#8d9bad");
  ctx.fillStyle = hairG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2 * u;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-30 * u, 2 * u);
  ctx.quadraticCurveTo(-36 * u, -14 * u, -26 * u, -24 * u);
  ctx.lineTo(-33 * u, -29 * u);
  ctx.quadraticCurveTo(-18 * u, -36 * u, -10 * u, -32 * u);
  ctx.lineTo(-2 * u, -42 * u);
  ctx.quadraticCurveTo(10 * u, -36 * u, 14 * u, -31 * u);
  ctx.lineTo(25 * u, -34 * u);
  ctx.quadraticCurveTo(32 * u, -20 * u, 31 * u, -10 * u);
  ctx.lineTo(35 * u, -6 * u);
  ctx.quadraticCurveTo(33 * u, 4 * u, 27 * u, 8 * u);
  ctx.quadraticCurveTo(26 * u, -8 * u, 18 * u, -14 * u);
  ctx.lineTo(10 * u, -2 * u);
  ctx.lineTo(6 * u, -13 * u);
  ctx.lineTo(-3 * u, 0);
  ctx.lineTo(-7 * u, -14 * u);
  ctx.lineTo(-17 * u, -3 * u);
  ctx.quadraticCurveTo(-22 * u, -10 * u, -27 * u, 7 * u);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.62)";
  ctx.lineWidth = 2 * u;
  ctx.beginPath();
  ctx.moveTo(-14 * u, -24 * u);
  ctx.quadraticCurveTo(-2 * u, -31 * u, 12 * u, -23 * u);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

export function drawWalkingPerson(ctx, x, y, h, o = {}, phase = 0) {
  const u = h / 120;
  const moving = o.moving !== false && phase !== 0;
  const step = moving ? Math.sin(phase) : 0;
  const bob = moving ? Math.abs(Math.sin(phase)) * 3.4 * u : Math.sin(phase * 0.4) * 1.1 * u;
  const skin = o.skin || "#ecc098";
  const robe = o.robe || "#c9b086";
  const sash = o.sash || "#7d5434";
  const hair = o.hair || "#4a3020";

  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(24,16,10,0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 2 * u, 17 * u, 5 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  for (const [ox, swing] of [[-7 * u, step], [7 * u, -step]]) {
    ctx.fillStyle = "#5c3b26";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2 * u;
    ctx.beginPath();
    ctx.roundRect(ox - 4.5 * u + swing * 5 * u, -8 * u, 9 * u, 8 * u, 3 * u);
    ctx.fill();
    ctx.stroke();
  }

  if (o.long) {
    ctx.fillStyle = hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4 * u;
    ctx.beginPath();
    ctx.ellipse(0, -82 * u, 18 * u, 24 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = robe;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6 * u;
  ctx.beginPath();
  ctx.moveTo(-14 * u, -76 * u);
  ctx.lineTo(14 * u, -76 * u);
  ctx.quadraticCurveTo(22 * u - step * 3 * u, -40 * u, 17 * u - step * 2 * u, -7 * u);
  ctx.lineTo(-17 * u - step * 2 * u, -7 * u);
  ctx.quadraticCurveTo(-22 * u - step * 3 * u, -40 * u, -14 * u, -76 * u);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(0,0,0,0.1)";
  ctx.beginPath();
  ctx.moveTo(2 * u, -76 * u);
  ctx.lineTo(14 * u, -76 * u);
  ctx.quadraticCurveTo(20 * u, -40 * u, 16 * u, -7 * u);
  ctx.lineTo(5 * u, -7 * u);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = sash;
  ctx.fillRect(-16 * u, -52 * u, 32 * u, 6 * u);
  ctx.strokeRect(-16 * u, -52 * u, 32 * u, 6 * u);

  const armSwing = step * 0.42;
  for (const s of [-1, 1]) {
    const sh = { x: s * 15 * u, y: -70 * u };
    const ha = polar(sh.x, sh.y, s * 0.25 + (s < 0 ? armSwing : -armSwing), 27 * u);
    limb(ctx, sh, ha, 4.6 * u, 3.8 * u, robe, null);
    ctx.fillStyle = skin;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2 * u;
    ctx.beginPath();
    ctx.arc(ha.x, ha.y, 4 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6 * u;
  ctx.beginPath();
  ctx.arc(0, -91 * u, 14 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (o.beard) {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(-11 * u, -87 * u);
    ctx.quadraticCurveTo(0, -70 * u, 11 * u, -87 * u);
    ctx.quadraticCurveTo(0, -82 * u, -11 * u, -87 * u);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = INK;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * 4.8 * u, -92 * u, 1.8 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(s * 4.8 * u - 0.6 * u, -92.7 * u, 0.7 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
  }

  ctx.strokeStyle = "#8a5a3e";
  ctx.lineWidth = 1.3 * u;
  ctx.beginPath();
  ctx.arc(0, -86 * u, 3.6 * u, 0.25, Math.PI - 0.25);
  ctx.stroke();

  ctx.fillStyle = hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5 * u;
  ctx.beginPath();
  ctx.arc(0, -95 * u, 14.8 * u, Math.PI * 0.98, Math.PI * 2.02);
  ctx.quadraticCurveTo(6 * u, -99 * u, 0, -96 * u);
  ctx.quadraticCurveTo(-7 * u, -99 * u, -14.8 * u, -95 * u);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
