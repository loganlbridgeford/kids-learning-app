#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const PRE_PRIMER = 'a and away big blue can come down find for funny go help here i in is it jump little look make me my not one play red run said see the three to two up we where yellow you';
const PRIMER = 'all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes';
const GRADE_1 = 'after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when';
const GRADE_2 = 'always around because been before best both buy call cold does don\'t fast first five found gave goes green its left made many off or pull read right sing sit sleep tell their these those upon us use very wash which why wish work would write your';
const GRADE_3 = 'about better bring carry clean cut done draw drink eight fall far full got grow hold hot hurt if keep kind laugh light long much myself never only own pick seven shall show six small start ten today together try warm';
const NOUNS = 'apple baby back ball bear bed bell bird birthday boat box boy bread brother cake car cat chair chicken children christmas coat corn cow day dog doll door duck egg eye farm farmer father feet fire fish floor flower game garden girl goat grass ground hand head hill home horse house kitty leg letter man men milk money morning mother name nest night paper party picture pig rabbit rain ring robin santa claus school seed sheep shoe sister snow song squirrel stick street sun table thing time top toy tree watch water way wind window woman women wood';

const early = new Set(`${PRE_PRIMER} ${PRIMER}`.split(' '));
const service = new Set(`${PRE_PRIMER} ${PRIMER} ${GRADE_1} ${GRADE_2} ${GRADE_3}`.split(' '));
const withNouns = new Set([...service, ...NOUNS.split(' ')]);

const spokenSyllables = {
  0: 2, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 2, 8: 1, 9: 1, 10: 1,
  11: 3, 12: 1, 13: 2, 14: 2, 15: 2, 16: 2, 17: 3, 18: 2, 19: 2, 20: 2,
};

function syllables(token, numerals) {
  if (/^\d+$/.test(token)) {
    if (numerals === 'printed') return 1;
    const value = Number(token);
    return spokenSyllables[value] ?? String(value).length;
  }
  const word = token.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '');
  if (!word) return 0;
  const groups = word.match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

function sentencesOf(text) {
  const parts = text.split(/[.!?]+/).map((part) => part.trim()).filter(Boolean);
  return parts.length > 0 ? parts : [text.trim()].filter(Boolean);
}

function tokensOf(text) {
  return text.split(/\s+/).map((token) => token.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '')).filter(Boolean);
}

function gradeLevel(text, numerals) {
  const sentences = sentencesOf(text);
  const tokens = sentences.flatMap((sentence) => tokensOf(sentence));
  if (tokens.length === 0 || sentences.length === 0) return null;
  const syllableCount = tokens.reduce((sum, token) => sum + syllables(token, numerals), 0);
  const grade = 0.39 * (tokens.length / sentences.length) + 11.8 * (syllableCount / tokens.length) - 15.59;
  return { grade, tokens: tokens.length, sentences: sentences.length, syllables: syllableCount };
}

function itemText(question) {
  const choiceList = `${(question.options || []).join(', ')}.`;
  return [question.question, choiceList, question.fact, question.wrongFact || ''].filter(Boolean).join(' ');
}

const file = process.argv[2];
if (!file) {
  console.error('Usage: node .cursor/skills/question-bank-review/readability.mjs <bank.json>');
  process.exit(1);
}

const bank = JSON.parse(readFileSync(file, 'utf8'));
function summary(numerals) {
  const rows = bank.map((question) => {
    const measured = gradeLevel(itemText(question), numerals);
    return { id: question.id, grade: measured ? measured.grade : null };
  });
  const grades = rows.map((row) => row.grade).filter((grade) => grade != null);
  const mean = grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
  const sorted = [...grades].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const hardest = [...rows].sort((a, b) => (b.grade ?? 0) - (a.grade ?? 0)).slice(0, 8);
  return { mean, median, min: sorted[0], max: sorted[sorted.length - 1], hardest };
}

const printed = summary('printed');
const spoken = summary('spoken');
const words = [];
for (const question of bank) {
  for (const sentence of sentencesOf(itemText(question))) {
    for (const token of tokensOf(sentence)) {
      if (/[A-Za-z]/.test(token)) words.push(token.toLowerCase());
    }
  }
}
const outside = new Map();
let earlyHits = 0;
let serviceHits = 0;
let nounHits = 0;
for (const word of words) {
  if (early.has(word)) earlyHits += 1;
  if (service.has(word)) serviceHits += 1;
  if (withNouns.has(word)) nounHits += 1;
  if (!early.has(word)) outside.set(word, (outside.get(word) || 0) + 1);
}
const topOutside = [...outside.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 25);

function line(label, stats) {
  console.log(`${label} mean ${stats.mean.toFixed(2)} median ${stats.median.toFixed(2)} min ${stats.min.toFixed(2)} max ${stats.max.toFixed(2)}`);
}

console.log(`file ${file}`);
console.log(`questions ${bank.length}`);
line('flesch-kincaid printed-digits', printed);
line('flesch-kincaid spoken-numerals', spoken);
console.log(`alphabetic tokens ${words.length}`);
console.log(`dolch pre-primer+primer ${(100 * earlyHits / words.length).toFixed(1)}%`);
console.log(`dolch 220 service words ${(100 * serviceHits / words.length).toFixed(1)}%`);
console.log(`dolch 220 plus nouns ${(100 * nounHits / words.length).toFixed(1)}%`);
console.log('hardest printed-digits');
for (const row of printed.hardest) console.log(`  ${row.id} ${row.grade.toFixed(2)}`);
console.log('hardest spoken-numerals');
for (const row of spoken.hardest) console.log(`  ${row.id} ${row.grade.toFixed(2)}`);
console.log('outside pre-primer+primer');
for (const [word, count] of topOutside) console.log(`  ${count} ${word}`);
console.log('sources Flesch-Kincaid grade level (Kincaid et al. 1975); Dolch 220 and nouns as listed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and 1948');
