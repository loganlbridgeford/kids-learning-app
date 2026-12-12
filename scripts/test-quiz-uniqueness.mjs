#!/usr/bin/env node
/** One quiz session should not repeat a question or a correct answer — run: node scripts/test-quiz-uniqueness.mjs */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
  { subject: 'english', id: 'g4-eng-025', need: 'The word dog means one, so the verb is is', ban: 'who or what the sentence is about' },
  { subject: 'english', id: 'g4-eng-128', need: 'The word dogs means more than one, so the verb is are', ban: 'who or what the sentence is about' },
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
  { subject: 'science', id: 'g4-sci-031', need: 'Repel only in water', ban: 'Work underwater' },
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

const GRADE4_JOKE_CHOICES = new Set([
  'a sports team',
  'a weather report',
  'a grocery list',
  'how to cook',
  'to do homework',
  'to make music',
  'to build roads',
  'to bake cookies',
  'to practice soccer',
]);
const GRADE4_READING_STOCK = [
  'The passage gives you that information.',
  'Those lines contain the information you need.',
  'The information sits in the passage itself.',
  'A reader can find the information in these lines.',
  'The information in the passage supports this answer.',
  'This answer comes from the information in the passage.',
];

function grade4NightlyProblems() {
  const problems = [];
  const banks = new Map();
  for (const subject of ['english', 'math', 'reading', 'science', 'history']) {
    const bank = JSON.parse(readFileSync(new URL(`../data/grade4/${subject}.json`, import.meta.url), 'utf8'));
    banks.set(subject, bank);
    for (const question of bank) {
      const blob = JSON.stringify(question);
      if (/indigenous peoples/i.test(blob)) problems.push(`${question.id} says Indigenous peoples`);
      if (/millions of years/i.test(blob)) problems.push(`${question.id} says millions of years`);
      for (const option of question.options || []) {
        if (GRADE4_JOKE_CHOICES.has(String(option).trim().toLowerCase())) {
          problems.push(`${question.id} has a joke choice: ${option}`);
        }
      }
      if (subject === 'reading') {
        for (const phrase of GRADE4_READING_STOCK) {
          if (blob.includes(phrase)) problems.push(`${question.id} has stock wording: ${phrase}`);
        }
      }
      if (subject === 'science' && String(question.correct).trim().toLowerCase() === 'god') {
        problems.push(`${question.id} keys God`);
      }
    }
  }
  const tall = banks.get('english').find(question => question.id === 'g4-eng-059');
  if (tall && /most tall/i.test(tall.fact)) problems.push('g4-eng-059 fact says most tall');
  const conjunction = banks.get('english').find(question => question.id === 'g4-eng-021');
  const conjunctionAgain = banks.get('english').find(question => question.id === 'g4-eng-068');
  if (
    conjunction &&
    conjunctionAgain &&
    conjunction.correct === conjunctionAgain.correct &&
    /conjunction/i.test(conjunction.question) &&
    /conjunction/i.test(conjunctionAgain.question)
  ) {
    problems.push('g4-eng-068 repeats the conjunction question g4-eng-021');
  }
  const relative = banks.get('english').find(question => question.id === 'g4-eng-132');
  if (relative && !/relative pronoun/i.test(relative.fact)) {
    problems.push('g4-eng-132 fact does not explain a relative pronoun');
  }
  const puppy = banks.get('reading').find(question => question.id === 'g4-read-044');
  if (puppy && /into the yard/i.test(puppy.question) && /\bout\b/i.test(puppy.question)) {
    problems.push('g4-read-044 asks what let the puppy out after the passage says the puppy ran into the yard');
  }
  const igneous = banks.get('science').find(question => question.id === 'g4-sci-088');
  if (igneous) {
    const wind = (igneous.options || []).filter(option => /wind/i.test(option));
    if (wind.length > 1) problems.push(`g4-sci-088 repeats wind choices: ${wind.join(', ')}`);
  }
  const water = banks.get('science').find(question => question.id === 'g4-sci-027');
  if (water && (water.options || []).some(option => /photosynthesis|moonlight/i.test(option))) {
    problems.push('g4-sci-027 has a choice that is not a list of earth processes');
  }
  const mayflower = banks.get('history').find(question => question.id === 'g4-hist-001');
  if (mayflower && /settled at Plymouth and signed/i.test(mayflower.fact)) {
    problems.push('g4-hist-001 says the Pilgrims settled at Plymouth and signed the Compact');
  }
  const veterans = banks.get('history').find(question => question.id === 'g4-hist-121');
  if (veterans && !/living and dead/i.test(veterans.fact)) {
    problems.push('g4-hist-121 fact does not say Veterans Day honors the living and the dead');
  }
  const right = banks.get('history').find(question => question.id === 'g4-hist-128');
  if (right && (right.options || []).some(option => /rainy day|shoe type/i.test(option))) {
    problems.push('g4-hist-128 has a choice that is not a civic idea');
  }
  const speech = banks.get('history').find(question => question.id === 'g4-hist-139');
  if (speech && /respectfully/i.test(speech.correct)) {
    problems.push('g4-hist-139 keys a manners rule for freedom of speech');
  }
  const stripes = banks.get('history').find(question => question.id === 'g4-hist-053');
  const stripesAgain = banks.get('history').find(question => question.id === 'g4-hist-145');
  if (
    stripes &&
    stripesAgain &&
    /stripe/i.test(stripes.question) &&
    /stripe/i.test(stripesAgain.question) &&
    /colon/i.test(stripes.correct) &&
    /colon/i.test(stripesAgain.correct)
  ) {
    problems.push('g4-hist-145 repeats what the flag stripes stand for');
  }
  const harbor = banks.get('history').find(question => question.id === 'grade4-history-world-010');
  const harborAgain = banks.get('history').find(question => question.id === 'g4-hist-143');
  if (harbor && harborAgain && harbor.correct === 'Pearl Harbor' && harborAgain.correct === 'Pearl Harbor') {
    problems.push('g4-hist-143 repeats the Pearl Harbor answer');
  }
  const coast = banks.get('history').find(question => question.id === 'g4-hist-150');
  if (coast) {
    const names = new Set((coast.options || []).map(option => String(option).toLowerCase()));
    if (names.has('the west coast') && names.has('the pacific coast')) {
      problems.push('g4-hist-150 lists the West Coast twice');
    }
  }
  return problems;
}

