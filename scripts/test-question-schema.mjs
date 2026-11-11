#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { answersMatch } from '../js/quiz-engine.js';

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
    for (const option of question.options) {
      if (option === question.correct) continue;
      assert(
        !answersMatch(option, question.correct, question),
        `${rel} ${id} grades ${JSON.stringify(option)} as ${JSON.stringify(question.correct)}`,
      );
    }

    const stem = stemKey(question);
    assert(!stems.has(stem), `${rel} repeats the stem and options on ${id}`);
    stems.add(stem);

    if (rel.startsWith(`data${path.sep}prek${path.sep}`)) {
      const blob = [question.question, ...question.options, question.fact, question.wrongFact || ''].join('\n');
      assert(!/\bmost (?:tall|good|big|small|fast|slow|bad)\b/i.test(blob), `${rel} ${id} uses a broken superlative`);
      assert(!/\ba what\?/.test(question.question), `${rel} ${id} asks “a what?”`);
      assert(!/Which is (?:largest|smallest)\b/.test(question.question), `${rel} ${id} drops “the” before a superlative`);
      assert(!/\b2 same parts\b/.test(blob), `${rel} ${id} says “same parts”`);
      if (rel.endsWith(`${path.sep}science.json`)) {
        assert(String(question.correct).toLowerCase() !== 'god', `${rel} ${id} keys God as the answer`);
        assert(!/can we eat|food seed/i.test(question.question), `${rel} ${id} asks which seed we can eat`);
      }
      if (rel.endsWith(`${path.sep}history.json`)) {
        for (const option of question.options) {
          assert(!['A shoe', 'A hat', 'A cup'].includes(option), `${rel} ${id} offers ${JSON.stringify(option)}`);
        }
      }
    }
  }
}

assert(bible.length > 0, 'no Bible files were checked');
assert(school.length > 0, 'no school banks were checked');
console.log(`question schema tests PASSED (${school.length} banks, ${questions} questions, ${bible.length} Bible files unchanged)`);
