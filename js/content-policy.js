/**
 * Learning Quest – Grade content blend policy
 *
 * Goal: each grade mostly teaches on-level material, but keeps a *light*
 * foundation overlap from the previous grade so 2→3, 3→4, 4→5 feel connected
 * without feeling like a repeat of last year.
 *
 * Bank sizes follow typical test-bank depth by grade (Math & History):
 *   K: mastery/repetition · 1st: foundational · 2nd: jump · 3rd: first deep "testable" year
 *
 * Bank mix within each subject:
 *   - FOUNDATION_SHARE ≈ 12%  (one prior grade only: K↔1, 1↔2, 2↔3)
 *   - ONLEVEL_SHARE    ≈ 88%  (new grade-level skills)
 *   - Grades 3–6 must not carry preschool/K stems
 *
 * Session behavior (15 questions sampled from the full bank):
 *   - At most two foundation items, only at the start
 *   - Grade 2+ sessions start at medium difficulty
 *   - Adaptive difficulty still ramps with success
 */

/** Share of each bank that should be prior-grade foundation */
export const FOUNDATION_SHARE = 0.12;

/** Share that should be true on-level work */
export const ONLEVEL_SHARE = 0.80;

/**
 * Target bank sizes by grade × subject (midpoints of recommended test-bank ranges).
 * Other subjects (science, english, reading) use DEFAULT_BANK_SIZE until specialized.
 */
export const BANK_SIZE_TARGETS = {
  prek:    { math: 75,  history: 55,  science: 75, english: 75, reading: 75 },
  grade1:  { math: 90,  history: 65,  science: 80, english: 80, reading: 80 },
  grade2:  { math: 120, history: 90,  science: 100, english: 100, reading: 100 },
  grade3:  { math: 165, history: 135, science: 120, english: 120, reading: 120 },
  grade4:  { math: 175, history: 150, science: 140, english: 140, reading: 140 },
  grade5:  { math: 200, history: 165, science: 160, english: 160, reading: 160 },
  grade6:  { math: 200, history: 165, science: 160, english: 160, reading: 160 },
};

/** Fallback when a subject has no explicit target */
export const DEFAULT_BANK_SIZE = 75;

export function targetBankSize(gradeKey, subject) {
  const row = BANK_SIZE_TARGETS[gradeKey];
  if (!row) return DEFAULT_BANK_SIZE;
  return row[subject] ?? DEFAULT_BANK_SIZE;
}

export function foundationCountFor(size) {
  return Math.max(0, Math.round(size * FOUNDATION_SHARE));
}

export function onlevelCountFor(size) {
  const f = foundationCountFor(size);
  return Math.max(0, size - f);
}

/** @deprecated use targetBankSize — kept for older call sites */
export const BANK_SIZE = DEFAULT_BANK_SIZE;
export const FOUNDATION_COUNT = foundationCountFor(DEFAULT_BANK_SIZE);
export const ONLEVEL_COUNT = onlevelCountFor(DEFAULT_BANK_SIZE);

/**
 * Grade ladder used for foundation → on-level blending.
 * prek has no prior grade (100% on-level for that band).
 */
export const GRADE_LADDER = ['prek', 'grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'];

export function previousGrade(gradeKey) {
  const i = GRADE_LADDER.indexOf(gradeKey);
  if (i <= 0) return null;
  return GRADE_LADDER[i - 1];
}

/**
 * Question tier:
 *  - foundation: review from previous grade (light overlap)
 *  - onlevel: current grade skills
 */
export function normalizeTier(question) {
  const t = String(question?.tier || '').toLowerCase();
  if (t === 'foundation' || t === 'review') return 'foundation';
  return 'onlevel';
}
