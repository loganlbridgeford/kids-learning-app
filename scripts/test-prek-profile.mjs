#!/usr/bin/env node

const memory = new Map();
globalThis.localStorage = {
  getItem(key) {
    return memory.has(key) ? memory.get(key) : null;
  },
  setItem(key, value) {
    memory.set(key, String(value));
  },
  removeItem(key) {
    memory.delete(key);
  },
};

const {
  createProfile,
  getMissedFor,
  getRecentQuestionIds,
  loadState,
  rememberMissedQuestions,
  rememberQuestions,
  saveState,
} = await import('../js/utils.js');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const profile = createProfile('Ada', '🦁', 'prek');
profile.progress = { 'prek-math': { correct: 4, total: 10 } };
rememberQuestions(profile, 'prek', 'math', ['prek-math-009', 'prek-math-001']);
rememberMissedQuestions(profile, [{
  id: 'prek-math-009',
  question: 'What is 5 − 5?',
  selected: '5',
  correct: '0',
  fact: '5 minus 5 is 0.',
  grade: 'prek',
  subject: 'math',
}]);

const saved = {
  profiles: [profile],
  activeProfileId: profile.id,
  leaderboards: { 'prek-math': [] },
  lastPlayed: {
    [profile.id]: { grade: 'prek', subject: 'math', mode: 'learn', category: 'all', at: '2026-10-01T00:00:00.000Z' },
  },
  familyNightBoard: [],
  settings: { soundEnabled: false, largeText: false },
};
saveState(saved);

const loaded = loadState();
const kid = loaded.profiles.find((item) => item.id === profile.id);
assert(kid, 'saved profile is in the loaded state');
assert(kid.grade === 'prek', 'saved prek grade still loads');
assert(kid.grade !== 'kindergarten', 'load does not rename the stored grade id');
assert(kid.progress['prek-math'].correct === 4, 'prek progress still loads');
assert(kid.progress['prek-math'].total === 10, 'prek progress total still loads');
assert(
  getRecentQuestionIds(kid, 'prek', 'math').includes('prek-math-009'),
  'prek recent questions still load',
);
assert(getMissedFor(kid, 'prek', 'math')[0].id === 'prek-math-009', 'prek misses still load');
assert(getMissedFor(kid, 'prek', 'math')[0].grade === 'prek', 'missed item keeps grade prek');
assert(loaded.lastPlayed[profile.id].grade === 'prek', 'prek last played still loads');
assert(loaded.activeProfileId === profile.id, 'active profile id still loads');

console.log('prek profile load test PASSED');
