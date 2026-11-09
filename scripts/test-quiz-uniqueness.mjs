#!/usr/bin/env node
/** One quiz session should not repeat a question or a correct answer — run: node scripts/test-quiz-uniqueness.mjs */
import { readFileSync } from 'node:fs';
import {
  QuizEngine,
  answersMatch,
  choiceSetKey,
  correctAnswerKey,
  pickAdaptiveQuestion,
  pickSessionQuestions,
} from '../js/quiz-engine.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function item(partial) {
  return {
    type: 'multiple',
    difficulty: 2,
    tier: 'onlevel',
    options: [partial.correct, 'nope', 'no', 'nah'],
    ...partial,
  };
}

function keysOf(questions, keyFn) {
  return questions.map(keyFn).filter(Boolean);
}

function assertUnique(values, msg) {
  assert(new Set(values).size === values.length, msg);
}

assert(correctAnswerKey({ correct: ' George   Washington ' }) === 'george washington', 'answer key folds case and space');
assert(
  correctAnswerKey({ correct: 'M', match: 'exact', question: 'Which is uppercase?' })
    !== correctAnswerKey({ correct: 'm', match: 'exact', question: 'Which is lowercase?' }),
  'capitalization answers stay distinct'
);

const washington = [
  item({ id: 'pres', question: 'Who was the first President?', correct: 'George Washington', difficulty: 1 }),
  item({ id: 'father', question: 'Who is often called Father of Our Country?', correct: 'George Washington', difficulty: 1 }),
  item({ id: 'again', question: 'First President?', correct: 'george washington', difficulty: 1 }),
  item({ id: 'paris', question: 'What is the capital of France?', correct: 'Paris', difficulty: 3 }),
  item({ id: 'juneau', question: 'What is the capital of Alaska?', correct: 'Juneau', difficulty: 2 }),
  item({ id: 'nile', question: 'Which river is the longest in Africa?', correct: 'Nile', difficulty: 2 }),
];

const first = pickAdaptiveQuestion(washington, { targetDifficulty: 1, usedIds: new Set() });
assert(first && correctAnswerKey(first) === 'george washington', 'easy band may still pick Washington once');
const second = pickAdaptiveQuestion(washington, {
  targetDifficulty: 1,
  usedIds: new Set([first.id]),
});
assert(second && correctAnswerKey(second) !== 'george washington', 'skip a repeated correct answer even when it is the target difficulty');
assert(second.id === 'juneau' || second.id === 'nile', 'among fresh answers, stay near the target difficulty');

const session = pickSessionQuestions(washington, 4, []);
assert(session.length === 4, 'session stays full when other answers exist');
assertUnique(session.map(q => q.id), 'session question ids are unique');
assertUnique(keysOf(session, correctAnswerKey), 'session correct answers are unique');
assert(session.filter(q => correctAnswerKey(q) === 'george washington').length === 1, 'Washington once');

const onlyFours = [
  item({ id: 'a', question: 'What is 1 + 3?', correct: '4', difficulty: 1 }),
  item({ id: 'b', question: 'What is 2 + 2?', correct: '4', difficulty: 1 }),
  item({ id: 'c', question: 'What is 6 - 2?', correct: '4', difficulty: 1 }),
];
const fours = pickSessionQuestions(onlyFours, 3, []);
assert(fours.length === 3, 'tiny bank still fills the session');
assertUnique(fours.map(q => q.id), 'fallback still does not repeat a question id');

const founders = ['George Washington', 'John Adams', 'Thomas Jefferson', 'Benjamin Franklin'];
const choiceBank = [
  { id: 'p1', question: 'Who was the first President?', type: 'multiple', options: founders, correct: 'George Washington', difficulty: 2, tier: 'onlevel' },
  { id: 'p2', question: 'Who was the main author of the Declaration?', type: 'multiple', options: founders, correct: 'Thomas Jefferson', difficulty: 2, tier: 'onlevel' },
  item({ id: 'u1', question: 'Which ocean is on the east coast of the United States?', correct: 'Atlantic', difficulty: 2 }),
  item({ id: 'u2', question: 'Which planet is the largest?', correct: 'Jupiter', difficulty: 2 }),
  item({ id: 'u3', question: 'How many continents are there?', correct: '7', difficulty: 2 }),
];
const choices = pickSessionQuestions(choiceBank, 4, []);
assertUnique(keysOf(choices, choiceSetKey), 'identical choice sets are not reused when others exist');
assertUnique(keysOf(choices, correctAnswerKey), 'choice-set pass still keeps correct answers unique');

