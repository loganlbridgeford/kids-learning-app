#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node .cursor/skills/question-bank-review/flags.mjs <bank.json>');
  process.exit(1);
}

const bank = JSON.parse(readFileSync(file, 'utf8'));
let missingWhy = 0;
for (const question of bank) {
  const fact = typeof question.fact === 'string' ? question.fact : '';
  const why = Object.hasOwn(question, 'wrongFact') ? question.wrongFact : '';
  const correct = String(question.correct ?? '');
  const factNamesAnswer = correct !== '' && fact.includes(correct);
  if (!why && !factNamesAnswer) {
    missingWhy += 1;
    console.log(`${question.id} fact does not name the answer and wrongFact is absent`);
  }
  if (why && why === fact) console.log(`${question.id} wrongFact matches fact`);
}
console.log(`${file}: ${bank.length} questions, ${missingWhy} missing an explanation`);
