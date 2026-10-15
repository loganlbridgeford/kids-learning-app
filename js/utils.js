// Learning Quest – Shared utilities

import { GRADE_LADDER } from './content-policy.js';
import { PRESTIGE_THRESHOLD } from './ranks.js';

const STORAGE_KEY = 'learningQuest_v2';

/** Bump when shipping UX changes so parents can confirm they have the latest app */
export const APP_VERSION = '5.2.1';

/** How many scores to keep on each subject leaderboard (all profiles) */
export const LEADERBOARD_SIZE = 10;

/** Subject ids used when merging an “All” Top 10 board for a grade */
export const BOARD_SUBJECT_IDS = ['math', 'reading', 'english', 'science', 'history'];

/** Missed questions remembered per profile for practice (cap) */
export const MISSED_QUEUE_SIZE = 40;

/**
 * Bonus for playing content above the profile’s grade.
 * +25% of base score per grade level above (capped at +75% / 3 grades).
 * Stars get +1 per above-grade level on top of normal awards.
 */
export const ABOVE_GRADE_SCORE_BONUS_PER_LEVEL = 0.25;
export const ABOVE_GRADE_BONUS_CAP_LEVELS = 3;

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const state = JSON.parse(raw);
    // Migrate older saves that predate global leaderboards
    if (!state.leaderboards || typeof state.leaderboards !== 'object') {
      state.leaderboards = {};
    }
    if (!state.lastPlayed || typeof state.lastPlayed !== 'object') {
      state.lastPlayed = {};
    }
    if (!state.settings || typeof state.settings !== 'object') {
      state.settings = { soundEnabled: false, largeText: false };
    }
    if (!Array.isArray(state.familyNightBoard)) {
      state.familyNightBoard = [];
    }
    if (state.settings.soundEnabled == null) state.settings.soundEnabled = false;
    if (state.settings.largeText == null) state.settings.largeText = false;
    // Ensure profiles have missedQuestions array
    if (Array.isArray(state.profiles)) {
      state.profiles.forEach(p => {
        if (!Array.isArray(p.missedQuestions)) p.missedQuestions = [];
        if (!Array.isArray(p.sessionHistory)) p.sessionHistory = [];
        if (!p.lastPlayed) p.lastPlayed = null;
        migrateProfileRankFields(p);
      });
    }
    compactAllLeaderboards(state);
    return state;
  } catch (e) {
    console.warn('Failed to load state, using default', e);
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    const stamped = state && typeof state === 'object'
      ? { ...state, appVersion: APP_VERSION }
      : state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
  } catch (e) {
    console.error('Failed to save state', e);
  }
}

function getDefaultState() {
  return {
    profiles: [],
    activeProfileId: null,
    /** Global high scores: { "prek-math": [ { profileId, name, avatar, score, date, ... } ] } */
    leaderboards: {},
    /** lastPlayed by profileId: { grade, subject, mode, at } */
    lastPlayed: {},
    familyNightBoard: [],
    settings: { soundEnabled: false, largeText: false },
  };
}

export function createProfile(name, avatar = '🦁', grade = 'prek') {
  return migrateProfileRankFields({
    id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    name: name.trim() || 'Learner',
    avatar,
    grade,
    createdAt: new Date().toISOString(),
    progress: {},
    totalStars: 0,
    prestigeCount: 0,
    highestStarsEver: 0,
    unlockedIds: [],
    isMaster: false,
    themeId: 'default',
    frameId: 'none',
    accessoryId: 'none',
    knightStyleId: 'knight_a',
    seenCertDeans: false,
    currentStreak: 0,
    longestStreak: 0,
    lastQuestDate: null,
    dailyQuest: null,
    seenCertIds: [],
    badges: [],
    highScores: {},
    /** Recently seen question ids per "grade-subject" — reduces boring repeats */
    recentQuestions: {},
    /** Missed items for review: [{ id, question, selected, correct, fact, grade, subject }] */
    missedQuestions: [],
    /** Last 30 quiz sessions for parent snapshot */
    sessionHistory: [],
    lastPlayed: null,
  });
}

