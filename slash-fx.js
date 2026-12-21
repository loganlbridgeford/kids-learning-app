const WIND_U = 0.07 / 0.42;
const IMPACT_U = 0.12 / 0.42;
const ARC = 1.05;
const CRESCENT_SWEEP = 0.2;
export const CRESCENT_GLOW = 0.78;

function pinTip(group) {
  if (group.userData.bladeTip) return group.userData.bladeTip;
  group.updateWorldMatrix(true, true);
  const inv = group.matrixWorld.clone().invert();
  const corner = new group.position.constructor();
  const tipLocal = new group.position.constructor(0, -0.85, 0.15);
  let best = 0;
  group.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    const geo = obj.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const bb = geo.boundingBox;
    for (const x of [bb.min.x, bb.max.x]) {
      for (const y of [bb.min.y, bb.max.y]) {
        for (const z of [bb.min.z, bb.max.z]) {
          corner.set(x, y, z).applyMatrix4(obj.matrixWorld).applyMatrix4(inv);
          const d = corner.length();
          if (d <= best) continue;
          best = d;
          tipLocal.copy(corner);
        }
      }
    }
  });
  const tip = new group.constructor();
  tip.position.copy(tipLocal);
  group.add(tip);
  group.userData.bladeTip = tip;
  return tip;
}

function bladeShown(group) {
  let shown = false;
  group.traverse((obj) => {
    if (obj.isMesh && obj.visible) shown = true;
  });
  return shown;
}

function sampleTrail(group, phase) {
  const ud = group.userData;
  if (!ud.trail) ud.trail = [];
  if (!(phase > WIND_U) || phase > 0.62 || !bladeShown(group)) return;
  const tip = pinTip(group);
  tip.updateWorldMatrix(true, false);
  const scratch = ud.scratch || (ud.scratch = new group.position.constructor());
  tip.getWorldPosition(scratch);
  const last = ud.trail[ud.trail.length - 1];
  if (last) {
    const dx = scratch.x - last.x;
    const dy = scratch.y - last.y;
    const dz = scratch.z - last.z;
    if (dx * dx + dy * dy + dz * dz < 0.0004) return;
  }
  ud.trail.push({ x: scratch.x, y: scratch.y, z: scratch.z });
  if (ud.trail.length > 14) ud.trail.shift();
}

function strokeArc(pen, project, swing, open, width, style, y) {
  const reach = swing.reach > 0 ? swing.reach : 1.55;
  const span = ARC * 2 * open;
  pen.lineWidth = width;
  pen.strokeStyle = style;
  pen.beginPath();
  let started = false;
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const ang = -ARC + (span * i) / steps;
    const p = project({
      x: swing.x + Math.sin(swing.yaw + ang) * reach,
      y,
      z: swing.z + Math.cos(swing.yaw + ang) * reach
    });
    if (!p || p.behind) {
      started = false;
      continue;
    }
    if (!started) {
      pen.moveTo(p.sx, p.sy);
      started = true;
    } else pen.lineTo(p.sx, p.sy);
  }
  pen.stroke();
}

export function slashPoint(swing, u, radius = swing.reach) {
  const ang = swing.yaw - swing.arc + 2 * swing.arc * u;
  return { x: swing.x + Math.sin(ang) * radius, z: swing.z + Math.cos(ang) * radius };
}

function fillCrescent(pen, project, swing, open, width, style) {
  const steps = 22;
  const edge = [];
  for (const side of [1, -1]) {
    for (let i = 0; i <= steps; i++) {
      const u = (side > 0 ? i : steps - i) / steps;
      const half = width * Math.pow(Math.sin(Math.PI * u), 0.8) * (0.35 + 0.65 * u) * 0.5;
      const p = slashPoint(swing, u * open, swing.reach + side * half);
      const s = project({ x: p.x, y: 1.05 + side * half * 0.25, z: p.z });
      if (!s || s.behind) return;
      edge.push(s);
    }
  }
  pen.fillStyle = style;
  pen.beginPath();
  pen.moveTo(edge[0].sx, edge[0].sy);
  for (const s of edge) pen.lineTo(s.sx, s.sy);
  pen.closePath();
  pen.fill();
}

// The crescent keeps its own clock from the Strike press, so it sweeps the whole cone on every
// swing even when the sword's pose phase has already ended or been restarted by a queued press.
function paintCrescent(pen, project, swing) {
  const age = swing.span - swing.life;
  const open = 1 - Math.pow(1 - Math.min(1, age / CRESCENT_SWEEP), 3);
  const fade = Math.min(1, swing.life / (swing.span - CRESCENT_SWEEP));
  if (open <= 0.02 || fade <= 0) return;
  const w = swing.width || 1;
  pen.globalCompositeOperation = "lighter";
  fillCrescent(pen, project, swing, open, CRESCENT_GLOW * w, "rgba(255, 168, 48, " + (0.55 * fade) + ")");
  pen.globalCompositeOperation = "source-over";
  fillCrescent(pen, project, swing, open, 0.36 * w, "rgba(255, 240, 200, " + (0.95 * fade) + ")");
  fillCrescent(pen, project, swing, open, 0.14 * w, "rgba(255, 255, 250, " + fade + ")");
}

function openOf(swing, phase, newest) {
  if (swing.shown) return 1;
  if (!(newest && phase >= IMPACT_U)) return phase <= WIND_U ? 0 : Math.min(1, (phase - WIND_U) / (IMPACT_U - WIND_U));
  swing.shown = true;
  return 1;
}

function paintTrail(pen, project, points, phase) {
  if (!points || points.length < 2) return;
  const fade = phase < 0.45 ? 1 : Math.max(0, 1 - (phase - 0.45) / 0.4);
  if (fade <= 0) return;
  pen.lineCap = "round";
  pen.lineJoin = "round";
  const layers = [
    [16, "rgba(255, 186, 72, " + (0.28 * fade) + ")"],
    [6, "rgba(255, 248, 220, " + (0.85 * fade) + ")"]
  ];
  for (const [width, style] of layers) {
    pen.lineWidth = width;
    pen.strokeStyle = style;
    pen.beginPath();
    let started = false;
    for (let i = 0; i < points.length; i++) {
      const p = project(points[i]);
      if (!p || p.behind) {
        started = false;
        continue;
      }
      if (!started) {
        pen.moveTo(p.sx, p.sy);
        started = true;
      } else pen.lineTo(p.sx, p.sy);
    }
    pen.stroke();
  }
}

export function paintSwings(pen, project, swings, phase, sword) {
  if (sword) {
    if (!(phase > 0)) sword.userData.trail = [];
    else sampleTrail(sword, phase);
  }
  pen.lineCap = "round";
  pen.lineJoin = "round";
  const last = swings.length - 1;
  for (let i = 0; i <= last; i++) {
    const swing = swings[i];
    if (swing.arc) {
      paintCrescent(pen, project, swing);
      continue;
    }
    const open = openOf(swing, i === last ? phase : 1, i === last);
    if (open <= 0.02) continue;
    const fade = Math.max(0, Math.min(1, swing.life / 0.36)) * (0.35 + 0.65 * open);
    strokeArc(pen, project, swing, open, 22, "rgba(255, 176, 64, " + (0.28 * fade) + ")", 1.02);
    strokeArc(pen, project, swing, open, 8, "rgba(255, 236, 186, " + (0.55 * fade) + ")", 1.08);
    strokeArc(pen, project, swing, open, 3, "rgba(255, 252, 236, " + fade + ")", 1.08);
  }
  if (sword) paintTrail(pen, project, sword.userData.trail, phase);
}
