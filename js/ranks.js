// Learning Quest – School crest ranks, prestige, unlocks

export const PRESTIGE_THRESHOLD = 1000;
export const TEST_TIMER_BASE_MS = 20000;
export const TEST_TIMER_BONUS_MS = 2000;

/** Climb ranks (Hall of Fame at 1k triggers prestige, not a climb rank). */
export const CREST_RANKS = [
  { id: 'explorer', minStars: 0, name: 'Explorer' },
  { id: 'spark', minStars: 50, name: 'Spark' },
  { id: 'rising_scholar', minStars: 100, name: 'Rising Scholar' },
  { id: 'achiever', minStars: 200, name: 'Achiever' },
  { id: 'honor_roll', minStars: 300, name: 'Honor Roll' },
  { id: 'deans_list', minStars: 500, name: "Dean's List" },
  { id: 'valedictorian', minStars: 700, name: 'Valedictorian' },
  { id: 'master', minStars: 800, name: 'Master' },
  { id: 'legendary', minStars: 900, name: 'Legendary' },
];

export const HALL_OF_FAME = {
  id: 'hall_of_fame',
  minStars: PRESTIGE_THRESHOLD,
  name: 'Hall of Fame',
};

export const UNLOCKS = [
  { id: 'title_spark', minStars: 50, kind: 'title', label: 'Spark crest title' },
  { id: 'badge_spark', minStars: 50, kind: 'badge', label: 'Spark badge' },
  { id: 'celebrate_spark', minStars: 50, kind: 'celebrate', label: 'Rank-up confetti' },
  { id: 'cert_spark', minStars: 50, kind: 'cert', label: 'Spark certificate' },
  { id: 'accessory_spark_pin', minStars: 50, kind: 'accessory', label: 'Spark pin' },
  { id: 'frame_basic', minStars: 100, kind: 'frame', label: 'Basic avatar frame' },
  { id: 'avatars_set_2', minStars: 100, kind: 'avatars', label: 'Extra avatars' },
  { id: 'accessory_glasses', minStars: 100, kind: 'accessory', label: 'Scholar glasses' },
  { id: 'theme_campus', minStars: 200, kind: 'theme', label: 'Campus theme' },
  { id: 'frame_laurel', minStars: 200, kind: 'frame', label: 'Laurel frame' },
  { id: 'accessory_helm', minStars: 200, kind: 'accessory', label: 'Knight helm badge' },
  { id: 'perk_learn_star', minStars: 300, kind: 'perk', label: '+1 star per Learn session' },
  { id: 'accessory_medal', minStars: 300, kind: 'accessory', label: 'Honor medal' },
  { id: 'cert_honor', minStars: 300, kind: 'cert', label: 'Honor Roll certificate' },
  { id: 'theme_ocean', minStars: 400, kind: 'theme', label: 'Ocean theme' },
  { id: 'frame_shell', minStars: 400, kind: 'frame', label: 'Ocean shell frame' },
  { id: 'accessory_scale', minStars: 400, kind: 'accessory', label: 'Dragon scale pin' },
  { id: 'cert_deans', minStars: 500, kind: 'cert', label: "Dean's List certificate" },
  { id: 'celebrate_fancy', minStars: 500, kind: 'celebrate', label: 'Fancy celebrations' },
  { id: 'accessory_ribbon', minStars: 500, kind: 'accessory', label: "Dean's ribbon" },
  { id: 'theme_space', minStars: 600, kind: 'theme', label: 'Space theme' },
  { id: 'frame_ring', minStars: 600, kind: 'frame', label: 'Space ring frame' },
  { id: 'theme_forest', minStars: 700, kind: 'theme', label: 'Forest theme' },
  { id: 'frame_vine', minStars: 700, kind: 'frame', label: 'Forest vine frame' },
  { id: 'accessory_sash', minStars: 700, kind: 'accessory', label: 'Honor sash' },
  { id: 'perk_test_timer', minStars: 800, kind: 'perk', label: '+2s Test timer' },
  { id: 'frame_gold', minStars: 900, kind: 'frame', label: 'Gold avatar frame' },
  { id: 'badge_legendary', minStars: 900, kind: 'badge', label: 'Legendary badge' },
  { id: 'cert_legendary', minStars: 900, kind: 'cert', label: 'Legendary certificate' },
  { id: 'prestige_platinum', minStars: PRESTIGE_THRESHOLD, kind: 'prestige', label: 'Platinum prestige star' },
  { id: 'frame_platinum', minStars: PRESTIGE_THRESHOLD, kind: 'frame', label: 'Platinum crest frame' },
  { id: 'accessory_platinum_pin', minStars: PRESTIGE_THRESHOLD, kind: 'accessory', label: 'Platinum star pin' },
  { id: 'cert_hall', minStars: PRESTIGE_THRESHOLD, kind: 'cert', label: 'Hall of Fame certificate' },
];

