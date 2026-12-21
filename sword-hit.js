export const SWING_ARC = 1.05;
export const BODY_RADIUS = 0.62;
export const SWORD_HITS = 5;

export function angDiff(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

export function arcHitsBody(kx, kz, yaw, px, pz, reach, bodyR = BODY_RADIUS, arc = SWING_ARC) {
  const dx = px - kx;
  const dz = pz - kz;
  const dist = Math.hypot(dx, dz);
  if (dist <= bodyR * 0.35) return true;
  if (dist - bodyR > reach) return false;
  const diff = Math.abs(angDiff(Math.atan2(dx, dz), yaw));
  const pad = Math.asin(Math.min(1, bodyR / Math.max(dist, 0.001)));
  return diff <= arc + pad;
}

export const SWORD_REACH = 2.2;
export const SWORD_CONE = 1.05;

export function inSwordCone(kx, kz, yaw, px, pz, reach = SWORD_REACH, cone = SWORD_CONE) {
  const dx = px - kx;
  const dz = pz - kz;
  if (Math.hypot(dx, dz) > reach) return false;
  return Math.abs(angDiff(Math.atan2(dx, dz), yaw)) <= cone / 2;
}
