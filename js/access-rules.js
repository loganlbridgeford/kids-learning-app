export const FREE_QUESTIONS_PER_DAY = 20;
export const GRANDFATHER_MAX_BUILD = 6;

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
  return access.entitled === true || grandfatherUnlocks(access.originalAppVersion);
}

export function projectAccess(cache, snapshot) {
  const version = typeof snapshot.verifiedOriginalAppVersion === 'string'
    ? snapshot.verifiedOriginalAppVersion
    : cache.originalAppVersion;
  return {
    entitled: snapshot.entitled === true,
    originalAppVersion: version,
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
  return `${FREE_QUESTIONS_PER_DAY} free questions a day in every subject. Bible Study always free.`;
}

function requireChargeKey(chargeKey) {
  if (typeof chargeKey !== 'string' || chargeKey === '') {
    throw new Error('chargeKey is empty');
  }
  return chargeKey;
}
