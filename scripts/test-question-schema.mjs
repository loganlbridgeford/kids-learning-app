#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function numericChoice(label) {
  const text = label.replace(/−/g, '-');
  if (!/^-?\d+(?:\.\d+)?$/.test(text)) return null;
  return String(Number(text));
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

const stockDirections = [
  'The passage asks you to evaluate the information it actually gives.',
  'Evaluate the information the passage gives, including the important details.',
  'The important details are available for a reader to evaluate.',
  'A reader can evaluate the important details without leaving the passage.',
  'Keep your eyes on this passage.',
  'Answer from this passage alone.',
  'Nothing outside these lines matters.',
  'Stay with these lines.',
  'This passage is the whole text.',
];

function taughtKey(question) {
  let stem = String(question.question);
  for (const bit of stockDirections) stem = stem.split(bit).join('');
  stem = stem.replace(/\s+/g, ' ').trim();
  return `${stem}||${question.correct}`;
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
  const taught = new Set();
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

    if (rel.startsWith(`data${path.sep}grade6${path.sep}`)) {
      const placeholders = new Set([
        'a song',
        'a shoe',
        'a pencil',
        'the printer',
        'a hen who says she',
        'a lunch menu',
        'a math sign',
        'a pet fish',
        'a crayon box',
        'a jump rope',
        'a rain cloud',
        'a drum beat',
        'a kite string',
        'a sand pail',
        'a sports team',
        'a weather report',
        'a board game',
        'a fishing crew',
        'a mountain herd',
        'please wait here.',
      ]);
      const fillerChoices = new Set(['uh', 'um', 'er', 'hmm']);
      const seenLabels = new Set();
      const seenNumbers = new Set();
      for (const option of question.options) {
        const label = String(option).trim();
        const folded = label.toLowerCase();
        assert(!placeholders.has(folded), `${rel} ${id} has a placeholder choice: ${label}`);
        assert(!fillerChoices.has(folded), `${rel} ${id} has a filler choice: ${label}`);
        assert(!seenLabels.has(folded), `${rel} ${id} repeats the choice ${label}`);
        seenLabels.add(folded);
        const numeric = numericChoice(label);
        if (numeric !== null) {
          assert(!seenNumbers.has(numeric), `${rel} ${id} has two choices equal to ${numeric}`);
          seenNumbers.add(numeric);
        }
      }
      const shown = `${question.question}\n${question.fact}`;
      assert(!/this page/i.test(shown), `${rel} ${id} talks about a page the student cannot see`);
      assert(!/listed with|listed as/i.test(shown), `${rel} ${id} points at a list the student cannot see`);
      const editorNote = /nearby mix-up|as formal school|as the everyday|as the plural mark|as the verb the speaker|as the present-tense|as the article|as the correct choice|as the subject form|as the office of a rule|as required|as a full book|as a newspaper|as every tiny/i;
      const leftovers = new Set([
        'the cover is green',
        'the color of the cover',
        'because the font was bold',
        'the font is blue',
        'the cover art',
        'the cover picture',
        'the font size',
        'count the pages only',
        'ignore the story',
        'the color of the book cover',
        'the font',
        'the price of the book',
        'the page size',
        'how many pages are in the book',
        'the number of pages',
      ]);
      for (const option of question.options) {
        const label = String(option).trim();
        assert(!editorNote.test(label), `${rel} ${id} has an editor note in a choice: ${label}`);
        assert(!leftovers.has(label.toLowerCase()), `${rel} ${id} has a leftover choice: ${label}`);
      }
      const lesson = taughtKey(question);
      assert(!taught.has(lesson), `${rel} ${id} repeats a question already in this file`);
      taught.add(lesson);
    }

    const stem = stemKey(question);
    assert(!stems.has(stem), `${rel} repeats the stem and options on ${id}`);
    stems.add(stem);
  }
}

assert(bible.length > 0, 'no Bible files were checked');
assert(school.length > 0, 'no school banks were checked');
console.log(`question schema tests PASSED (${school.length} banks, ${questions} questions, ${bible.length} Bible files unchanged)`);