/** Phase F rank fields — also used from ranks.js via duplicate to avoid circular import. */
export function migrateProfileRankFields(profile) {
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
  if (profile.lastQuestDate == null) profile.lastQuestDate = null;
  if (profile.dailyQuest == null) profile.dailyQuest = null;
  if (!Array.isArray(profile.seenCertIds)) profile.seenCertIds = [];
  profile.highestStarsEver = Math.max(profile.highestStarsEver || 0, profile.totalStars || 0);
  while ((profile.totalStars || 0) >= PRESTIGE_THRESHOLD) {
    profile.prestigeCount = (profile.prestigeCount || 0) + 1;
    profile.totalStars -= PRESTIGE_THRESHOLD;
  }
  return profile;
}

/**
 * Remember last session so Home can show a one-tap Continue button.
 */
export function setLastPlayed(state, profileId, { grade, subject, mode, category }) {
  if (!state.lastPlayed) state.lastPlayed = {};
  const entry = {
    grade,
    subject,
    mode,
    category: category || 'all',
    at: new Date().toISOString(),
  };
  if (profileId) state.lastPlayed[profileId] = entry;
  const profile = state.profiles?.find(p => p.id === profileId);
  if (profile) profile.lastPlayed = entry;
  return entry;
}

export function getLastPlayed(state, profileId) {
  if (!profileId) return null;
  const fromMap = state.lastPlayed && state.lastPlayed[profileId];
  if (fromMap) return fromMap;
  const profile = state.profiles?.find(p => p.id === profileId);
  return profile?.lastPlayed || null;
}

/**
 * Store missed questions from a session (for end review + later practice).
 * Newest first; de-dupe by question id; cap list size.
 */
export function rememberMissedQuestions(profile, missedItems, limit = MISSED_QUEUE_SIZE) {
  if (!profile || !Array.isArray(missedItems) || missedItems.length === 0) return;
  if (!Array.isArray(profile.missedQuestions)) profile.missedQuestions = [];
  const merged = [];
  const seen = new Set();
  for (const item of [...missedItems, ...profile.missedQuestions]) {
    if (!item || !item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push({
      id: item.id,
      question: item.question || '',
      selected: item.selected != null ? item.selected : '',
      correct: item.correct || '',
      fact: item.fact || '',
      ref: item.ref || '',
      grade: item.grade || null,
      subject: item.subject || null,
      at: item.at || new Date().toISOString(),
    });
    if (merged.length >= limit) break;
  }
  profile.missedQuestions = merged;
}

/** Missed questions for a grade/subject, newest first. */
export function getMissedFor(profile, grade, subject) {
  if (!profile || !Array.isArray(profile.missedQuestions)) return [];
  return profile.missedQuestions
    .filter(m => m && m.grade === grade && m.subject === subject)
    .sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));
}

/** Count missed questions; omit grade/subject for total across all. */
export function countMissedFor(profile, grade, subject) {
  if (!profile || !Array.isArray(profile.missedQuestions)) return 0;
  return profile.missedQuestions.filter(m => {
    if (!m) return false;
    if (grade != null && m.grade !== grade) return false;
    if (subject != null && m.subject !== subject) return false;
    return true;
  }).length;
}

const SESSION_HISTORY_CAP = 30;

/** Append a completed session to profile history (newest first, capped). */
export function recordSession(profile, entry) {
  if (!profile || !entry) return;
  if (!Array.isArray(profile.sessionHistory)) profile.sessionHistory = [];
  profile.sessionHistory.unshift({
    at: entry.at || new Date().toISOString(),
    grade: entry.grade || null,
    subject: entry.subject || null,
    mode: entry.mode || 'learn',
    correctCount: entry.correctCount ?? 0,
    total: entry.total ?? 0,
    accuracy: entry.accuracy ?? 0,
    score: entry.score ?? null,
    starsEarned: entry.starsEarned ?? 0,
  });
  profile.sessionHistory = profile.sessionHistory.slice(0, SESSION_HISTORY_CAP);
}