const grade4Nightly = grade4NightlyProblems();
assert(grade4Nightly.length === 0, `grade 4 nightly problems:\n${grade4Nightly.join('\n')}`);

function grade3Questions() {
  const dir = new URL('../data/grade3/', import.meta.url);
  const questions = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.json')) continue;
    const bank = JSON.parse(readFileSync(new URL(name, dir), 'utf8'));
    for (const question of bank) questions.push(question);
  }
  return questions;
}

function gradedChoices(question) {
  return question.options.filter((option) => answersMatch(option, question.correct, question));
}

const grade3 = grade3Questions();
const byId = new Map(grade3.map((question) => [question.id, question]));
const grade3Failures = [];
function expectGrade3(condition, message) {
  if (!condition) grade3Failures.push(message);
}
for (const question of grade3) {
  if (!Array.isArray(question.options) || question.options.length === 0) continue;
  const hits = gradedChoices(question);
  expectGrade3(
    hits.length === 1,
    `${question.id} grades ${hits.length} choices as correct: ${hits.join(' | ')}`,
  );
}

function questionById(id) {
  const question = byId.get(id);
  expectGrade3(question, `${id} is missing`);
  return question;
}

const picture = questionById('grade3-english-spelling-014');
expectGrade3(picture && !/say its name/i.test(picture.fact), 'picture fact teaches a magic-e rule the word does not follow');
const color = questionById('grade3-english-spelling-037');
expectGrade3(color && !/consonants around/i.test(color.fact), 'color fact treats the second o as a consonant');
const mantle = questionById('g3-sci-019');
expectGrade3(mantle && !/rock and magma/i.test(`${mantle.question} ${mantle.fact}`), 'mantle is taught as rock and magma');
const leaves = questionById('g3-sci-027');
expectGrade3(leaves && !/decay/i.test(`${leaves.correct} ${leaves.fact}`), 'autumn leaf color is taught as decay');
const cycle = questionById('g3-sci-108');
expectGrade3(cycle && !/water cycle includes/i.test(cycle.question), 'water-cycle stem uses includes');
expectGrade3(
  cycle && !cycle.options.some((option) => option.trim().toLowerCase() === 'melting and freezing'),
  'melting and freezing is still a bare true choice',
);
const conjunction = questionById('g3-eng-065');
expectGrade3(conjunction && !/is the conjunction/i.test(conjunction.fact), 'conjunction fact calls the definition the conjunction');
const adjective = questionById('g3-eng-005');
expectGrade3(adjective && !adjective.options.includes('The'), 'The is still an adjective choice beside bright');
const jamestown = questionById('g3-hist-010');
expectGrade3(jamestown && /Native American/i.test(jamestown.question), 'Jamestown stem still fits John Smith');
const colonies = questionById('g3-hist-129');
expectGrade3(colonies && !colonies.options.some((option) => /does not changed/i.test(option)), 'broken colony choice remains');
const loyalists = questionById('g3-hist-097');
expectGrade3(
  loyalists && loyalists.options.filter((option) => /forty-niner/i.test(option)).length <= 1,
  'forty-niner choices are duplicated',
);
const purchase = questionById('g3-hist-101');
expectGrade3(purchase && !/Mississippi to the Pacific/i.test(purchase.fact), 'Louisiana Purchase is stretched to the Pacific');
const vote = questionById('g3-hist-119');
expectGrade3(vote && /women/i.test(vote.fact) && /vote/i.test(vote.fact), '19th Amendment fact never says who could vote');
const compare = questionById('g3-read-051');
expectGrade3(compare && !/alike or different/i.test(compare.fact), 'compare fact also means contrast');
const gravity = questionById('g3-sci-033');
expectGrade3(gravity && !/always pulls toward Earth/i.test(gravity.fact), 'gravity fact says the pull is always toward Earth');
const henry = questionById('g3-hist-021');
expectGrade3(henry && !henry.options.includes('John Adams'), 'John Adams is still a statesman choice beside Patrick Henry');
const battery = questionById('g3-hist-080');
expectGrade3(
  battery
    && battery.correct === 'Thomas Edison'
    && /rechargeable/i.test(battery.question)
    && !/light bulb/i.test(`${battery.question} ${battery.fact}`)
    && !/inventor of the battery/i.test(battery.question),
  'Edison battery stem still credits him with inventing the battery and the light bulb',
);
expectGrade3(
  battery
    && /Alessandro Volta made the first battery/i.test(battery.fact)
    && /Thomas Edison later built a better, rechargeable one/i.test(battery.fact),
  'Edison battery fact does not say Volta made the first battery and Edison later built a rechargeable one',
);
assert(grade3Failures.length === 0, grade3Failures.join('\n'));