export const AVATARS_SET_2 = ['🎓', '📚', '✏️', '🔬', '🧮', '🏫', '⭐', '🌟'];

export const THEMES = [
  { id: 'default', label: 'Classic', unlockId: null },
  { id: 'campus', label: 'Campus', unlockId: 'theme_campus' },
  { id: 'ocean', label: 'Ocean', unlockId: 'theme_ocean' },
  { id: 'space', label: 'Space', unlockId: 'theme_space' },
  { id: 'forest', label: 'Forest', unlockId: 'theme_forest' },
];

export const FRAMES = [
  { id: 'none', label: 'No frame', unlockId: null, css: '', emoji: '' },
  { id: 'basic', label: 'Simple frame', unlockId: 'frame_basic', css: 'avatar-frame-basic', emoji: '🟦' },
  { id: 'laurel', label: 'Laurel frame', unlockId: 'frame_laurel', css: 'avatar-frame-laurel', emoji: '🌿' },
  { id: 'shell', label: 'Ocean shell', unlockId: 'frame_shell', css: 'avatar-frame-shell', emoji: '🐚' },
  { id: 'ring', label: 'Space ring', unlockId: 'frame_ring', css: 'avatar-frame-ring', emoji: '🪐' },
  { id: 'vine', label: 'Forest vine', unlockId: 'frame_vine', css: 'avatar-frame-vine', emoji: '🍃' },
  { id: 'gold', label: 'Gold frame', unlockId: 'frame_gold', css: 'avatar-frame-gold', emoji: '🥇' },
  { id: 'platinum', label: 'Platinum crest', unlockId: 'frame_platinum', css: 'avatar-frame-platinum', emoji: '⭐' },
];

export const ACCESSORIES = [
  { id: 'none', label: 'None', unlockId: null, emoji: '' },
  { id: 'spark_pin', label: 'Spark pin', unlockId: 'accessory_spark_pin', emoji: '✨' },
  { id: 'glasses', label: 'Scholar glasses', unlockId: 'accessory_glasses', emoji: '👓' },
  { id: 'helm', label: 'Knight helm', unlockId: 'accessory_helm', emoji: '🛡️' },
  { id: 'medal', label: 'Honor medal', unlockId: 'accessory_medal', emoji: '🏅' },
  { id: 'scale', label: 'Dragon scale', unlockId: 'accessory_scale', emoji: '🐉' },
  { id: 'ribbon', label: "Dean's ribbon", unlockId: 'accessory_ribbon', emoji: '🎀' },
  { id: 'sash', label: 'Honor sash', unlockId: 'accessory_sash', emoji: '🎗️' },
  { id: 'platinum_pin', label: 'Platinum pin', unlockId: 'accessory_platinum_pin', emoji: '⭐' },
];

