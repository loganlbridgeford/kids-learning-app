export const FREE_QUESTIONS_PER_DAY = 20;
export const GRANDFATHER_MAX_BUILD = 6;
export const FREE_TIER_VERSION = '5.2.0';
export const PAID_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

export const TOMORROW_MESSAGE = `Come back tomorrow for ${FREE_QUESTIONS_PER_DAY} more free questions.`;

export function quizPresentation(grade, chargeKey) {
  return Object.freeze({
    lane: grade === 'bible' ? 'unlimited' : 'school',
    chargeKey: requireChargeKey(chargeKey),
  });
}

export function familyPresentation(kind, chargeKey) {
  return Object.freeze({
    lane: kind === 'bible' ? 'unlimited' : 'school',
    chargeKey: requireChargeKey(chargeKey),
  });
}

export function quizChargeKey(sessionToken, questionIndex) {
  return `quiz:${sessionToken}:${questionIndex}`;
}

export function createChargeSessionId() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') return cryptoObj.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function familyChargeKey(nightId, playerIndex, questionIndex) {
  if (nightId == null || String(nightId).trim() === '') {
    throw new Error('nightId is empty');
  }
  return `family:${nightId}:${playerIndex}:${questionIndex}`;
}

export function grandfatherUnlocks(originalAppVersion) {
  // The sandbox original version is the string `1.0` and must not unlock.
  if (typeof originalAppVersion !== 'string') return false;
  if (!/^[0-9]{1,9}$/.test(originalAppVersion)) return false;
  return Number(originalAppVersion) <= GRANDFATHER_MAX_BUILD;
}

export function isOpen(access) {
  return access.entitled === true
    || access.grandfathered === true
    || grandfatherUnlocks(access.originalAppVersion);
}

export function isPreFreeTierBlob(raw) {
  if (typeof raw !== 'string' || raw === '') return false;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return false;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
  const version = parsed.appVersion;
  if (typeof version !== 'string' || version === '') return true;
  return versionOlderThan(version, FREE_TIER_VERSION);
}

export function paidWithinGrace(paidAt, now) {
  return Number.isFinite(paidAt) && paidAt <= now && now - paidAt < PAID_GRACE_MS;
}

export function projectAccess(cache, snapshot, now) {
  let paidAt = null;
  if (snapshot.entitled === true) paidAt = now;
  else if (snapshot.entitlementUncertain === true && paidWithinGrace(cache.paidAt, now)) paidAt = cache.paidAt;
  const reported = snapshot.verifiedOriginalAppVersion;
  const version = typeof reported === 'string' ? reported : cache.originalAppVersion;
  const grandfathered = cache.grandfathered === true
    || grandfatherUnlocks(cache.originalAppVersion)
    || grandfatherUnlocks(typeof reported === 'string' ? reported : null)
    || (snapshot.originalVersionUncertain === true && cache.priorInstall === true);
  return {
    entitled: paidAt !== null,
    paidAt,
    grandfathered,
    originalAppVersion: version == null ? null : version,
    priorInstall: cache.priorInstall === true,
  };
}

export function decide({ access, quota, today, presentation }) {
  if (isOpen(access) || presentation.lane === 'unlimited') {
    return { outcome: 'show', quota };
  }
  const sameDay = quota.day === today;
  const chargedKeys = sameDay ? quota.chargedKeys : [];
  if (sameDay && chargedKeys.includes(presentation.chargeKey)) {
    return { outcome: 'show', quota };
  }
  if (chargedKeys.length >= FREE_QUESTIONS_PER_DAY) {
    return { outcome: 'paywall', quota: sameDay ? quota : { day: today, chargedKeys } };
  }
  return {
    outcome: 'show',
    quota: {
      day: today,
      chargedKeys: chargedKeys.concat(presentation.chargeKey),
    },
  };
}

export function bannerText(access) {
  if (isOpen(access)) return null;
  return `${FREE_QUESTIONS_PER_DAY} free questions a day in every subject. Bible Trivia always free.`;
}

function versionOlderThan(version, floor) {
  const left = versionParts(version);
  const right = versionParts(floor);
  if (!left || !right) return false;
  const width = Math.max(left.length, right.length);
  for (let index = 0; index < width; index += 1) {
    const a = left[index] || 0;
    const b = right[index] || 0;
    if (a < b) return true;
    if (a > b) return false;
  }
  return false;
}

function versionParts(version) {
  const parts = String(version).split('.');
  if (parts.length === 0 || parts.some((part) => !/^[0-9]+$/.test(part))) return null;
  return parts.map((part) => Number(part));
}

function requireChargeKey(chargeKey) {
  if (typeof chargeKey !== 'string' || chargeKey === '') {
    throw new Error('chargeKey is empty');
  }
  return chargeKey;
}
