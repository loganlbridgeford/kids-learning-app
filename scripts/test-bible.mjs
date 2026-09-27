#!/usr/bin/env node
/** Bible Trivia helpers — run: node scripts/test-bible.mjs */
import {
  recordBibleBest,
  bestBibleTestScore,
  bestPersonalTestScore,
  collectTestBoard,
  personalBestsFor,
} from '../js/utils.js';
import { speakBibleReference, textForSpeech } from '../js/speech-utils.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(
  speakBibleReference('Genesis 6:14-22') === 'Jen uh sis chapter 6, verses 14 to 22. ESV.',
  'verse range',
);
assert(
  speakBibleReference('John 3:16') === 'John chapter 3, verse 16. ESV.',
  'single verse',
);
assert(
  speakBibleReference('1 Samuel 17:49') === 'First Samuel chapter 17, verse 49. ESV.',
  'numbered book',
);
assert(
  speakBibleReference('Genesis 6-9').includes('chapters 6 to 9'),
  'chapter range',
);
assert(
  textForSpeech('Melchizedek met Abram', { bibleContext: true }).includes('Mel kiz uh deck'),
  'bible name',
);
assert(
  textForSpeech('1861-1865 and the 3/5 Compromise') === '1861-1865 and the 3/5 Compromise',
  'history ranges stay literal',
);
assert(
  textForSpeech('12/3', { mathContext: true }).includes('divided by'),
  'math slash',
);
assert(
  textForSpeech('8-3', { mathContext: true }).includes('minus'),
  'math hyphen',
);

const profile = {
  id: 'p1',
  name: 'Ada',
  avatar: '🦁',
  grade: 'grade2',
  highScores: {
    'grade2-math': { score: 500, correctCount: 10, total: 15, accuracy: 66, totalTime: 40 },
    'bible-hard': { score: 99999, correctCount: 15, total: 15, accuracy: 100, totalTime: 1 },
  },
  bibleBest: {},
};
const first = recordBibleBest(profile, 'kids', {
  score: 800, correctCount: 12, total: 15, accuracy: 80, totalTime: 90,
});
assert(first.isPersonalBest === true, 'first bible score is a best');
const lower = recordBibleBest(profile, 'kids', {
  score: 100, correctCount: 2, total: 15, accuracy: 10, totalTime: 10,
});
assert(lower.isPersonalBest === false, 'lower bible score does not replace');
assert(profile.bibleBest.kids.score === 800, 'kids best stays 800');
recordBibleBest(profile, 'hard', {
  score: 1200, correctCount: 14, total: 15, accuracy: 93, totalTime: 70,
});
const best = bestBibleTestScore(profile);
assert(best.score === 1200 && best.level === 'hard', 'best bible level is hard');

const state = { profiles: [profile], leaderboards: {} };
assert(collectTestBoard(state, { grade: 'grade2', subject: null }).length === 0, 'no school board from bible storage');
const personal = personalBestsFor(profile, {});
assert(personal.length === 1 && personal[0].subject === 'math', 'bible key ignored on school personal bests');
assert(bestPersonalTestScore(profile).score === 500, 'home chip ignores a bible-shaped high score');

console.log('bible helpers ok');