/** Plain stats object for parent snapshot panel. */
export function getParentSnapshot(profile) {
  if (!profile) {
    return {
      name: '',
      grade: null,
      totalStars: 0,
      sessionsLast7Days: 0,
      avgAccuracyLast7Days: null,
      lastPlayed: null,
      aboveGradeSessionsLast7Days: 0,
      missedCount: 0,
    };
  }

  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const history = Array.isArray(profile.sessionHistory) ? profile.sessionHistory : [];
  const recent = history.filter(s => s && new Date(s.at).getTime() >= weekAgo);

  let avgAccuracyLast7Days = null;
  if (recent.length) {
    const sum = recent.reduce((n, s) => n + (Number(s.accuracy) || 0), 0);
    avgAccuracyLast7Days = Math.round(sum / recent.length);
  }

  const profileGrade = profile.grade || null;
  const aboveGradeSessionsLast7Days = recent.filter(s =>
    s.grade && profileGrade && aboveGradeLevels(profileGrade, s.grade) > 0
  ).length;

  const last = profile.lastPlayed || null;

  return {
    name: profile.name || '',
    grade: profileGrade,
    totalStars: profile.totalStars || 0,
    crestRank: null, // filled by app via ranks.js
    prestigeCount: profile.prestigeCount || 0,
    highestStarsEver: profile.highestStarsEver || profile.totalStars || 0,
    sessionsLast7Days: recent.length,
    avgAccuracyLast7Days,
    lastPlayed: last
      ? {
          grade: last.grade || null,
          subject: last.subject || null,
          mode: last.mode || null,
          at: last.at || null,
        }
      : null,
    aboveGradeSessionsLast7Days,
    missedCount: Array.isArray(profile.missedQuestions) ? profile.missedQuestions.length : 0,
  };
}

/** Index on the grade ladder (−1 if unknown). */
export function gradeIndex(gradeKey) {
  return GRADE_LADDER.indexOf(gradeKey);
}

/**
 * How many grade levels above the profile the content is.
 * e.g. profile prek + content grade1 → 1
 */
export function aboveGradeLevels(profileGrade, contentGrade) {
  const p = gradeIndex(profileGrade);
  const c = gradeIndex(contentGrade);
  if (p < 0 || c < 0) return 0;
  return Math.max(0, c - p);
}

/**
 * Apply above-grade bonus to a test score.
 * Returns { baseScore, bonusScore, finalScore, levels, multiplier }.
 */
export function applyAboveGradeScoreBonus(baseScore, profileGrade, contentGrade) {
  const rawLevels = aboveGradeLevels(profileGrade, contentGrade);
  const levels = Math.min(rawLevels, ABOVE_GRADE_BONUS_CAP_LEVELS);
  const multiplier = 1 + levels * ABOVE_GRADE_SCORE_BONUS_PER_LEVEL;
  const base = Math.max(0, Number(baseScore) || 0);
  const finalScore = Math.round(base * multiplier);
  return {
    baseScore: base,
    bonusScore: finalScore - base,
    finalScore,
    levels: rawLevels,
    cappedLevels: levels,
    multiplier,
  };
}

/** Extra stars for playing above grade (learning or test). */
export function aboveGradeStarBonus(profileGrade, contentGrade) {
  return aboveGradeLevels(profileGrade, contentGrade); // +1 star per level above
}

/**
 * Reset progress on a profile (keep identity: name, avatar, grade, id).
 * Clears stars, streaks, badges, personal high scores, recent questions, progress.
 */
export function resetProfileProgress(profile, { clearPrestige = false } = {}) {
  if (!profile) return profile;
  profile.totalStars = 0;
  profile.currentStreak = 0;
  profile.longestStreak = 0;
  profile.lastQuestDate = null;
  profile.dailyQuest = null;
  profile.badges = [];
  profile.highScores = {};
  profile.recentQuestions = {};
  profile.progress = {};
  profile.missedQuestions = [];
  profile.sessionHistory = [];
  profile.lastPlayed = null;
  profile.bibleBest = {};
  if (clearPrestige) {
    profile.prestigeCount = 0;
    profile.highestStarsEver = 0;
    profile.unlockedIds = [];
    profile.themeId = 'default';
    profile.frameId = 'none';
    profile.accessoryId = 'none';
    profile.seenCertDeans = false;
    profile.seenCertIds = [];
  }
  profile.resetAt = new Date().toISOString();
  return profile;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

/** Local calendar date YYYY-MM-DD (not UTC — kids play in the evening). */
export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function yesterdayKey(from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() - 1);
  return localDateKey(d);
}

/**
 * Refresh today's quest card and expire a missed streak (never locks the kid out).
 */
export function ensureDailyQuest(profile) {
  if (!profile) return null;
  const today = localDateKey();
  if (profile.lastQuestDate && profile.lastQuestDate !== today && profile.lastQuestDate !== yesterdayKey()) {
    profile.currentStreak = 0;
  }
  if (!profile.dailyQuest || profile.dailyQuest.date !== today) {
    profile.dailyQuest = {
      date: today,
      learnDone: false,
      practiceDone: false,
      bonusAwarded: false,
    };
  }
  return profile.dailyQuest;
}

