#!/usr/bin/env node
/** Top 10 board helpers — run: node scripts/test-top10.mjs */
import {
  APP_VERSION,
  LEADERBOARD_SIZE,
  BOARD_SUBJECT_IDS,
  parseLeaderboardKey,
  isHiddenLeaderboardEntry,
  collectTestBoard,
  personalBestsFor,
  learnerTestBoard,
  bestPersonalTestScore,
  recordHighScore,
  compactAllLeaderboards,
} from '../js/utils.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(APP_VERSION === '4.7.0', 'APP_VERSION is 4.7.0');
assert(LEADERBOARD_SIZE === 10, 'board size 10');
assert(BOARD_SUBJECT_IDS.join(',') === 'math,reading,english,science,history', 'All-subject order');

assert(parseLeaderboardKey('prek-math').grade === 'prek', 'prek grade');
assert(parseLeaderboardKey('prek-math').subject === 'math', 'prek subject');
assert(parseLeaderboardKey('grade1-reading').grade === 'grade1', 'grade1 key');
assert(parseLeaderboardKey('grade1-reading').subject === 'reading', 'reading subject');

const lincoln = {
  id: 'p_lin',
  name: 'Lincoln',
  avatar: '🦁',
  grade: 'prek',
  isMaster: false,
  highScores: {
    'prek-math': { score: 900, correctCount: 12, total: 15, accuracy: 80, date: '2026-08-01' },
    'grade1-math': { score: 1400, correctCount: 14, total: 15, accuracy: 93, date: '2026-08-02' },
  },
};
const mabel = {
  id: 'p_mab',
  name: 'Mabel',
  avatar: '🦊',
  grade: 'prek',
  isMaster: false,
  highScores: {
    'prek-math': { score: 1200, correctCount: 13, total: 15, accuracy: 87, date: '2026-08-03' },
  },
};
const lab = {
  id: 'p_lab',
  name: 'Master Tester',
  avatar: '🧪',
  grade: 'grade3',
  isMaster: true,
  highScores: {
    'prek-math': { score: 9999, correctCount: 15, total: 15, accuracy: 100, date: '2026-08-04' },
  },
};

const state = {
  profiles: [lincoln, mabel, lab],
  leaderboards: {
    'prek-math': [
      { id: 'hs_lab', profileId: 'p_lab', name: 'Master Tester', avatar: '🧪', score: 9999, totalTime: 10, date: '2026-08-04' },
      { id: 'hs_mab', profileId: 'p_mab', name: 'Mabel', avatar: '🦊', score: 1200, totalTime: 40, date: '2026-08-03' },
      { id: 'hs_lin', profileId: 'p_lin', name: 'Lincoln', avatar: '🦁', score: 900, totalTime: 50, date: '2026-08-01' },
    ],
    'prek-reading': [
      { id: 'hs_read', profileId: 'p_lin', name: 'Lincoln', avatar: '🦁', score: 1100, totalTime: 30, date: '2026-08-05' },
    ],
  },
};

assert(isHiddenLeaderboardEntry(state, state.leaderboards['prek-math'][0]) === true, 'lab row hidden');
assert(isHiddenLeaderboardEntry(state, state.leaderboards['prek-math'][1]) === false, 'family row shown');

const deviceMath = collectTestBoard(state, { grade: 'prek', subject: 'math' });
assert(deviceMath.length === 2, 'lab filtered from math board');
assert(deviceMath[0].name === 'Mabel', 'math #1 is Mabel');
assert(deviceMath.every(r => r.name !== 'Master Tester'), 'no Master Tester on device math');

const deviceAll = collectTestBoard(state, { grade: 'prek', subject: null });
assert(deviceAll.length === 3, 'All merges math + reading, still no lab');
assert(deviceAll[0].score === 1200, 'All #1 is 1200 math');
assert(deviceAll.some(r => r.subject === 'reading' && r.score === 1100), 'reading row in All');

const lincolnOnly = collectTestBoard(state, { grade: 'prek', subject: null, profileId: 'p_lin' });
assert(lincolnOnly.every(r => r.profileId === 'p_lin'), 'device filter by profile');
assert(lincolnOnly.length === 2, 'Lincoln has math + reading on device');

