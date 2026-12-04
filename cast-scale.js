// World heights are measured to the top of the head sphere.
// The knight was built with that top at 1.62. Other adults (Noah and the
// hill priests) already top out at 1.46. Kids stay at 78% of that.
export const ADULT_HEAD = 1.46;
export const KID_HEAD = ADULT_HEAD * 0.78;
export const KNIGHT_BUILT_HEAD = 1.62;
// familyMember(s = 1): head center 1.08, radius 0.13.
export const FAMILY_ADULT_LOCAL_HEAD = 1.21;
// Noah's lion, nose to tail tip, before the length fit.
export const LION_BUILT_LENGTH = 1.237;
// A lion is longer than a man is tall.
export const LION_LENGTH = ADULT_HEAD * 1.55;

export function fitUniform(group, builtWorldMeasure, desired) {
  if (!group || group.userData.castFit) return desired;
  const mul = desired / builtWorldMeasure;
  group.scale.multiplyScalar(mul);
  group.userData.castFit = true;
  group.userData.headTop = desired;
  return desired;
}

export function fitKnight(group) {
  return fitUniform(group, KNIGHT_BUILT_HEAD, ADULT_HEAD);
}

export function fitFamily(group) {
  const built = FAMILY_ADULT_LOCAL_HEAD * (group.scale.y || 1);
  return fitUniform(group, built, ADULT_HEAD);
}

export function fitLion(group, builtLength = LION_BUILT_LENGTH) {
  if (!group || group.userData.castFit) return LION_LENGTH;
  group.scale.multiplyScalar(LION_LENGTH / builtLength);
  group.userData.castFit = true;
  group.userData.length = LION_LENGTH;
  return LION_LENGTH;
}