/**
 * Record a completed Learn session toward the daily streak.
 * Returns { streak, justStarted, bonusReady }.
 */
export function markDailyLearnComplete(profile) {
  if (!profile) return { streak: 0, justStarted: false };
  const today = localDateKey();
  const quest = ensureDailyQuest(profile);
  const already = quest.learnDone;
  quest.learnDone = true;
  if (profile.lastQuestDate === today) {
    return { streak: profile.currentStreak || 0, justStarted: false };
  }
  if (profile.lastQuestDate === yesterdayKey()) {
    profile.currentStreak = (profile.currentStreak || 0) + 1;
  } else {
    profile.currentStreak = 1;
  }
  profile.lastQuestDate = today;
  profile.longestStreak = Math.max(profile.longestStreak || 0, profile.currentStreak);
  return { streak: profile.currentStreak, justStarted: !already };
}

export function markDailyPracticeComplete(profile) {
  if (!profile) return;
  const quest = ensureDailyQuest(profile);
  quest.practiceDone = true;
}

/** +2 climb stars once per day when Learn + Practice misses both done. */
export const DAILY_PRACTICE_BONUS = 2;

export function takeDailyPracticeBonus(profile) {
  const quest = ensureDailyQuest(profile);
  if (!quest || quest.bonusAwarded) return 0;
  if (!quest.learnDone || !quest.practiceDone) return 0;
  quest.bonusAwarded = true;
  return DAILY_PRACTICE_BONUS;
}

/**
 * Update a learner’s grade (e.g. after they promote a year).
 * Does NOT reset stars — call resetProfileProgress separately if desired.
 */
export function updateProfileGrade(profile, newGrade) {
  if (!profile) return profile;
  if (!GRADE_LADDER.includes(newGrade)) return profile;
  profile.grade = newGrade;
  profile.gradeUpdatedAt = new Date().toISOString();
  return profile;
}

/**
 * Return recent question IDs for a profile + grade/subject (may be empty).
 */
export function getRecentQuestionIds(profile, grade, subject) {
  if (!profile || !profile.recentQuestions) return [];
  const key = leaderboardKey(grade, subject);
  const list = profile.recentQuestions[key];
  return Array.isArray(list) ? list : [];
}

/**
 * Remember questions from a session so the next runs feel fresher.
 * Keeps the newest IDs up to `limit`.
 */
export function rememberQuestions(profile, grade, subject, questionIds, limit = 45) {
  if (!profile || !Array.isArray(questionIds) || questionIds.length === 0) return;
  if (!profile.recentQuestions) profile.recentQuestions = {};
  const key = leaderboardKey(grade, subject);
  const prev = Array.isArray(profile.recentQuestions[key])
    ? profile.recentQuestions[key]
    : [];
  // Newest session first, then older — drop duplicates keeping first (newest)
  const merged = [];
  const seen = new Set();
  for (const id of [...questionIds, ...prev]) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    merged.push(id);
    if (merged.length >= limit) break;
  }
  profile.recentQuestions[key] = merged;
}

/**
 * Leaderboard key for a grade + subject pair.
 */
export function leaderboardKey(grade, subject) {
  return `${grade}-${subject}`;
}

function sortBoardRows(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  return (a.totalTime || Infinity) - (b.totalTime || Infinity);
}

/** Lab / Master Tester rows stay in storage but never show on family boards. */
export function isHiddenLeaderboardEntry(state, entry) {
  if (!entry) return true;
  if (entry.name === 'Master Tester') return true;
  if (entry.name === 'Guest' && !entry.profileId) return true;
  const profiles = Array.isArray(state?.profiles) ? state.profiles : [];
  const profile = profiles.find(p => p && p.id === entry.profileId);
  return Boolean(profile?.isMaster);
}

function compactBoard(state, entries) {
  const visible = [];
  const hidden = [];
  for (const e of Array.isArray(entries) ? entries : []) {
    if (!e) continue;
    if (isHiddenLeaderboardEntry(state, e)) hidden.push(e);
    else visible.push(e);
  }
  visible.sort(sortBoardRows);
  hidden.sort(sortBoardRows);
  // Family Top 10 is 10 visible rows. Lab scores do not consume those slots.
  return [...visible.slice(0, LEADERBOARD_SIZE), ...hidden.slice(0, LEADERBOARD_SIZE)];
}

