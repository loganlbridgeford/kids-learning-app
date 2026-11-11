// Learning Quest – Shared Quiz Engine (Learning + Test modes)

import { shuffle } from './utils.js';
import { normalizeTier } from './content-policy.js';

/** Learning is a short practice set. Test stays a longer mixed round. */
export const LEARN_QUESTION_COUNT = 10;
export const TEST_QUESTION_COUNT = 15;
export const SESSION_QUESTION_COUNT = TEST_QUESTION_COUNT;

/** How many recent question IDs to remember per grade/subject (anti-repeat) */
export const RECENT_MEMORY_SIZE = 45;

/**
 * Light prior-grade blend only (K↔1, 1↔2, 2↔3).
 * 2/15 ≈ 13% — not a preschool warmup at the start of every session.
 */
export const SESSION_FOUNDATION_TARGET = 2;

/** Grade 3+ and grade 2 start on medium so the first items are not K-easy. */
export function startingDifficultyForGrade(gradeKey) {
  const g = String(gradeKey || '');
  if (g === 'prek' || g === 'grade1' || g === 'bible-kids' || g === 'bible-easy') return 1;
  if (g === 'bible-hard') return 3;
  return 2;
}

const EXACT_MATCH_RE = /capital letter|capitalized|lowercase|uppercase|capital letters|needs a capital|should be capitalized|uses capital|correct capitalization/i;

export function answerClosingPeriod(answer) {
  const text = String(answer ?? '').trim();
  if (/[.?!]$/.test(text)) return '';
  return '.';
}

/**
 * Compare a learner's choice to the marked answer.
 * Most items are case-insensitive (Triangle === triangle).
 * Capitalization items (Monday vs monday, a vs A) must match exactly.
 */
export function answersMatch(selected, correct, question = null) {
  if (selected == null || correct == null) return false;
  const a = String(selected).trim();
  const b = String(correct).trim();
  if (!a || !b) return false;
  const q = question && typeof question === 'object' ? question : null;
  const text = q ? String(q.question || '') : (typeof question === 'string' ? question : '');
  const exact = q?.match === 'exact' || EXACT_MATCH_RE.test(text);
  if (exact) return a === b;
  return a.toLowerCase() === b.toLowerCase();
}

/**
 * Expected question shape (from JSON files):
 * {
 *   id: string,
 *   question: string,
 *   type: 'multiple' | 'input' | 'truefalse',
 *   options?: string[],
 *   correct: string,
 *   fact?: string,
 *   difficulty?: number,  // 1 easy · 2 medium · 3 challenge
 *   image?: string
 * }
 */

function normalizeDifficulty(q) {
  const d = Number(q?.difficulty);
  if (d === 2 || d === 3) return d;
  return 1;
}

/** Stem + id index, once per bank array. Safe because session code does not mutate questions. */
const bankMeta = new WeakMap();

function metaForBank(bank) {
  let meta = bankMeta.get(bank);
  if (meta) return meta;
  const byId = new Map();
  const stemById = new Map();
  for (const q of bank) {
    if (!q || q.id == null || byId.has(q.id)) continue;
    byId.set(q.id, q);
    stemById.set(q.id, questionStem(q));
  }
  meta = { byId, stemById };
  bankMeta.set(bank, meta);
  return meta;
}