const hard = item({ id: 'hard', question: 'What is 12 × 12?', correct: '144', difficulty: 3 });
const easy = item({ id: 'easy', question: 'What is 1 + 1?', correct: '2', difficulty: 1 });
const pickedHard = pickAdaptiveQuestion([hard, easy], { targetDifficulty: 3, usedIds: new Set() });
assert(pickedHard.id === 'hard', 'fresh answers still follow the target difficulty');

function playSession(bank, sessionCount, extra = {}) {
  const engine = new QuizEngine({
    bank,
    adaptive: true,
    sessionCount,
    mode: 'test',
    gradeKey: 'grade4',
    timeLimitPerQuestion: 0,
    onQuestion() {},
    onAnswer() {},
    onComplete() {},
    ...extra,
  });
  engine.start();
  let guard = 0;
  while (engine.phase !== 'done' && guard < sessionCount + 5) {
    engine.submit(engine.currentQuestion ? engine.currentQuestion.correct : null);
    engine.next();
    guard += 1;
  }
  assert(engine.phase === 'done', 'engine finished');
  return engine.questions;
}

const played = playSession(washington, 4);
assert(played.length === 4, 'adaptive session length');
assertUnique(played.map(q => q.id), 'adaptive ids');
assertUnique(keysOf(played, correctAnswerKey), 'adaptive correct answers');

const misses = playSession(washington, 4, { preferMissedIds: ['pres', 'father'] });
assert(misses[0].id === 'pres' && misses[1].id === 'father', 'saved misses stay in the session even when they share an answer');
assertUnique(keysOf(misses.slice(2), correctAnswerKey), 'later picks avoid that shared answer');
assert(!misses.slice(2).some(q => correctAnswerKey(q) === 'george washington'), 'Washington is not dealt again after the misses');

function bankSessions(file, count) {
  const bank = JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
  for (let i = 0; i < 20; i++) {
    const questions = playSession(bank, count);
    assert(questions.length === Math.min(count, bank.length), `${file} session length`);
    assertUnique(questions.map(q => q.id), `${file} repeated a question id`);
    const correct = keysOf(questions, correctAnswerKey);
    assertUnique(correct, `${file} repeated a correct answer`);
  }
  return bank;
}

bankSessions('../data/grade4/history.json', 15);
bankSessions('../data/grade1/math.json', 15);
bankSessions('../data/prek/math.json', 15);

const grade4 = JSON.parse(readFileSync(new URL('../data/grade4/history.json', import.meta.url), 'utf8'));
for (let i = 0; i < 20; i++) {
  const deck = pickSessionQuestions(grade4, 10, []);
  assert(deck.length === 10, 'family-night sized deck');
  assertUnique(deck.map(q => q.id), 'family deck ids');
  assertUnique(keysOf(deck, correctAnswerKey), 'family deck correct answers');
  assertUnique(keysOf(deck, choiceSetKey), 'family deck choice sets');
}

const grade4English = JSON.parse(readFileSync(new URL('../data/grade4/english.json', import.meta.url), 'utf8'));
const parkSentence = grade4English.find(q => q.id === 'g4-eng-022');
assert(parkSentence, 'g4-eng-022 is in the grade 4 english bank');
const parkHits = (parkSentence.options || []).filter(opt => answersMatch(opt, parkSentence.correct, parkSentence));
assert(parkHits.length === 1, `g4-eng-022 has one choice that grades correct, got ${JSON.stringify(parkHits)}`);
assert(parkHits[0] === 'We went to the park.', 'g4-eng-022 grades only the complete sentence');
assert(
  !(parkSentence.options || []).some(opt => opt === 'A letter' || opt === 'A number'),
  'g4-eng-022 choices are sentences',
);