export function compactAllLeaderboards(state) {
  if (!state?.leaderboards || typeof state.leaderboards !== 'object') return state;
  for (const key of Object.keys(state.leaderboards)) {
    if (!Array.isArray(state.leaderboards[key])) continue;
    state.leaderboards[key] = compactBoard(state, state.leaderboards[key]);
  }
  return state;
}

/**
 * Record a test-mode score on the global board (all profiles) and on the profile.
 * Keeps the top LEADERBOARD_SIZE *visible* scores by points.
 * Returns { board, rank, isNewHigh, isPersonalBest } where rank is the family (visible) rank.
 */
export function recordHighScore(state, {
  grade,
  subject,
  profile,
  score,
  correctCount,
  total,
  accuracy,
  totalTime,
}) {
  const key = leaderboardKey(grade, subject);
  if (!state.leaderboards) state.leaderboards = {};

  const entry = {
    id: 'hs_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    profileId: profile ? profile.id : null,
    name: profile ? profile.name : 'Guest',
    avatar: profile ? profile.avatar : '⭐',
    profileGrade: profile ? profile.grade : null,
    contentGrade: grade,
    score: Number(score) || 0,
    correctCount: Number(correctCount) || 0,
    total: Number(total) || 0,
    accuracy: Number(accuracy) || 0,
    totalTime: Number(totalTime) || 0,
    date: new Date().toISOString(),
  };

  const board = Array.isArray(state.leaderboards[key])
    ? [...state.leaderboards[key]]
    : [];
  board.push(entry);
  state.leaderboards[key] = compactBoard(state, board);

  const hidden = isHiddenLeaderboardEntry(state, entry);
  const visible = collectTestBoard(state, { grade, subject });
  const rank = visible.findIndex(e => e.id === entry.id) + 1; // 0 if not on visible board
  const isNewHigh = !hidden && rank > 0;

  let isPersonalBest = false;
  if (profile) {
    if (!profile.highScores) profile.highScores = {};
    const prev = profile.highScores[key];
    if (!prev || entry.score > prev.score) {
      profile.highScores[key] = {
        score: entry.score,
        correctCount: entry.correctCount,
        total: entry.total,
        accuracy: entry.accuracy,
        date: entry.date,
      };
      isPersonalBest = true;
    }
  }

  return {
    board: state.leaderboards[key],
    entry,
    rank: isNewHigh ? rank : null,
    isNewHigh,
    isPersonalBest,
  };
}

/**
 * Get the current leaderboard for a grade/subject (may be empty).
 */
export function getLeaderboard(state, grade, subject) {
  const key = leaderboardKey(grade, subject);
  if (!state.leaderboards || !Array.isArray(state.leaderboards[key])) return [];
  return state.leaderboards[key];
}

/** Parse `"grade1-math"` / `"prek-reading"` into grade + subject. */
export function parseLeaderboardKey(key) {
  if (!key || typeof key !== 'string') return { grade: null, subject: null };
  const i = key.lastIndexOf('-');
  if (i <= 0 || i === key.length - 1) return { grade: key, subject: null };
  return { grade: key.slice(0, i), subject: key.slice(i + 1) };
}

/**
 * Read-only Top 10 for a grade. `subject` null/empty = all subjects merged.
 * `profileId` limits rows to one learner. Hidden lab rows are omitted.
 */
export function collectTestBoard(state, { grade, subject = null, profileId = null } = {}) {
  if (!state || !grade) return [];
  const subjects = subject ? [subject] : BOARD_SUBJECT_IDS;
  const rows = [];
  for (const sub of subjects) {
    const board = getLeaderboard(state, grade, sub);
    for (const entry of board) {
      if (!entry || isHiddenLeaderboardEntry(state, entry)) continue;
      if (profileId && entry.profileId !== profileId) continue;
      rows.push({
        ...entry,
        subject: sub,
        contentGrade: entry.contentGrade || grade,
      });
    }
  }
  rows.sort(sortBoardRows);
  return rows.slice(0, LEADERBOARD_SIZE);
}

/**
 * One personal-best row per grade+subject on this profile (Test only).
 * Used when a learner has Tested but is not on the family top 10.
 */