/** Normalize question text for near-duplicate detection (ignores "Set 2" style labels). */
export function questionStem(q) {
  const text = typeof q === 'string' ? q : (q?.question || '');
  return String(text)
    .toLowerCase()
    .replace(/\(\s*set\s*\d+\s*\)/gi, ' ')
    .replace(/\(\s*practice\s*\d+\s*\)/gi, ' ')
    .replace(/\(\s*review\s*\)/gi, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function answerIsExact(question) {
  return question?.match === 'exact' || EXACT_MATCH_RE.test(String(question?.question || ''));
}

function normalizeAnswerText(value, exact) {
  const text = String(value ?? '').trim().replace(/\s+/g, ' ');
  if (!text) return '';
  return exact ? text : text.toLowerCase();
}

/**
 * Session key for a correct answer.
 * Case-insensitive except capitalization items, where "M" and "m" are different answers.
 */
export function correctAnswerKey(question) {
  if (!question || question.correct == null) return '';
  const exact = answerIsExact(question);
  const text = normalizeAnswerText(question.correct, exact);
  return text && exact ? `exact:${text}` : text;
}

/** Session key for the full choice list. Order does not matter. Empty for typed answers. */
export function choiceSetKey(question) {
  if (!question || !Array.isArray(question.options) || question.options.length === 0) return '';
  const exact = answerIsExact(question);
  return question.options
    .map(option => normalizeAnswerText(option, exact))
    .filter(Boolean)
    .sort()
    .join('\u0001');
}

function sessionUseFor(bank, usedIds) {
  const { stemById, byId } = metaForBank(bank);
  const usedStems = new Set();
  const usedCorrect = new Set();
  const usedChoices = new Set();
  for (const id of usedIds) {
    const stem = stemById.get(id);
    if (stem) usedStems.add(stem);
    const q = byId.get(id);
    if (!q) continue;
    const correct = correctAnswerKey(q);
    if (correct) usedCorrect.add(correct);
    const choices = choiceSetKey(q);
    if (choices) usedChoices.add(choices);
  }
  return { stemById, usedStems, usedCorrect, usedChoices };
}

/** Keep questions that still satisfy the key set. If none do, keep the pool (graceful reuse). */
function preferUnusedKey(pool, usedKeys, keyFn) {
  if (!usedKeys || usedKeys.size === 0) return pool;
  const fresh = [];
  for (const q of pool) {
    const key = keyFn(q);
    if (!key || !usedKeys.has(key)) fresh.push(q);
  }
  return fresh.length > 0 ? fresh : pool;
}

/**
 * Pick one question near the target difficulty, preferring items not in recentIds.
 * Optionally prefer foundation vs on-level tier (light grade-to-grade overlap).
 * Never repeats an id already in usedIds.
 * Also prefers a correct-answer string, then a full choice set, not yet used in this
 * session. Repeats one of those only when every remaining question would repeat it.
 */
export function pickAdaptiveQuestion(bank, {
  targetDifficulty = 1,
  usedIds = new Set(),
  recentIds = [],
  preferTier = null, // 'foundation' | 'onlevel' | null
} = {}) {
  if (!Array.isArray(bank) || bank.length === 0) return null;

  const used = usedIds instanceof Set ? usedIds : new Set(usedIds);
  const recent = new Set(recentIds);
  const { stemById, usedStems, usedCorrect, usedChoices } = sessionUseFor(bank, used);
  // Block exact id reuse AND near-duplicate wording (e.g. old "Set 2" clones)
  const available = bank.filter(q => {
    if (!q || q.id == null || used.has(q.id)) return false;
    const s = stemById.get(q.id);
    if (s && usedStems.has(s)) return false;
    return true;
  });
  if (available.length === 0) return null;

  // Uniqueness before recency / tier / difficulty, so a repeated "George Washington"
  // is not chosen while any other unused answer is still in the bank.
  let pool = preferUnusedKey(available, usedCorrect, correctAnswerKey);
  pool = preferUnusedKey(pool, usedChoices, choiceSetKey);

  const fresh = pool.filter(q => !recent.has(q.id));
  pool = fresh.length > 0 ? fresh : pool;

  // Light tier preference (foundation early, on-level later) — fall back if empty
  if (preferTier) {
    const tiered = pool.filter(q => normalizeTier(q) === preferTier);
    if (tiered.length > 0) pool = tiered;
  }

  const target = Math.min(3, Math.max(1, Math.round(targetDifficulty)));

  // Prefer exact difficulty, then nearest, with a little randomness inside each band
  const byDistance = new Map();
  for (const q of pool) {
    const dist = Math.abs(normalizeDifficulty(q) - target);
    if (!byDistance.has(dist)) byDistance.set(dist, []);
    byDistance.get(dist).push(q);
  }
  const bestDist = Math.min(...byDistance.keys());
  const candidates = shuffle(byDistance.get(bestDist));
  return candidates[0] || null;
}

/**
 * Pre-build a session list (non-adaptive fallback): mix of difficulties,
 * avoiding recent IDs when possible.
 */
export function pickSessionQuestions(bank, count = SESSION_QUESTION_COUNT, recentIds = []) {
  if (!Array.isArray(bank) || bank.length === 0) return [];

  const recent = new Set(recentIds);
  const used = new Set();
  const picked = [];
  const limit = Math.min(count, bank.length);
  // Mild ramp: a couple of easier items, then mostly on-level / challenge
  const plan = [];
  for (let i = 0; i < count; i++) {
    if (i < 2) plan.push(1);
    else if (i < 9) plan.push(2);
    else plan.push(3);
  }

  for (const target of plan) {
    if (picked.length >= limit) break;
    const q = pickAdaptiveQuestion(bank, {
      targetDifficulty: target,
      usedIds: used,
      recentIds: [...recent],
    });
    if (!q) break;
    used.add(q.id);
    picked.push(q);
  }

  // Stem clones (same wording, new id) are skipped above. Backfill those only when
  // the session is still short, still preferring a new correct answer and choice set.
  if (picked.length < limit) {
    const { usedCorrect, usedChoices } = sessionUseFor(bank, used);
    const rest = shuffle(bank).filter(q => q && q.id != null && !used.has(q.id));
    const penalty = (q) => {
      let score = 0;
      const correct = correctAnswerKey(q);
      if (correct && usedCorrect.has(correct)) score += 2;
      const choices = choiceSetKey(q);
      if (choices && usedChoices.has(choices)) score += 1;
      return score;
    };
    while (picked.length < limit && rest.length > 0) {
      let best = 0;
      let bestScore = penalty(rest[0]);
      for (let i = 1; i < rest.length; i++) {
        const score = penalty(rest[i]);
        if (score < bestScore) {
          best = i;
          bestScore = score;
        }
      }
      const q = rest.splice(best, 1)[0];
      used.add(q.id);
      const correct = correctAnswerKey(q);
      if (correct) usedCorrect.add(correct);
      const choices = choiceSetKey(q);
      if (choices) usedChoices.add(choices);
      picked.push(q);
    }
  }

  return picked;
}

export class QuizEngine {
  /**
   * @param {object} opts
   * @param {Array} [opts.questions] fixed list (legacy / non-adaptive)
   * @param {Array} [opts.bank] full question bank (adaptive)
   * @param {boolean} [opts.adaptive=true] pick next Q from bank by difficulty
   * @param {number} [opts.sessionCount=15]
   * @param {string[]} [opts.recentIds] avoid these if possible
   * @param {string[]} [opts.preferMissedIds] seed session with these ids first
   * @param {boolean} [opts.missedOnly] if true, session is ONLY those misses (no fill to 15)
   * @param {'learn'|'test'} [opts.mode]
   */
  constructor({
    questions = [],
    bank = null,
    adaptive = true,
    sessionCount = SESSION_QUESTION_COUNT,
    recentIds = [],
    preferMissedIds = [],
    missedOnly = false,
    mode = 'learn',
    gradeKey = null,
    onQuestion = () => {},
    onAnswer = () => {},
    onComplete = () => {},
    timeLimitPerQuestion = 20000,
  }) {
    this.mode = mode;
    this.gradeKey = gradeKey;
    this.onQuestion = onQuestion;
    this.onAnswer = onAnswer;
    this.onComplete = onComplete;
    this.timeLimit = timeLimitPerQuestion;
    this.missedOnly = !!missedOnly;

    this.preferMissedIds = Array.isArray(preferMissedIds) ? [...preferMissedIds] : [];

    // Missed-only practice: fixed list of just those questions — never pad to 15
    if (this.missedOnly && this.preferMissedIds.length && Array.isArray(bank)) {
      const picked = [];
      const seen = new Set();
      const { byId } = metaForBank(bank);
      for (const id of this.preferMissedIds) {
        const q = byId.get(id);
        if (!q || seen.has(q.id)) continue;
        seen.add(q.id);
        picked.push(q);
      }
      this.adaptive = false;
      this.bank = null;
      this.sessionCount = picked.length;
      this.recentIds = [];
      this.questions = shuffle(picked);
    } else {
      this.adaptive = adaptive && Array.isArray(bank) && bank.length > 0;
      this.bank = this.adaptive ? bank : null;
      this.sessionCount = sessionCount;
      this.recentIds = Array.isArray(recentIds) ? recentIds : [];
      // Fixed path: pre-sampled list. Adaptive path: filled as we go.
      this.questions = this.adaptive
        ? []
        : shuffle([...(questions || [])]);
    }

    this.usedIds = new Set();
    this.targetDifficulty = startingDifficultyForGrade(this.gradeKey);
    this.correctStreak = 0;
    this.foundationUsed = 0;

    this.index = 0;
    this.score = 0;
    this.correctCount = 0;
    this.answers = [];
    this.startTime = null;
    this.questionStart = null;
    this.timerId = null;
    this.currentQuestion = null;
    this.answerLocked = false;
    this.phase = 'idle';
  }

  start() {
    this.index = 0;
    this.score = 0;
    this.correctCount = 0;
    this.answers = [];
    this.usedIds = new Set();
    this.targetDifficulty = startingDifficultyForGrade(this.gradeKey);
    this.correctStreak = 0;
    this.foundationUsed = 0;
    this.usedStems = new Set();
    this.startTime = Date.now();
    this.answerLocked = false;
    this.phase = 'idle';
    if (this.adaptive) this.questions = [];
    this.seedPreferMissedQuestions();
    this.next();
  }

  /** Pre-fill session with saved misses still present in the bank. */
  seedPreferMissedQuestions() {
    if (!this.adaptive || !this.bank?.length || !this.preferMissedIds.length) return;

    const { byId } = metaForBank(this.bank);
    for (const id of this.preferMissedIds) {
      if (this.questions.length >= this.totalPlanned()) break;
      const q = byId.get(id);
      if (!q || this.usedIds.has(q.id)) continue;
      const stem = questionStem(q);
      if (stem && this.usedStems.has(stem)) continue;

      this.usedIds.add(q.id);
      this.usedStems.add(stem);
      if (normalizeTier(q) === 'foundation') this.foundationUsed += 1;
      this.questions.push(q);
    }
  }

  totalPlanned() {
    if (this.adaptive) {
      return Math.min(this.sessionCount, this.bank?.length || this.sessionCount);
    }
    return this.questions.length;
  }

  selectNextQuestion() {
    if (this.questions[this.index]) {
      return this.questions[this.index];
    }
    if (!this.adaptive) {
      return this.questions[this.index] || null;
    }
    if (this.questions.length >= this.totalPlanned()) return null;

    // At most two prior-grade review items, and only in the first two slots
    const wantFoundation =
      this.foundationUsed < SESSION_FOUNDATION_TARGET &&
      this.questions.length < SESSION_FOUNDATION_TARGET;
    const preferTier = wantFoundation ? 'foundation' : 'onlevel';

    const q = pickAdaptiveQuestion(this.bank, {
      targetDifficulty: this.targetDifficulty,
      usedIds: this.usedIds,
      recentIds: this.recentIds,
      preferTier,
    });
    if (!q) return null;

    if (normalizeTier(q) === 'foundation') this.foundationUsed += 1;
    this.usedIds.add(q.id);
    this.usedStems.add(questionStem(q));
    this.questions.push(q);
    return q;
  }

  next() {
    if (this.phase === 'showing') return;
    if (this.index >= this.totalPlanned()) {
      this.finish();
      return;
    }

    const q = this.selectNextQuestion();
    if (!q) {
      this.finish();
      return;
    }

    this.phase = 'showing';
    this.answerLocked = false;
    this.currentQuestion = q;
    this.questionStart = Date.now();

    this.onQuestion({
      question: q,
      index: this.index,
      total: this.totalPlanned(),
      mode: this.mode,
      difficulty: normalizeDifficulty(q),
      targetDifficulty: this.targetDifficulty,
    });

    if (this.phase !== 'showing') return;

    if (this.mode === 'test' && this.timeLimit > 0) {
      clearTimeout(this.timerId);
      this.timerId = setTimeout(() => {
        this.submit(null);
      }, this.timeLimit);
    }
  }

  holdForAccess() {
    if (this.phase !== 'showing') return;
    clearTimeout(this.timerId);
    this.timerId = null;
    this.phase = 'held';
  }

  releaseHold() {
    if (this.phase !== 'held') return;
    this.phase = 'showing';
    this.questionStart = Date.now();
    if (this.mode === 'test' && this.timeLimit > 0) {
      clearTimeout(this.timerId);
      this.timerId = setTimeout(() => {
        this.submit(null);
      }, this.timeLimit);
    }
  }

  adjustDifficulty(isCorrect) {
    if (isCorrect) {
      this.correctStreak += 1;
      // Two correct in a row → step up (keeps early wins from spiking too fast)
      if (this.correctStreak >= 2) {
        this.targetDifficulty = Math.min(3, this.targetDifficulty + 1);
        this.correctStreak = 0;
      }
    } else {
      this.correctStreak = 0;
      this.targetDifficulty = Math.max(1, this.targetDifficulty - 1);
    }
  }

  submit(selectedAnswer) {
    if (this.phase !== 'showing' || this.answerLocked) return;
    this.phase = 'answered';
    this.answerLocked = true;
    clearTimeout(this.timerId);

    const q = this.currentQuestion;
    if (!q) return;

    const elapsed = Date.now() - this.questionStart;
    const isCorrect = selectedAnswer !== null && answersMatch(selectedAnswer, q.correct, q);

    const difficulty = normalizeDifficulty(q);
    let points = 0;
    if (isCorrect) {
      this.correctCount += 1;
      points = 100;
      // Harder questions are worth a bit more in test/game mode
      if (this.mode === 'test') {
        const speedBonus = Math.max(0, Math.floor((this.timeLimit - elapsed) / 200));
        const difficultyBonus = (difficulty - 1) * 25;
        points += speedBonus + difficultyBonus;
      }
      this.score += points;
    }

    this.adjustDifficulty(isCorrect);

    this.answers.push({
      id: q.id,
      correct: isCorrect,
      selected: selectedAnswer,
      elapsed,
      points,
      difficulty,
    });

    this.onAnswer({
      question: q,
      isCorrect,
      selected: selectedAnswer,
      fact: q.fact || null,
      points,
      elapsed,
      score: this.score,
      difficulty,
      targetDifficulty: this.targetDifficulty,
    });

    this.index += 1;
  }

  abort() {
    clearTimeout(this.timerId);
    this.timerId = null;
    this.phase = 'done';
    this.answerLocked = true;
    this.currentQuestion = null;
  }

  finish() {
    clearTimeout(this.timerId);
    this.phase = 'done';
    const totalTime = Date.now() - this.startTime;
    const total = this.questions.length;

    this.onComplete({
      score: this.score,
      correctCount: this.correctCount,
      total,
      accuracy: total ? Math.round((this.correctCount / total) * 100) : 0,
      totalTime,
      answers: this.answers,
      mode: this.mode,
      questionIds: this.questions.map(q => q.id),
    });
  }

  getProgress() {
    const total = this.totalPlanned();
    return {
      current: this.index + 1,
      total,
      percent: total ? Math.round((this.index / total) * 100) : 0,
    };
  }
}

const questionLoads = new Map();

async function loadQuestionBank(key, url, warnLabel) {
  const pending = questionLoads.get(key);
  if (pending) return pending;
  const job = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      if (!list.length) questionLoads.delete(key);
      return list;
    } catch (e) {
      questionLoads.delete(key);
      console.warn(warnLabel, e);
      return [];
    }
  })();
  questionLoads.set(key, job);
  return job;
}

export function loadQuestions(grade, subject) {
  return loadQuestionBank(
    `grade:${grade}/${subject}`,
    `data/${grade}/${subject}.json`,
    `No questions yet for ${grade}/${subject}`
  );
}

/** Bible Trivia banks live beside the grade folders, not inside one. */
export function loadBibleQuestions(level) {
  return loadQuestionBank(
    `bible:${level}`,
    `data/bible/${level}.json`,
    `No Bible questions for ${level}`
  );
}