const checkBackwardRe = /Check backward:\s*(\d+)\s+minus\s+(\d+)\s+(?:returns|is)\s+(\d+)/gi;
const additionRe = /(\d+)\s*(?:\+|plus)\s*(\d+)/i;
const checkByAddingRe = /Check by adding:\s*(\d+)\s+plus\s+(\d+)\s+returns\s+(\d+)/gi;
const subtractionRe = /(\d+)\s*[−-]\s*(\d+)/;
const checkBySplittingRe = /Check by splitting it back:\s*(\d+)\s+divided by\s+(\d+)\s+returns\s+(\d+)/gi;
const multiplicationRe = /(\d+)\s*(?:×|times)\s*(\d+)/i;
const checkByMultiplyingRe = /Check by multiplying:\s*(\d+)\s+times\s+(\d+)\s+returns\s+(\d+)/gi;
const divisionRe = /(\d+)\s*(?:÷|divided by)\s*(\d+)/i;

function walkJson(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) files.push(...walkJson(full));
    else if (name.endsWith('.json')) files.push(full);
  }
  return files;
}

function firstNumbers(text, expression) {
  const match = expression.exec(text || '');
  if (!match) return null;
  return [Number(match[1]), Number(match[2])];
}

function additionInverseHolds(left, right, minuend, subtrahend, difference) {
  const sum = left + right;
  if (minuend !== sum || minuend - subtrahend !== difference) return false;
  const recoversTheOther = (subtrahend === left && difference === right)
    || (subtrahend === right && difference === left);
  if (!recoversTheOther) return false;
  if (left === 0 || right === 0) return subtrahend === 0 && difference === sum;
  return true;
}

