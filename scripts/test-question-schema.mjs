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

const JUNK_CHOICES = [
  'a sports team',
  'a weather report',
  'a board game',
  'a lunch menu',
  'a math sign',
  'a pet fish',
  'a crayon',
  'how to cook',
  'juice rivers',
  'tiny puddles',
  'to ban travel',
  'books with socks',
  'maps are illegal',
  'one toy brand',
];

function stemKey(question) {
  const options = Array.isArray(question.options) ? question.options.map(String).sort() : [];
  return JSON.stringify([question.question, options]);
}

function bareStem(question) {
  return String(question.question)
    .toLowerCase()
    .replace(/every important detail is written in the lines above\.?/g, '')
    .replace(/the passage already includes the important information\.?/g, '')
    .replace(/the important details are already written in the passage\.?/g, '')
    .replace(/the passage supplies the information, detail by detail\.?/g, '')
    .replace(/keep your eyes on this passage\.?/g, '')
    .replace(/stay with these lines\.?/g, '')
    .replace(/answer from this passage alone\.?/g, '')
    .replace(/nothing outside these lines matters\.?/g, '')
    .replace(/this passage is the whole text\.?/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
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
  const bareStems = new Map();
  const choiceKeys = new Map();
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

    if (rel.startsWith(`data${path.sep}grade5${path.sep}`)) {
      const kidText = [question.question, question.fact, question.wrongFact, ...question.options]
        .filter((part) => typeof part === 'string')
        .join('\n');
      assert(!kidText.includes('(s)'), `${rel} ${id} still has a plural template leftover`);
      assert(!/\*[A-Za-z][^*]*\*/.test(kidText), `${rel} ${id} uses asterisk emphasis the quiz cannot show`);
      assert(!/\b1 groups\b/.test(kidText), `${rel} ${id} says 1 groups`);
      assert(!kidText.includes('(unclear'), `${rel} ${id} labels a choice unclear instead of writing a real choice`);
      for (const junk of JUNK_CHOICES) {
        assert(!kidText.toLowerCase().includes(junk), `${rel} ${id} still has a nonsense choice: ${junk}`);
      }
      const bare = bareStem(question);
      const priorBare = bareStems.get(bare);
      assert(!priorBare, `${rel} ${id} repeats ${priorBare} once the stock passage line is removed`);
      bareStems.set(bare, id);
      if (rel.endsWith(`${path.sep}science.json`)) {
        const choiceKey = JSON.stringify([[...question.options].map(String).sort(), String(question.correct)]);
        const priorChoice = choiceKeys.get(choiceKey);
        assert(!priorChoice, `${rel} ${id} repeats the choices and answer of ${priorChoice}`);
        choiceKeys.set(choiceKey, id);
      }
    }
  }
}

assert(bible.length > 0, 'no Bible files were checked');
assert(school.length > 0, 'no school banks were checked');
console.log(`question schema tests PASSED (${school.length} banks, ${questions} questions, ${bible.length} Bible files unchanged)`);
