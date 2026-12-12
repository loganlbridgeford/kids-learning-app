// Hand-built 3/4 knight for cutscenes. Feet stay on the ground point.
// Angles: 0 is straight down, positive swings toward the facing side.

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function polar(x, y, ang, len) {
  return { x: x + Math.sin(ang) * len, y: y + Math.cos(ang) * len };
}

function bone(ctx, a, b, r0, r1, fill, ink) {
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(ang);
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(0, -(r0 + 1.6));
  ctx.lineTo(len, -(r1 + 1.6));
  ctx.arc(len, 0, r1 + 1.6, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(0, r0 + 1.6);
  ctx.arc(0, 0, r0 + 1.6, Math.PI / 2, -Math.PI / 2);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, -r0);
  ctx.lineTo(len, -r1);
  ctx.arc(len, 0, r1, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(0, r0);
  ctx.arc(0, 0, r0, Math.PI / 2, -Math.PI / 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(len * 0.18, -r0 * 0.45, Math.max(2, len * 0.4), Math.max(1.5, r0 * 0.28));
  ctx.restore();
}

function gait(phase, side, walk, kneel) {
  const p = phase + side;
  const s = Math.sin(p * Math.PI * 2);
  const lift = Math.max(0, Math.sin(p * Math.PI * 2));
  const plantThigh = side < 0.5 ? -1.05 : 0.42;
  const plantKnee = side < 0.5 ? 1.85 : 0.35;
  const thigh = lerp(s * 0.55 * walk, plantThigh, kneel);
  const knee = lerp(0.18 + lift * 1.05 * walk + Math.max(0, -s) * 0.25 * walk, plantKnee, kneel);
  const foot = lerp(-s * 0.35 * walk, side < 0.5 ? 0.2 : -0.15, kneel);
  return { thigh, knee, foot };
}

export function drawRiggedKnight(ctx, x, y, h, pose) {
  const kneel = Math.max(0, Math.min(1, pose.kneel || 0));
  const walk = Math.max(0, Math.min(1, pose.walk || 0)) * (1 - kneel);
  const phase = pose.phase || 0;
  const time = pose.time || 0;
  const ready = pose.ready || 0;
  const hurt = Math.max(0, Math.min(1, pose.hurt || 0));
  const guard = Math.max(0, Math.min(1, pose.guard || 0));
  const facing = pose.facing == null ? 1 : pose.facing;
  const u = h / 220;
  const breath = Math.sin(time * 1.7) * (1 - walk * 0.65);
  const bob = walk > 0.05 ? -Math.abs(Math.sin(phase * Math.PI * 2)) * 7 * u * walk : breath * 2.2 * u;
  const hipDrop = kneel * 30 * u;

  ctx.save();
  ctx.translate(x, y + bob);
  if (facing < 0) ctx.scale(-1, 1);
  if (hurt > 0) {
    ctx.translate(-10 * u * hurt, 4 * u * hurt);
    ctx.rotate(-0.18 * hurt);
  }

  ctx.fillStyle = "rgba(24, 16, 10, 0.34)";
  ctx.beginPath();
  ctx.ellipse(6 * u, 4 * u, (30 + kneel * 16) * u, 8 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  const hipY = -58 * u + hipDrop;
  const shoulderY = hipY - 62 * u - breath * 2.4 * u;
  const left = gait(phase, 0, walk, kneel);
  const right = gait(phase, 0.5, walk, kneel);

  function drawLeg(ox, angles, back) {
    const hip = { x: ox, y: hipY };
    const knee = polar(hip.x, hip.y, angles.thigh, 36 * u);
    const ankle = polar(knee.x, knee.y, angles.thigh + angles.knee, 32 * u);
    const toe = polar(ankle.x, ankle.y, angles.thigh + angles.knee + angles.foot - 1.2, 14 * u);
    const steel = back ? "#c5d0da" : "#eef3f8";
    const boot = back ? "#4a3428" : "#6b4a32";
    bone(ctx, hip, knee, (back ? 7 : 8) * u, (back ? 6 : 6.5) * u, "#6b4a32", "#2a2118");
    bone(ctx, knee, ankle, (back ? 5.5 : 6.2) * u, (back ? 4.6 : 5.2) * u, steel, "#667484");
    bone(ctx, ankle, toe, 4.4 * u, 3.2 * u, boot, "#241810");
    ctx.fillStyle = "#e2b54e";
    ctx.beginPath();
    ctx.arc(knee.x, knee.y, 3.4 * u, 0, Math.PI * 2);
    ctx.fill();
  }

  drawLeg(-11 * u, left, true);

  ctx.fillStyle = "#163e86";
  ctx.beginPath();
  ctx.moveTo(-18 * u, shoulderY + 8 * u);
  ctx.quadraticCurveTo(-58 * u - Math.sin(time * 1.4) * 8 * u * (1 - kneel), (shoulderY + hipY) / 2, -36 * u, hipY + 8 * u);
  ctx.lineTo(28 * u, hipY + 6 * u);
  ctx.quadraticCurveTo(48 * u, shoulderY + 20 * u, 16 * u, shoulderY + 6 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e2b54e";
  ctx.lineWidth = 2.2 * u;
  ctx.stroke();

  drawLeg(10 * u, right, false);

  const sway = Math.sin(time * 1.3) * 0.04 * (1 - kneel) + walk * Math.sin(phase * Math.PI * 2) * 0.05;
  ctx.save();
  ctx.translate(0, shoulderY);
  ctx.rotate(sway + hurt * 0.08);
  ctx.translate(0, -shoulderY);

  ctx.fillStyle = "#d5dee8";
  ctx.beginPath();
  ctx.moveTo(-26 * u, shoulderY + 4 * u);
  ctx.lineTo(26 * u, shoulderY + 2 * u);
  ctx.lineTo(20 * u, hipY + 6 * u);
  ctx.lineTo(-18 * u, hipY + 8 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8b98a6";
  ctx.lineWidth = 2 * u;
  ctx.stroke();

  ctx.fillStyle = "#1e4f9a";
  ctx.fillRect(-16 * u, shoulderY + 10 * u, 32 * u, 40 * u);
  ctx.strokeStyle = "#e2b54e";
  ctx.lineWidth = 2 * u;
  ctx.strokeRect(-16 * u, shoulderY + 10 * u, 32 * u, 40 * u);
  ctx.strokeStyle = "#f0d078";
  ctx.lineWidth = 3 * u;
  ctx.beginPath();
  ctx.moveTo(0, shoulderY + 14 * u);
  ctx.lineTo(0, shoulderY + 46 * u);
  ctx.moveTo(-10 * u, shoulderY + 26 * u);
  ctx.lineTo(10 * u, shoulderY + 26 * u);
  ctx.stroke();

  ctx.fillStyle = "#e2b54e";
  ctx.fillRect(-22 * u, hipY - 4 * u, 44 * u, 7 * u);

  const shoulder = { x: -2 * u, y: shoulderY };
  const armSwing = walk * -Math.sin(phase * Math.PI * 2) * 0.55 + (1 - walk) * Math.sin(time * 1.1) * 0.06;
  const shieldArm = {
    x: 30 * u,
    y: shoulderY + 2 * u
  };
  const armAng = lerp(0.45 + armSwing * 0.35, 2.55, guard);
  const foreAng = lerp(0.25, 3.35, guard);
  const shieldElbow = polar(shieldArm.x, shieldArm.y, armAng, 26 * u);
  const shieldHand = polar(shieldElbow.x, shieldElbow.y, foreAng, 22 * u);
  bone(ctx, shieldArm, shieldElbow, 6.2 * u, 5.2 * u, "#d5dee8", "#6a7886");
  bone(ctx, shieldElbow, shieldHand, 5 * u, 4.2 * u, "#e7eef4", "#6a7886");
  ctx.fillStyle = "#f0c9a0";
  ctx.beginPath();
  ctx.arc(shieldHand.x, shieldHand.y, 4.2 * u, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(shieldHand.x + lerp(4, -6, guard) * u, shieldHand.y + lerp(6, 2, guard) * u);
  ctx.rotate(lerp(-0.25, -1.05, guard));
  ctx.fillStyle = "#1e4f9a";
  ctx.beginPath();
  ctx.moveTo(0, -26 * u);
  ctx.lineTo(20 * u, -8 * u);
  ctx.lineTo(16 * u, 16 * u);
  ctx.quadraticCurveTo(0, 34 * u, -16 * u, 16 * u);
  ctx.lineTo(-20 * u, -8 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e8c56a";
  ctx.lineWidth = 3 * u;
  ctx.stroke();
  ctx.fillStyle = "#f0d078";
  ctx.beginPath();
  ctx.moveTo(0, -16 * u);
  ctx.lineTo(4.5 * u, -3 * u);
  ctx.lineTo(15 * u, 0);
  ctx.lineTo(4.5 * u, 3 * u);
  ctx.lineTo(0, 16 * u);
  ctx.lineTo(-4.5 * u, 3 * u);
  ctx.lineTo(-15 * u, 0);
  ctx.lineTo(-4.5 * u, -3 * u);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const swordShoulder = { x: -28 * u, y: shoulderY + 2 * u };
  const r = Math.max(0, Math.min(1, ready || 0));
  const keys = [
    { t: 0, ex: -6, ey: 24, hx: 2, hy: 46, tx: 10, ty: 78 },
    { t: 0.34, ex: -18, ey: -4, hx: -34, hy: 6, tx: -62, ty: -8 },
    { t: 0.62, ex: 4, ey: 12, hx: 36, hy: 18, tx: 78, ty: 6 },
    { t: 1, ex: -4, ey: 10, hx: 6, hy: 24, tx: -8, ty: -36 }
  ];
  let i = 0;
  while (i < keys.length - 2 && r > keys[i + 1].t) i += 1;
  const a = keys[i];
  const b = keys[i + 1];
  const lt = (r - a.t) / (b.t - a.t || 1);
  const mixp = (pa, pb) => lerp(pa, pb, lt);
  const swing = r < 0.08 ? armSwing : 0;
  const swordElbow = {
    x: swordShoulder.x + mixp(a.ex, b.ex) * u + swing * 6 * u,
    y: swordShoulder.y + mixp(a.ey, b.ey) * u
  };
  const swordHand = {
    x: swordShoulder.x + mixp(a.hx, b.hx) * u + swing * 10 * u,
    y: swordShoulder.y + mixp(a.hy, b.hy) * u
  };
  const bladeTip = {
    x: swordShoulder.x + mixp(a.tx, b.tx) * u,
    y: swordShoulder.y + mixp(a.ty, b.ty) * u
  };
  bone(ctx, swordShoulder, swordElbow, 6.4 * u, 5.2 * u, "#d5dee8", "#6a7886");
  bone(ctx, swordElbow, swordHand, 5 * u, 4.2 * u, "#e7eef4", "#6a7886");
  ctx.fillStyle = "#f0c9a0";
  ctx.beginPath();
  ctx.arc(swordHand.x, swordHand.y, 4.4 * u, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(swordHand.x, swordHand.y);
  ctx.rotate(Math.atan2(bladeTip.y - swordHand.y, bladeTip.x - swordHand.x));
  const glow = 0.35 + Math.max(0, ready) * 0.45;
  const g = ctx.createRadialGradient(36 * u, 0, 2, 36 * u, 0, 28 * u);
  g.addColorStop(0, "rgba(255, 236, 170, " + glow + ")");
  g.addColorStop(1, "rgba(255, 220, 120, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(36 * u, 0, 34 * u, 14 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f6e7a8";
  ctx.fillRect(4 * u, -3.2 * u, 62 * u, 6.4 * u);
  ctx.fillStyle = "#fff8dc";
  ctx.fillRect(8 * u, -1.2 * u, 50 * u, 2.4 * u);
  ctx.fillStyle = "#e2b54e";
  ctx.fillRect(-2 * u, -11 * u, 6 * u, 22 * u);
  ctx.fillStyle = "#6b4428";
  ctx.fillRect(-14 * u, -3 * u, 16 * u, 6 * u);
  ctx.restore();

  ctx.fillStyle = "#e7eef4";
  ctx.beginPath();
  ctx.arc(-24 * u, shoulderY + 2 * u, 8 * u, 0, Math.PI * 2);
  ctx.arc(24 * u, shoulderY + 2 * u, 8 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e2b54e";
  ctx.lineWidth = 1.6 * u;
  ctx.stroke();

  const headY = shoulderY - 26 * u;
  ctx.fillStyle = "#f0c9a0";
  ctx.fillRect(-7 * u, shoulderY - 10 * u, 14 * u, 14 * u);
  ctx.beginPath();
  ctx.arc(0, headY, 18 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e7b898";
  ctx.beginPath();
  ctx.ellipse(0, headY + 8 * u, 8 * u, 6 * u, 0, 0, Math.PI);
  ctx.fill();
  const blink = Math.sin(time * 0.7) > 0.97 ? 0.2 : 1;
  ctx.fillStyle = "#2f6fbe";
  ctx.beginPath();
  ctx.ellipse(-6 * u, headY - 1 * u, 3.1 * u, 3.4 * u * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(6 * u, headY - 1 * u, 3.1 * u, 3.4 * u * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#10243a";
  ctx.beginPath();
  ctx.arc(-6 * u, headY - 1 * u, 1.1 * u, 0, Math.PI * 2);
  ctx.arc(6 * u, headY - 1 * u, 1.1 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c9957a";
  ctx.lineWidth = 1.4 * u;
  ctx.beginPath();
  ctx.arc(0, headY + 6 * u, 5 * u, 0.25, Math.PI - 0.25);
  ctx.stroke();

  ctx.fillStyle = "#f4f7fb";
  ctx.beginPath();
  ctx.arc(0, headY - 10 * u, 16 * u, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = "#d5dee8";
  ctx.beginPath();
  ctx.ellipse(-12 * u, headY - 6 * u, 7 * u, 10 * u, 0.2, 0, Math.PI * 2);
  ctx.ellipse(12 * u, headY - 6 * u, 7 * u, 10 * u, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e2b54e";
  ctx.lineWidth = 2 * u;
  ctx.beginPath();
  ctx.arc(0, headY - 8 * u, 15 * u, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  ctx.fillStyle = "#f7fafc";
  ctx.beginPath();
  ctx.moveTo(0, headY - 20 * u);
  ctx.quadraticCurveTo(8 * u, headY - 48 * u - breath * 4 * u, 4 * u, headY - 62 * u);
  ctx.quadraticCurveTo(-2 * u, headY - 44 * u, -6 * u, headY - 22 * u);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d5dee8";
  ctx.beginPath();
  ctx.moveTo(-2 * u, headY - 20 * u);
  ctx.quadraticCurveTo(4 * u, headY - 40 * u, 1 * u, headY - 54 * u);
  ctx.quadraticCurveTo(-4 * u, headY - 36 * u, -7 * u, headY - 20 * u);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

export function drawWalkingPerson(ctx, x, y, h, o, phase) {
  const u = h / 120;
  const moving = o.moving !== false && phase;
  const bob = moving ? Math.abs(Math.sin(phase)) * 3 * u : Math.sin((phase || 0) * 0.35) * 1.2 * u;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.fillStyle = "rgba(30,20,10,0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 16 * u, 5 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  const step = moving ? Math.sin(phase) : 0;
  ctx.fillStyle = "#5c4030";
  ctx.fillRect(-10 * u + step * 4 * u, -4 * u, 6 * u, 8 * u + Math.max(0, -step) * 3 * u);
  ctx.fillRect(4 * u - step * 4 * u, -4 * u, 6 * u, 8 * u + Math.max(0, step) * 3 * u);
  ctx.fillStyle = o.robe || "#c4a574";
  ctx.beginPath();
  ctx.moveTo(-17 * u, -78 * u);
  ctx.quadraticCurveTo(-24 * u - step * 4 * u, -36 * u, -14 * u, -6 * u);
  ctx.lineTo(14 * u, -6 * u);
  ctx.quadraticCurveTo(24 * u - step * 4 * u, -36 * u, 17 * u, -78 * u);
  ctx.closePath();
  ctx.fill();
  const arm = moving ? Math.sin(phase + Math.PI) * 10 * u : 0;
  ctx.fillRect(-26 * u, -70 * u + arm * 0.15, 12 * u, 32 * u);
  ctx.fillRect(14 * u, -70 * u - arm * 0.15, 12 * u, 32 * u);
  ctx.fillStyle = "#f0c9a0";
  ctx.beginPath();
  ctx.arc(-20 * u, -38 * u + arm * 0.2, 4 * u, 0, Math.PI * 2);
  ctx.arc(20 * u, -38 * u - arm * 0.2, 4 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -92 * u, 13 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = o.hair || "#5c3b28";
  ctx.beginPath();
  ctx.arc(0, -97 * u, 14 * u, Math.PI, 0);
  ctx.fill();
  if (o.long) {
    ctx.fillRect(-12 * u, -96 * u, 7 * u, 30 * u);
    ctx.fillRect(6 * u, -94 * u, 7 * u, 24 * u);
  }
  if (o.beard) {
    ctx.beginPath();
    ctx.ellipse(0, -82 * u, 8 * u, 11 * u, 0, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = "#2a2118";
  ctx.beginPath();
  ctx.arc(-4.5 * u, -94 * u, 1.4 * u, 0, Math.PI * 2);
  ctx.arc(4.5 * u, -94 * u, 1.4 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