/** Printable / screenshot certificates earned at crest ranks */
export const CERTIFICATES = [
  { id: 'spark', unlockId: 'cert_spark', rankId: 'spark', minStars: 50, title: 'Spark', emoji: '✨', blurb: 'First crest earned — the quest has begun!' },
  { id: 'honor_roll', unlockId: 'cert_honor', rankId: 'honor_roll', minStars: 300, title: 'Honor Roll', emoji: '🏅', blurb: 'Steady practice. Outstanding work.' },
  { id: 'deans_list', unlockId: 'cert_deans', rankId: 'deans_list', minStars: 500, title: "Dean's List", emoji: '📜', blurb: 'Reached Dean’s List — 500 climb stars of dedication!' },
  { id: 'legendary', unlockId: 'cert_legendary', rankId: 'legendary', minStars: 900, title: 'Legendary', emoji: '👑', blurb: 'A legendary scholar. The dragon bows.' },
  { id: 'hall_of_fame', unlockId: 'cert_hall', rankId: 'hall_of_fame', minStars: PRESTIGE_THRESHOLD, title: 'Hall of Fame', emoji: '🏆', blurb: 'Platinum prestige. The climb begins again.' },
];

const CLIMB_RANKS = CREST_RANKS.filter(r => r.minStars < PRESTIGE_THRESHOLD);

/** Rank thresholds that emit fight / rank_up events (climb stars). */
export const RANK_THRESHOLDS = CLIMB_RANKS.filter(r => r.minStars > 0).map(r => ({
  id: r.id,
  minStars: r.minStars,
}));

/**
 * Pure helper: events from adding `amount` climb stars starting at `oldClimb`.
 * Based on climb crossings — NOT highestStarsEver (re-crossing 50 after prestige fires again).
 */
export function getRankEventsForGain(oldClimb, amount) {
  const events = [];
  const gain = Math.max(0, Number(amount) || 0);
  if (gain <= 0) return events;

  let climb = Math.max(0, Number(oldClimb) || 0);
  let remaining = gain;

  while (remaining > 0) {
    const room = PRESTIGE_THRESHOLD - climb;
    const add = Math.min(remaining, room);
    const newClimb = climb + add;

    for (const rank of CLIMB_RANKS) {
      if (rank.minStars > 0 && climb < rank.minStars && newClimb >= rank.minStars) {
        events.push(`rank_up:${rank.id}`);
      }
    }

    if (climb < PRESTIGE_THRESHOLD && newClimb >= PRESTIGE_THRESHOLD) {
      events.push('rank_up:hall_of_fame');
    }

    remaining -= add;
    climb = newClimb;

    if (climb >= PRESTIGE_THRESHOLD) {
      events.push('prestige');
      climb = 0;
    }
  }

  return events;
}

/** Events when climb stars change from oldClimb → newClimb (Lab jumps). */
export function getRankEventsForClimbChange(oldClimb, newClimb) {
  const oldC = Math.max(0, Number(oldClimb) || 0);
  const newC = Math.max(0, Number(newClimb) || 0);
  if (newC <= oldC) return [];
  return getRankEventsForGain(oldC, newC - oldC);
}

/** Lifetime peak climb for cosmetic unlocks (max segment before each prestige clear). */
function peakClimbForUnlocks(oldClimb, amount) {
  let climb = Math.max(0, Number(oldClimb) || 0);
  let remaining = Math.max(0, Number(amount) || 0);
  let peak = climb;
  while (remaining > 0) {
    const room = PRESTIGE_THRESHOLD - climb;
    const add = Math.min(remaining, room);
    climb += add;
    peak = Math.max(peak, climb);
    remaining -= add;
    if (climb >= PRESTIGE_THRESHOLD) {
      peak = Math.max(peak, PRESTIGE_THRESHOLD);
      climb = 0;
    }
  }
  return peak;
}

export function getCrestRank(stars) {
  const s = Math.max(0, Number(stars) || 0);
  let current = CLIMB_RANKS[0];
  for (const rank of CLIMB_RANKS) {
    if (s >= rank.minStars) current = rank;
  }
  return current;
}