const GRADE4_NAMES = ['maya', 'hana', 'nina', 'rosa', 'ivy', 'vera', 'owen', 'noah', 'eli', 'jon', 'luis', 'seth', 'ana', 'mia', 'leo', 'sam', 'tess', 'cole', 'ruth', 'ben', 'ada', 'nico', 'priya', 'omar', 'lila', 'wes', 'june'];
const PASSAGE_BOILER = [
  'the passage gives you that information',
  'those lines contain the information you need',
  'the information sits in the passage itself',
  'a reader can find the information in these lines',
  'stay with these lines',
  'keep your eyes on this passage',
  'this passage is the whole text',
  'nothing outside these lines matters',
];

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function rationalKey(raw) {
  const text = String(raw).trim().replace(/−/g, '-').replace(/,/g, '');
  const mixed = text.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  const frac = text.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
  let n;
  let d;
  if (mixed) {
    d = Number(mixed[3]);
    if (!d) return 'zero-denominator';
    const whole = Number(mixed[1]);
    const sign = whole < 0 ? -1 : 1;
    n = sign * (Math.abs(whole) * d + Number(mixed[2]));
  } else if (frac) {
    d = Number(frac[2]);
    if (!d) return 'zero-denominator';
    n = Number(frac[1]);
  } else if (/^-?\d+(\.\d+)?$/.test(text)) {
    const neg = text.startsWith('-');
    const [whole, fracPart = ''] = text.replace('-', '').split('.');
    d = 10 ** fracPart.length;
    n = Number(whole) * d + (fracPart ? Number(fracPart) : 0);
    if (neg) n = -n;
  } else {
    return '';
  }
  const g = gcd(n, d);
  return `${n / g}/${d / g}`;
}