const inverseFailures = [];
let checkBackwardCount = 0;
const dataDir = fileURLToPath(new URL('../data/', import.meta.url));
const repoRoot = fileURLToPath(new URL('..', import.meta.url));
for (const file of walkJson(dataDir)) {
  const bank = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(bank)) continue;
  const rel = path.relative(repoRoot, file);
  for (const question of bank) {
    const fact = typeof question.fact === 'string' ? question.fact : '';
    const stem = typeof question.question === 'string' ? question.question : '';
    for (const match of fact.matchAll(checkBackwardRe)) {
      checkBackwardCount += 1;
      const minuend = Number(match[1]);
      const subtrahend = Number(match[2]);
      const difference = Number(match[3]);
      const addends = firstNumbers(stem, additionRe) || firstNumbers(fact, additionRe);
      const holds = addends
        && additionInverseHolds(addends[0], addends[1], minuend, subtrahend, difference);
      if (!holds) {
        const shown = addends ? `${addends[0]} + ${addends[1]}` : stem;
        inverseFailures.push(
          `${question.id} ${rel}: Check backward ${minuend} minus ${subtrahend} returns ${difference} is not the inverse of ${shown}`,
        );
      }
    }
    for (const match of fact.matchAll(checkByAddingRe)) {
      const left = Number(match[1]);
      const right = Number(match[2]);
      const total = Number(match[3]);
      const parts = firstNumbers(stem, subtractionRe);
      const holds = parts
        && left + right === total
        && total === parts[0]
        && ((left === parts[1] && right === parts[0] - parts[1])
          || (right === parts[1] && left === parts[0] - parts[1]));
      if (!holds) {
        inverseFailures.push(`${question.id} ${rel}: Check by adding ${left} plus ${right} returns ${total} does not restore ${stem}`);
      }
    }
    for (const match of fact.matchAll(checkBySplittingRe)) {
      const dividend = Number(match[1]);
      const divisor = Number(match[2]);
      const quotient = Number(match[3]);
      const factors = firstNumbers(stem, multiplicationRe);
      const holds = factors
        && divisor !== 0
        && dividend === factors[0] * factors[1]
        && dividend % divisor === 0
        && dividend / divisor === quotient
        && ((divisor === factors[1] && quotient === factors[0])
          || (divisor === factors[0] && quotient === factors[1]));
      if (!holds) {
        inverseFailures.push(`${question.id} ${rel}: Check by splitting ${dividend} divided by ${divisor} returns ${quotient} does not undo ${stem}`);
      }
    }
    for (const match of fact.matchAll(checkByMultiplyingRe)) {
      const left = Number(match[1]);
      const right = Number(match[2]);
      const product = Number(match[3]);
      const parts = firstNumbers(stem, divisionRe);
      const holds = parts
        && parts[1] !== 0
        && left * right === product
        && product === parts[0]
        && ((left === parts[1] && right === parts[0] / parts[1])
          || (right === parts[1] && left === parts[0] / parts[1]));
      if (!holds) {
        inverseFailures.push(`${question.id} ${rel}: Check by multiplying ${left} times ${right} returns ${product} does not undo ${stem}`);
      }
    }
  }
}
assert(checkBackwardCount > 0, 'no Check backward sentences were parsed');
assert(inverseFailures.length === 0, inverseFailures.join('\n'));

function loadGrade1() {
  const dir = new URL('../data/grade1/', import.meta.url);
  const rows = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.json')) continue;
    const subject = name.replace(/\.json$/, '');
    const bank = JSON.parse(readFileSync(new URL(name, dir), 'utf8'));
    for (const question of bank) rows.push({ subject, question });
  }
  return rows;
}

