#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (name.endsWith('.json')) files.push(full);
  }
  return files;
}

function stemKey(question) {
  const options = Array.isArray(question.options) ? question.options.map(String).sort() : [];
  return JSON.stringify([question.question, options]);
}

const bible = [];
const school = [];
for (const file of walk(path.join(root, 'data'))) {
  const rel = path.relative(root, file);
  if (rel.split(path.sep).includes('bible')) bible.push(rel);
  else school.push(rel);
}

for (const rel of bible) {
  const current = readFileSync(path.join(root, rel));
  const base = execFileSync('git', ['show', `origin/main:${rel}`], { cwd: root });
  assert(Buffer.compare(current, base) === 0, `${rel} is not byte-identical to origin/main`);
}

const seenIds = new Map();
let questions = 0;
for (const rel of school.sort()) {
  const bank = JSON.parse(readFileSync(path.join(root, rel), 'utf8'));
  assert(Array.isArray(bank), `${rel} is not a list of questions`);
  const stems = new Set();
  const fileIds = new Set();
  for (const question of bank) {
    questions += 1;
    const id = question.id;
    assert(typeof id === 'string' && id.trim(), `${rel} has a question with no id`);
    assert(!fileIds.has(id), `${rel} repeats id ${id}`);
    fileIds.add(id);
    const prior = seenIds.get(id);
    assert(!prior, `id ${id} is in both ${prior} and ${rel}`);
    seenIds.set(id, rel);

    assert(typeof question.fact === 'string' && question.fact.trim(), `${rel} ${id} fact is empty`);
    if (Object.hasOwn(question, 'wrongFact')) {
      const why = question.wrongFact;
      assert(typeof why === 'string' && why.trim(), `${rel} ${id} wrongFact is empty`);
      assert(why !== question.fact, `${rel} ${id} wrongFact matches fact`);
    }

    assert(Array.isArray(question.options), `${rel} ${id} has no options list`);
    const matches = question.options.filter((option) => option === question.correct);
    assert(matches.length === 1, `${rel} ${id} correct matches ${matches.length} options`);

    const stem = stemKey(question);
    assert(!stems.has(stem), `${rel} repeats the stem and options on ${id}`);
    stems.add(stem);
  }
}

assert(bible.length > 0, 'no Bible files were checked');
assert(school.length > 0, 'no school banks were checked');

const grade2Junk = new Set([
  'a sports team',
  'sports teams',
  'a weather report',
  'a grocery list',
  'tooth fairy day',
  "presidents' pets",
  'a soup song',
  'a pencil song',
  'a counting song',
  'a lunch box',
  'a skateboard',
  'a mitten',
  'a soccer ball',
  'a muffin',
  'a kite',
  'a sandbox',
  'a pillow',
  'a button',
  'a crayon',
  'a drum',
  'a robot',
  'a spoon',
  'a bicycle',
  'a crayon line',
  'a jump rope',
  'a pencil',
  'a penny',
  'a shoe',
  'a song',
  'a cartoon',
  'a cartoon cat',
  'cartoon characters',
  'cook food',
  'sleep better',
  'brush teeth',
  'cook dinner',
  'watch tv',
  'play sports',
  'naming pets',
  'coloring',
  'creating lightning',
  'ice cubes for lunch',
  'fluffy pillows',
  'lunch boxes',
  'a lightning bolt',
  'only toys',
  'homework',
  'a backpack',
  'erase the title',
  'tear out the page',
  'close the library',
  'skip every page',
  'a dragon dentist comedy',
  'a tale of magic socks ruling earth',
  'the book spine',
  'to make you buy a hat',
  'it turns into sand',
]);

const readingNames = 'ada amy ana ani ann ben bob dot ella eve hugo jen joe kay kim lin lila luis max may mia ned nia omar pam ray rob sam sue tom wes'.split(' ');

function normBankText(value) {
  return String(value).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
}

function readingFold(question) {
  let text = normBankText(question).replace(/[^a-z0-9' ]/g, ' ');
  text = text.replace(/\bkeep your eyes on this passage\b/g, ' ');
  text = text.replace(/\bthis passage is the whole text\b/g, ' ');
  text = text.replace(/\banswer from this passage alone\b/g, ' ');
  for (const name of readingNames) {
    text = text.replace(new RegExp(`\\b${name}\\b`, 'g'), 'kid');
  }
  return text.replace(/\s+/g, ' ').trim();
}

function arithmeticValue(question) {
  const match = String(question.question).match(/^What is (-?\d[\d,]*)\s*([+\-−×x*÷/])\s*(-?\d[\d,]*)\??$/);
  if (!match) return null;
  const left = Number(match[1].replace(/,/g, ''));
  const right = Number(match[3].replace(/,/g, ''));
  const op = match[2];
  if (op === '+') return left + right;
  if (op === '-' || op === '−') return left - right;
  if (op === '×' || op === 'x' || op === '*') return left * right;
  if (op === '÷' || op === '/') return left / right;
  return null;
}

for (const rel of school.sort()) {
  if (!rel.startsWith(`data${path.sep}grade2${path.sep}`)) continue;
  const bank = JSON.parse(readFileSync(path.join(root, rel), 'utf8'));
  const stems = new Map();
  const folds = new Map();
  for (const question of bank) {
    const stem = normBankText(question.question);
    const priorStem = stems.get(stem);
    assert(!priorStem, `${rel} ${question.id} repeats the question text of ${priorStem}`);
    stems.set(stem, question.id);

    if (rel.endsWith(`${path.sep}reading.json`)) {
      const fold = readingFold(question.question);
      const priorFold = folds.get(fold);
      assert(!priorFold, `${rel} ${question.id} repeats the reading passage of ${priorFold}`);
      folds.set(fold, question.id);
    }

    for (const option of question.options) {
      const key = normBankText(option);
      assert(!grade2Junk.has(key), `${rel} ${question.id} has a junk choice ${JSON.stringify(option)}`);
    }

    if (!rel.endsWith(`${path.sep}math.json`)) continue;
    const value = arithmeticValue(question);
    if (value == null) continue;
    const keyed = Number(String(question.correct).replace(/,/g, ''));
    assert(keyed === value, `${rel} ${question.id} keys ${question.correct} for ${question.question}, expected ${value}`);
    const hits = question.options.filter((option) => Number(String(option).replace(/,/g, '')) === value);
    assert(hits.length === 1, `${rel} ${question.id} has ${hits.length} options equal to ${value}`);
  }
}

console.log(`question schema tests PASSED (${school.length} banks, ${questions} questions, ${bible.length} Bible files unchanged)`);