function passageCore(question) {
  let text = String(question.question || '').toLowerCase();
  let cut = text.length;
  for (const phrase of PASSAGE_BOILER) {
    const at = text.indexOf(phrase);
    if (at >= 0 && at < cut) cut = at;
  }
  text = text.slice(0, cut);
  for (const name of GRADE4_NAMES) {
    text = text.replace(new RegExp(`\\b${name}\\b`, 'g'), 'name');
  }
  return text.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function grade4BankProblems() {
  const problems = [];
  const subjects = ['english', 'math', 'reading', 'science', 'history'];
  const readingCores = new Map();
  for (const subject of subjects) {
    const bank = JSON.parse(readFileSync(new URL(`../data/grade4/${subject}.json`, import.meta.url), 'utf8'));
    for (const question of bank) {
      const options = question.options || [];
      const hits = options.filter(option => answersMatch(option, question.correct, question));
      if (hits.length !== 1) {
        problems.push(`${question.id} grades ${hits.length} choices: ${JSON.stringify(hits)}`);
      }
      const amounts = new Map();
      for (const option of options) {
        if (/\/\s*0\b/.test(String(option))) problems.push(`${question.id} has a zero denominator: ${option}`);
        const key = rationalKey(option);
        if (!key) continue;
        if (!amounts.has(key)) amounts.set(key, []);
        amounts.get(key).push(option);
      }
      for (const [key, group] of amounts) {
        if (group.length > 1) problems.push(`${question.id} repeats the amount ${key}: ${JSON.stringify(group)}`);
      }
      if (/^which is an uppercase letter\??$/i.test(String(question.question || '').trim())) {
        const capitals = options.filter(option => /^[A-Z]$/.test(option));
        if (capitals.length !== 1) problems.push(`${question.id} has ${capitals.length} uppercase letters: ${JSON.stringify(capitals)}`);
      }
      if (subject === 'reading') {
        const core = passageCore(question);
        if (core.length >= 40) {
          if (!readingCores.has(core)) readingCores.set(core, []);
          readingCores.get(core).push(question.id);
        }
      }
    }
  }
  for (const [core, ids] of readingCores) {
    if (ids.length > 1) problems.push(`reading passage repeats on ${ids.join(', ')}: ${core.slice(0, 80)}`);
  }
  const history = JSON.parse(readFileSync(new URL('../data/grade4/history.json', import.meta.url), 'utf8'));
  const diffusion = history.find(question => question.id === 'g4-hist-032');
  const diffusionHits = (diffusion?.options || []).filter(option => /ideas moving|spread of ideas/i.test(option));
  if (diffusionHits.length !== 1) {
    problems.push(`g4-hist-032 has ${diffusionHits.length} diffusion definitions: ${JSON.stringify(diffusionHits)}`);
  }
  return problems;
}

const GRADE4_WORDING = [
  { subject: 'english', id: 'g4-eng-013', need: 'cannot tell who or what it means', ban: 'can replace' },
  { subject: 'english', id: 'g4-eng-025', need: 'One dog uses is', ban: 'who or what the sentence is about' },
  { subject: 'english', id: 'g4-eng-128', need: 'More than one dog uses are', ban: 'who or what the sentence is about' },
  { subject: 'english', id: 'g4-eng-030', need: 'Courage is an idea', ban: 'freedom' },
  { subject: 'english', id: 'g4-eng-093', need: 'violin is a thing you can see', ban: 'freedom' },
  { subject: 'english', id: 'g4-eng-110', need: 'Played tells what already happened', ban: 'state of being' },
  { subject: 'english', id: 'grade4-english-spelling-015', need: 'short i in ship', ban: 'say its name' },
  { subject: 'english', id: 'grade4-english-spelling-032', need: 'short i in ship', ban: 'say its name' },
  { subject: 'english', id: 'grade4-english-parts-039', need: 'the noun is dog', ban: 'follow the word the' },
  { subject: 'english', id: 'grade4-english-parts-041', need: 'the noun is teacher', ban: 'follow the word the' },
  { subject: 'english', id: 'grade4-english-parts-043', need: 'the noun is river', ban: 'follow the word the' },
  { subject: 'english', id: 'grade4-english-parts-045', need: 'the noun is apple', ban: 'follow the word the' },
  { subject: 'english', id: 'grade4-english-parts-047', need: 'the noun is farmer', ban: 'follow the word the' },
  { subject: 'english', id: 'grade4-english-parts-049', need: 'the noun is bird', ban: 'follow the word the' },
  { subject: 'science', id: 'g4-sci-016', need: 'Most conifers stay green', ban: 'They are evergreen' },
  { subject: 'science', id: 'g4-sci-027', need: 'Rusting and burning', ban: 'melting and freezing' },
  { subject: 'science', id: 'g4-sci-031', need: 'Stop working in water', ban: 'Work underwater' },
  { subject: 'science', id: 'g4-sci-110', need: "the moon's gravity is weaker", ban: 'bigger the planet' },
  { subject: 'science', id: 'g4-sci-135', need: 'largest hot desert', ban: 'hottest' },
  { subject: 'science', id: 'g4-sci-139', need: 'Which gas do plants release', ban: 'Gas plants release' },
  { subject: 'history', id: 'g4-hist-075', need: 'Stores do not close', ban: 'Stores does not' },
  { subject: 'history', id: 'g4-hist-104', need: 'traveled on to the Pacific', ban: 'Mississippi to the Pacific' },
];

function grade4WordingProblems() {
  const banks = new Map();
  const problems = [];
  for (const rule of GRADE4_WORDING) {
    if (!banks.has(rule.subject)) {
      banks.set(rule.subject, JSON.parse(readFileSync(new URL(`../data/grade4/${rule.subject}.json`, import.meta.url), 'utf8')));
    }
    const question = banks.get(rule.subject).find(item => item.id === rule.id);
    if (!question) {
      problems.push(`${rule.id} is missing`);
      continue;
    }
    const blob = JSON.stringify(question);
    if (!blob.includes(rule.need)) problems.push(`${rule.id} is missing "${rule.need}"`);
    if (blob.includes(rule.ban)) problems.push(`${rule.id} still says "${rule.ban}"`);
  }
  return problems;
}

const grade4Problems = grade4BankProblems();
assert(grade4Problems.length === 0, `grade 4 bank problems:\n${grade4Problems.join('\n')}`);
const grade4Wording = grade4WordingProblems();
assert(grade4Wording.length === 0, `grade 4 wording problems:\n${grade4Wording.join('\n')}`);

console.log('quiz session uniqueness tests PASSED');