export function getNextCrest(stars) {
  const s = Math.max(0, Number(stars) || 0);
  for (const rank of CLIMB_RANKS) {
    if (rank.minStars > s) return rank;
  }
  return HALL_OF_FAME;
}

export function progressToNext(stars) {
  const s = Math.max(0, Number(stars) || 0);
  const current = getCrestRank(s);
  const next = getNextCrest(s);
  if (next.id === HALL_OF_FAME.id) {
    const have = s;
    const need = PRESTIGE_THRESHOLD - s;
    const span = PRESTIGE_THRESHOLD - current.minStars;
    const pct = span > 0 ? Math.min(100, Math.round(((have - current.minStars) / span) * 100)) : 100;
    return { current, next, have, need, pct, isPrestigeDoor: true };
  }
  const have = s - current.minStars;
  const need = next.minStars - s;
  const span = next.minStars - current.minStars;
  const pct = span > 0 ? Math.min(100, Math.round((have / span) * 100)) : 100;
  return { current, next, have, need, pct, isPrestigeDoor: false };
}

export function getUnlockById(unlockId) {
  return UNLOCKS.find(u => u.id === unlockId) || null;
}

export function hasUnlock(profile, unlockId) {
  if (!profile || !unlockId) return false;
  const unlock = getUnlockById(unlockId);
  if (!unlock) return false;
  if (Array.isArray(profile.unlockedIds) && profile.unlockedIds.includes(unlockId)) {
    return true;
  }
  const peak = profile.highestStarsEver ?? profile.totalStars ?? 0;
  return peak >= unlock.minStars;
}

export function listUnlockedIds(profile) {
  return UNLOCKS.filter(u => hasUnlock(profile, u.id)).map(u => u.id);
}

export function getLearnStarBonus(profile) {
  return hasUnlock(profile, 'perk_learn_star') ? 1 : 0;
}

export function getTestTimerMs(profile) {
  return hasUnlock(profile, 'perk_test_timer')
    ? TEST_TIMER_BASE_MS + TEST_TIMER_BONUS_MS
    : TEST_TIMER_BASE_MS;
}

/**
 * Add climb stars, update highestStarsEver, process prestige loop.
 * Returns { profile, events, starsApplied }.
 */
export function applyStarGain(profile, amount) {
  if (!profile || amount <= 0) {
    return { profile, events: [], starsApplied: 0 };
  }

  const oldClimb = profile.totalStars || 0;
  const events = getRankEventsForGain(oldClimb, amount);

  profile.highestStarsEver = Math.max(
    profile.highestStarsEver || 0,
    peakClimbForUnlocks(oldClimb, amount)
  );

  let stars = oldClimb + amount;
  while (stars >= PRESTIGE_THRESHOLD) {
    profile.prestigeCount = (profile.prestigeCount || 0) + 1;
    stars -= PRESTIGE_THRESHOLD;
  }

  profile.totalStars = stars;
  return { profile, events, starsApplied: amount };
}

/** Simulate crossing prestige threshold (lab / edge cases). */
export function simulatePrestige(profile) {
  if (!profile) return { profile, events: [] };
  const oldClimb = profile.totalStars || 0;
  const need = PRESTIGE_THRESHOLD - oldClimb;
  const events = getRankEventsForGain(oldClimb, need);

  profile.highestStarsEver = Math.max(profile.highestStarsEver || 0, PRESTIGE_THRESHOLD);
  profile.prestigeCount = (profile.prestigeCount || 0) + 1;
  profile.totalStars = 0;

  return { profile, events };
}