export function personalBestsFor(profile, { grade = null, subject = null } = {}) {
  if (!profile || !profile.highScores || typeof profile.highScores !== 'object') return [];
  const rows = [];
  for (const [key, rec] of Object.entries(profile.highScores)) {
    if (!rec || rec.score == null) continue;
    const parsed = parseLeaderboardKey(key);
    if (!parsed.subject || !BOARD_SUBJECT_IDS.includes(parsed.subject)) continue;
    if (grade && parsed.grade !== grade) continue;
    if (subject && parsed.subject !== subject) continue;
    rows.push({
      id: `pb_${profile.id}_${key}`,
      profileId: profile.id,
      name: profile.name,
      avatar: profile.avatar,
      score: Number(rec.score) || 0,
      correctCount: Number(rec.correctCount) || 0,
      total: Number(rec.total) || 0,
      accuracy: Number(rec.accuracy) || 0,
      totalTime: Number(rec.totalTime) || 0,
      date: rec.date || null,
      subject: parsed.subject,
      contentGrade: parsed.grade,
      fromPersonalBest: true,
    });
  }
  rows.sort(sortBoardRows);
  return rows;
}

/**
 * This-learner tab: board rows for this profile, plus personal bests for
 * grade+subject pairs that never made the family top 10.
 */
export function learnerTestBoard(state, profile, { grade, subject = null } = {}) {
  if (!profile) return [];
  const onBoard = collectTestBoard(state, { grade, subject, profileId: profile.id });
  const extra = [];
  for (const pb of personalBestsFor(profile, { grade, subject })) {
    const already = onBoard.some(e =>
      e.subject === pb.subject && (e.contentGrade || grade) === pb.contentGrade
    );
    if (!already) extra.push(pb);
  }
  const merged = [...onBoard, ...extra];
  merged.sort(sortBoardRows);
  return merged.slice(0, LEADERBOARD_SIZE);
}

export const BIBLE_LEVEL_IDS = ['kids', 'easy', 'medium', 'hard'];

/**
 * Best Bible Test score for one level. Not written to the school Top 10.
 * Higher score wins. Same score keeps the faster time.
 */
export function recordBibleBest(profile, level, {
  score,
  correctCount,
  total,
  accuracy,
  totalTime,
}) {
  if (!profile || !level) return { isPersonalBest: false, best: null, level };
  if (!profile.bibleBest || typeof profile.bibleBest !== 'object') profile.bibleBest = {};
  const entry = {
    score: Number(score) || 0,
    correctCount: Number(correctCount) || 0,
    total: Number(total) || 0,
    accuracy: Number(accuracy) || 0,
    totalTime: Number(totalTime) || 0,
    date: new Date().toISOString(),
  };
  const prev = profile.bibleBest[level];
  const prevScore = Number(prev?.score) || 0;
  const prevTime = Number(prev?.totalTime);
  const better = !prev
    || entry.score > prevScore
    || (entry.score === prevScore && entry.totalTime < (Number.isFinite(prevTime) ? prevTime : Infinity));
  if (better) profile.bibleBest[level] = entry;
  return { isPersonalBest: better, best: profile.bibleBest[level], level };
}

/** Highest Bible Test score across Kids, Easy, Medium, and Hard. */
export function bestBibleTestScore(profile) {
  if (!profile?.bibleBest) return null;
  let best = null;
  let level = null;
  for (const id of BIBLE_LEVEL_IDS) {
    const rec = profile.bibleBest[id];
    if (!rec || rec.score == null) continue;
    const time = Number(rec.totalTime);
    const bestTime = best ? Number(best.totalTime) : Infinity;
    if (
      !best
      || rec.score > best.score
      || (rec.score === best.score && time < (Number.isFinite(bestTime) ? bestTime : Infinity))
    ) {
      best = rec;
      level = id;
    }
  }
  return best ? { ...best, level } : null;
}

/** Highest Test personal best for the home chip. */
export function bestPersonalTestScore(profile) {
  const all = personalBestsFor(profile, {});
  return all[0] || null;
}

export function getOrdinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

export function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return m > 0 ? `${m}:${s.toString().padStart(2, '0')}` : `${s}s`;
}

export function awardStars(profile, amount) {
  // Legacy helper — prefer applyStarGain from ranks.js in app flow.
  profile.totalStars = (profile.totalStars || 0) + amount;
  profile.highestStarsEver = Math.max(profile.highestStarsEver || 0, profile.totalStars);
  return amount;
}