const best = bestPersonalTestScore(lincoln);
assert(best.score === 1400, 'home chip uses all-time best including above-grade');
assert(best.subject === 'math', 'best subject math');
assert(best.contentGrade === 'grade1', 'best content grade is grade1');

const lincolnTab = learnerTestBoard(state, lincoln, { grade: 'prek', subject: null });
assert(lincolnTab.some(r => r.score === 900), 'learner tab includes on-board math');
assert(lincolnTab.some(r => r.score === 1100), 'learner tab includes on-board reading');
assert(!lincolnTab.some(r => r.score === 1400 && r.contentGrade === 'grade1'), 'grade1 PB stays off prek tab');

const lincolnGrade1 = learnerTestBoard(state, lincoln, { grade: 'grade1', subject: 'math' });
assert(lincolnGrade1.length === 1, 'grade1 tab falls back to highScores');
assert(lincolnGrade1[0].fromPersonalBest === true, 'fallback marked personal best');
assert(lincolnGrade1[0].score === 1400, 'fallback score 1400');

const empty = learnerTestBoard(state, mabel, { grade: 'grade6', subject: null });
assert(empty.length === 0, 'no scores at unused grade');

const pbs = personalBestsFor(lincoln, { grade: 'prek' });
assert(pbs.length === 1, 'prek personal bests only prek keys');
assert(pbs[0].score === 900, 'prek PB is 900');

// recordHighScore still writes lab rows; display helpers hide them
const guestState = { profiles: [lab], leaderboards: {} };
recordHighScore(guestState, {
  grade: 'prek',
  subject: 'science',
  profile: lab,
  score: 50,
  correctCount: 1,
  total: 15,
  accuracy: 7,
  totalTime: 20,
});
assert(guestState.leaderboards['prek-science'].length === 1, 'lab score still stored');
assert(collectTestBoard(guestState, { grade: 'prek', subject: 'science' }).length === 0, 'lab score not displayed');

compactAllLeaderboards(state);
assert(collectTestBoard(state, { grade: 'prek', subject: 'math' })[0].name === 'Mabel', 'compact keeps family #1');

const posted = recordHighScore(state, {
  grade: 'prek',
  subject: 'math',
  profile: lincoln,
  score: 1300,
  correctCount: 14,
  total: 15,
  accuracy: 93,
  totalTime: 35,
});
assert(posted.rank === 1, 'badge rank is visible #1 even when a lab 9999 sits in storage');
assert(posted.isNewHigh === true, 'family post is a visible high');
assert(collectTestBoard(state, { grade: 'prek', subject: 'math' })[0].id === posted.entry.id, 'table #1 matches badge');

const labPost = recordHighScore(state, {
  grade: 'prek',
  subject: 'math',
  profile: lab,
  score: 50000,
  correctCount: 15,
  total: 15,
  accuracy: 100,
  totalTime: 5,
});
assert(labPost.isNewHigh === false, 'lab does not get a family new-high badge');
assert(collectTestBoard(state, { grade: 'prek', subject: 'math' })[0].id === posted.entry.id, 'family #1 unchanged after lab post');

const slotState = { profiles: [lincoln, lab], leaderboards: {} };
for (let i = 0; i < 10; i += 1) {
  recordHighScore(slotState, {
    grade: 'prek',
    subject: 'english',
    profile: lincoln,
    score: 100 + i,
    correctCount: 10,
    total: 15,
    accuracy: 67,
    totalTime: 40 + i,
  });
}
recordHighScore(slotState, {
  grade: 'prek',
  subject: 'english',
  profile: lab,
  score: 9999,
  correctCount: 15,
  total: 15,
  accuracy: 100,
  totalTime: 1,
});
assert(collectTestBoard(slotState, { grade: 'prek', subject: 'english' }).length === 10, 'lab does not steal a family Top 10 slot');

const noProfile = { profiles: [lincoln], leaderboards: {} };
recordHighScore(noProfile, {
  grade: 'prek',
  subject: 'history',
  profile: null,
  score: 10,
  correctCount: 1,
  total: 15,
  accuracy: 7,
  totalTime: 20,
});
assert(collectTestBoard(noProfile, { grade: 'prek', subject: 'history' }).length === 0, 'Guest rows stay off the family board');

console.log('top10 board helpers PASSED');