export function migrateProfileFields(profile) {
  if (!profile) return profile;
  if (profile.prestigeCount == null) profile.prestigeCount = 0;
  if (profile.highestStarsEver == null) profile.highestStarsEver = profile.totalStars || 0;
  if (!Array.isArray(profile.unlockedIds)) profile.unlockedIds = [];
  if (profile.isMaster == null) profile.isMaster = false;
  if (profile.themeId == null) profile.themeId = 'default';
  if (profile.frameId == null) profile.frameId = 'none';
  if (profile.accessoryId == null) profile.accessoryId = 'none';
  if (profile.knightStyleId == null || profile.knightStyleId !== 'knight_a') {
    profile.knightStyleId = 'knight_a';
  }
  if (profile.seenCertDeans == null) profile.seenCertDeans = false;
  profile.highestStarsEver = Math.max(
    profile.highestStarsEver || 0,
    profile.totalStars || 0
  );
  // Fold legacy high climb totals into prestige under the 1k cap
  while ((profile.totalStars || 0) >= PRESTIGE_THRESHOLD) {
    profile.prestigeCount = (profile.prestigeCount || 0) + 1;
    profile.totalStars -= PRESTIGE_THRESHOLD;
  }
  return profile;
}

export function createMasterTesterProfile(createProfileFn) {
  const p = createProfileFn('Master Tester', '🧪', 'grade3');
  p.isMaster = true;
  return migrateProfileFields(p);
}

export function rankDisplayName(profile) {
  return getCrestRank(profile?.totalStars ?? 0).name;
}

export function profileTitleLine(profile) {
  if (!profile) return '';
  const rank = getCrestRank(profile.totalStars || 0);
  if (rank.id === 'explorer') return profile.name;
  return `${profile.name} · ${rank.name}`;
}

export function isThemeUnlocked(profile, themeId) {
  const theme = THEMES.find(t => t.id === themeId);
  if (!theme || !theme.unlockId) return true;
  return hasUnlock(profile, theme.unlockId);
}

export function isFrameUnlocked(profile, frameId) {
  const frame = FRAMES.find(f => f.id === frameId);
  if (!frame || !frame.unlockId) return true;
  return hasUnlock(profile, frame.unlockId);
}

export function isAccessoryUnlocked(profile, accessoryId) {
  const acc = ACCESSORIES.find(a => a.id === accessoryId);
  if (!acc || !acc.unlockId) return true;
  return hasUnlock(profile, acc.unlockId);
}

export function sanitizeCosmeticPrefs(profile) {
  if (!profile) return;
  if (!isThemeUnlocked(profile, profile.themeId)) profile.themeId = 'default';
  if (!isFrameUnlocked(profile, profile.frameId)) profile.frameId = 'none';
  const acc = ACCESSORIES.find(a => a.id === profile.accessoryId);
  if (acc?.unlockId && !hasUnlock(profile, acc.unlockId)) profile.accessoryId = 'none';
}

export function frameCssClass(frameId) {
  return FRAMES.find(f => f.id === frameId)?.css || '';
}

export function accessoryEmoji(accessoryId) {
  return ACCESSORIES.find(a => a.id === accessoryId)?.emoji || '';
}

export function certificatesForProfile(profile) {
  return CERTIFICATES.filter(c => hasUnlock(profile, c.unlockId));
}

/** Highest fight stage this learner has earned (1–9), from lifetime peak stars. */
export function highestUnlockedFightStage(profile) {
  const peak = profile?.highestStarsEver ?? profile?.totalStars ?? 0;
  if (peak >= PRESTIGE_THRESHOLD) return 9;
  if (peak >= 900) return 8;
  if (peak >= 800) return 7;
  if (peak >= 700) return 6;
  if (peak >= 500) return 5;
  if (peak >= 300) return 4;
  if (peak >= 200) return 3;
  if (peak >= 100) return 2;
  if (peak >= 50) return 1;
  return 0;
}

/** Extra stars per correct answer from daily streak. Cap +3 so ranks stay a climb. */
export const STREAK_BOOST_STEP_DAYS = 10;
export const STREAK_BOOST_MAX = 3;

export function streakBoostPerCorrect(streak) {
  const days = Math.max(0, Number(streak) || 0);
  return Math.min(STREAK_BOOST_MAX, Math.floor(days / STREAK_BOOST_STEP_DAYS));
}