function grade1Problems(rows) {
  const problems = [];
  const byId = new Map(rows.map((row) => [row.question.id, row.question]));
  for (const { subject, question } of rows) {
    const options = question.options || [];
    const hits = options.filter((option) => answersMatch(option, question.correct, question));
    if (hits.length !== 1) {
      problems.push(`${question.id} grades ${hits.length} choices: ${hits.join(' | ')}`);
    }
    const fact = String(question.fact || '');
    const why = String(question.wrongFact || '');
    if (/[!?][.]/.test(fact) || /[!?][.]/.test(why)) {
      problems.push(`${question.id} puts a period after ! or ?`);
    }
    if (/^\s*Yes!/.test(fact) || /^\s*Yes!/.test(why)) {
      problems.push(`${question.id} explanation starts with Yes!`);
    }
    const stem = String(question.question || '');
    const asksCount = /how many|syllable|letters are in/i.test(stem);
    if (subject !== 'math' && !asksCount) {
      for (const option of options) {
        if (/^\d$/.test(String(option).trim())) {
          problems.push(`${question.id} has a leftover digit ${option}`);
        }
      }
    }
  }
  const memorialHonors = rows.filter((row) => /memorial day honors/i.test(String(row.question.question || '')));
  if (memorialHonors.length !== 1) {
    problems.push(`Memorial Day honors is asked ${memorialHonors.length} times`);
  }
  const bans = [
    ['g1-eng-002', 'great day!.'],
    ['g1-eng-006', 'hat?.'],
    ['g1-eng-015', '“run,” “is,” and “think”'],
    ['g1-eng-029', 'change form'],
    ['g1-eng-037', 'Which word is a proper name?'],
    ['g1-eng-053', 'proper name of a place'],
    ['g1-eng-077', 'apples. uses'],
    ['g1-eng-077', 'apples uses the word'],
    ['g1-eng-077', 'I likes does not'],
    ['g1-eng-057', 'mat is a classic'],
    ['g1-read-084', 'pets is that kind'],
    ['g1-eng-078', 'is opposite of'],
    ['g1-hist-001', 'A school desk'],
    ['g1-hist-005', 'Fruit types'],
    ['g1-hist-005', 'Cardinal directions'],
    ['g1-hist-010', 'Build rain'],
    ['g1-hist-016', 'Leaving it on the ground'],
    ['g1-hist-018', '"2"'],
    ['g1-hist-020', 'Whole galaxy alone'],
    ['g1-hist-020', 'A school'],
    ['g1-hist-021', 'Flat napkin'],
    ['g1-hist-021', 'A flat map'],
    ['g1-hist-023', 'Is happening now'],
    ['g1-hist-032', 'A promise to a sports team'],
    ['g1-hist-022', '"maps"'],
    ['g1-hist-027', 'books with socks'],
    ['g1-hist-030', '"presidents"'],
    ['g1-hist-031', 'Memorial Day honors'],
    ['g1-hist-002', 'plant gardens'],
    ['g1-hist-007', 'wear costumes'],
    ['g1-hist-035', 'Cooks dinner'],
    ['g1-hist-036', 'declared independence'],
    ['g1-hist-043', 'respectfully'],
    ['g1-hist-040', 'robots voting'],
    ['g1-hist-050', 'A wizard'],
    ['g1-hist-051', 'Are fictional'],
    ['g1-hist-052', 'Juice rivers'],
    ['g1-hist-054', 'Tooth fairy day'],
    ['g1-hist-057', 'together often'],
    ['g1-hist-058', 'A shoelace'],
    ['g1-hist-008', '"U.S. capital city?'],
    ['g1-hist-012', '"National bird?'],
    ['g1-hist-038', '"Statue of Liberty is near'],
    ['g1-hist-051', 'Indigenous'],
    ['g1-hist-061', 'bus seats'],
    ['g1-hist-061', 'Who helps kids learn at school?'],
    ['g1-sci-079', 'life cycle of a frog start as'],
    ['g1-hist-063', 'West Coast'],
    ['g1-read-001', 'A hat'],
    ['g1-read-001', 'difference between letters'],
    ['g1-read-022', 'long chapters'],
    ['g1-read-037', 'the title'],
    ['g1-read-046', 'the title'],
    ['g1-read-046', 'A moral or lesson.'],
    ['g1-read-047', 'The title'],
    ['g1-read-074', 'the villain'],
    ['g1-read-083', 'is How to'],
    ['g1-read-084', 'word best'],
    ['g1-read-012', 'A hat'],
    ['g1-read-017', 'A type of shoe'],
    ['g1-read-078', 'A hat sang'],
    ['g1-read-079', 'A hat'],
    ['g1-sci-012', 'A shoe'],
    ['g1-sci-021', 'Yes!'],
    ['g1-sci-029', 'A warm stove'],
    ['g1-sci-032', 'underwater'],
    ['g1-sci-049', 'are carnivores'],
    ['g1-sci-079', 'as adults'],
    ['g1-sci-042', 'Moonlight'],
    ['g1-sci-076', 'Not at all'],
    ['g1-sci-076', 'Toys do not eat food'],
    ['g1-sci-076', 'Only rocks'],
    ['g1-sci-079', 'moonlight'],
    ['g1-sci-001', 'that is why the answer is'],
    ['g1-sci-021', '"Force of gravity pulls'],
    ['g1-sci-021', '"sideways"'],
    ['g1-read-050', 'syllable count'],
    ['g1-eng-032', 'grammatically correct'],
    ['g1-eng-038', 'grammatically correct'],
    ['g1-eng-049', '"a number"'],
    ['g1-eng-049', '"one letter"'],
    ['g1-hist-045', '"last year"'],
    ['g1-hist-045', '"yesterday"'],
    ['g1-read-013', '"the title"'],
    ['g1-sci-020', '"pure water"'],
    ['g1-sci-002', '"change leaf color"'],
    ['g1-sci-070', '"a lightning bolt"'],
  ];
  const needs = [
    ['g1-eng-002', 'What a great day! is an exclamation'],
    ['g1-eng-006', 'Where is my hat? is a question'],
    ['g1-eng-015', 'Fly is the verb'],
    ['g1-eng-018', 'Who is there and where they are'],
    ['g1-read-001', 'letters and words is true'],
    ['g1-read-046', 'The lesson is the point'],
    ['g1-read-074', 'Under a tree after school'],
    ['g1-read-083', 'how to feed a dog'],
    ['g1-read-084', 'cannot be checked'],
    ['g1-eng-029', 'adds -es'],
    ['g1-eng-037', 'should start with a capital letter'],
    ['g1-eng-053', 'place name should start'],
    ['g1-eng-049', 'Sunshine is sun plus shine'],
    ['g1-eng-077', '“I like apples” uses'],
    ['g1-eng-077', '“I likes” does not'],
    ['g1-eng-057', '“The cat sat on the mat” is a classic'],
    ['g1-read-084', '“Dogs are the best pets” is that kind'],
    ['g1-eng-078', 'the opposite of'],
    ['g1-sci-012', 'Only when it rains'],
    ['g1-sci-021', 'That is why a dropped thing falls down'],
    ['g1-sci-029', 'Neither hot nor cold'],
    ['g1-sci-032', 'Light passes through'],
    ['g1-sci-049', 'rabbits are herbivores'],
    ['g1-sci-079', 'become adults'],
    ['g1-hist-005', 'North, south, east, and west'],
    ['g1-hist-016', 'Carelessness'],
    ['g1-hist-020', 'School'],
    ['g1-hist-021', 'Flat map'],
    ['g1-hist-023', 'Happening now'],
    ['g1-hist-032', 'A sports team'],
    ['g1-sci-076', 'Only at night'],
    ['g1-hist-022', '"community"'],
    ['g1-hist-031', 'The last Monday in May'],
    ['g1-hist-035', 'A capital city'],
    ['g1-hist-036', 'stripes on the flag stand for'],
    ['g1-hist-043', 'People may share ideas'],
    ['g1-hist-058', 'middle of a globe'],
    ['g1-hist-057', 'Teachers and students together'],
    ['g1-hist-008', 'What is the U.S. capital city?'],
    ['g1-hist-012', 'national bird of the United States'],
    ['g1-hist-038', 'The Statue of Liberty is near'],
    ['g1-hist-051', 'Native Americans'],
    ['g1-hist-058', 'around the middle of Earth'],
    ['g1-hist-061', 'Whose job is it to help kids learn in school?'],
    ['g1-hist-061', '"Teacher"'],
    ['g1-sci-079', 'What does a frog begin life as?'],
    ['g1-hist-063', 'The Pacific Ocean is the largest ocean'],
    ['g1-eng-001', 'The word dog starts'],
    ['g1-eng-031', 'an unhappy feeling'],
    ['g1-eng-032', 'so you use are'],
    ['g1-eng-038', 'so you use reads'],
    ['g1-eng-049', '"A number"'],
    ['g1-eng-049', '"One letter"'],
    ['g1-eng-051', 'The word apple starts'],
    ['g1-eng-061', 'The word cats means more than one cat'],
    ['g1-hist-045', '"Last year"'],
    ['g1-hist-045', '"Yesterday"'],
    ['g1-read-013', '"The title"'],
    ['g1-read-050', 'Rainbow has two beats'],
    ['g1-sci-001', 'That trapped air keeps you warm'],
    ['g1-sci-001', '"They keep you cool in summer"'],
    ['g1-sci-002', '"Change leaf color"'],
    ['g1-sci-020', '"Pure water"'],
    ['g1-sci-021', 'The force of gravity pulls'],
    ['g1-sci-021', '"Sideways"'],
    ['g1-sci-060', 'Soap and water wash away germs that can make us sick.'],
    ['g1-sci-070', '"A lightning bolt"'],
  ];
  for (const [id, snippet] of bans) {
    const question = byId.get(id);
    if (!question) {
      problems.push(`${id} is missing`);
      continue;
    }
    if (JSON.stringify(question).includes(snippet)) problems.push(`${id} still contains ${snippet}`);
  }
  for (const [id, snippet] of needs) {
    const question = byId.get(id);
    if (!question) {
      problems.push(`${id} is missing`);
      continue;
    }
    if (!JSON.stringify(question).includes(snippet)) problems.push(`${id} is missing ${snippet}`);
  }
  const orderPairs = [
    ['g1-math-002', 'g1-math-088'],
    ['g1-math-004', 'g1-math-065'],
    ['g1-math-005', 'g1-math-061'],
    ['g1-math-006', 'g1-math-024'],
    ['g1-math-008', 'g1-math-025'],
    ['g1-math-011', 'g1-math-072'],
    ['g1-math-012', 'g1-math-067'],
    ['g1-math-016', 'g1-math-069'],
    ['g1-math-018', 'g1-math-071'],
    ['g1-math-022', 'g1-math-040'],
    ['g1-math-034', 'g1-math-068'],
    ['g1-math-037', 'g1-math-082'],
    ['g1-math-045', 'g1-math-062'],
    ['g1-math-047', 'g1-math-050'],
    ['g1-math-049', 'g1-math-054'],
    ['g1-math-053', 'g1-math-077'],
    ['g1-math-075', 'g1-math-084'],
    ['g1-math-079', 'g1-math-090'],
    ['g1-math-085', 'g1-math-087'],
  ];
  for (const [leftId, rightId] of orderPairs) {
    const left = byId.get(leftId);
    const right = byId.get(rightId);
    const leftAddends = String(left?.question || '').match(/(\d+)\s*\+\s*(\d+)/);
    const rightAddends = String(right?.question || '').match(/(\d+)\s*\+\s*(\d+)/);
    const opposite = leftAddends
      && rightAddends
      && leftAddends[1] === rightAddends[2]
      && leftAddends[2] === rightAddends[1]
      && leftAddends[1] !== leftAddends[2]
      && left.correct === right.correct;
    if (!opposite) problems.push(`${leftId} and ${rightId} must both stay, in opposite order, with the same sum`);
  }
  return problems;
}

const grade1ProblemsFound = grade1Problems(loadGrade1());
assert(grade1ProblemsFound.length === 0, `grade 1 bank problems:\n${grade1ProblemsFound.join('\n')}`);

console.log(`checked ${checkBackwardCount} Check backward sentences`);
console.log('quiz session uniqueness tests PASSED');
