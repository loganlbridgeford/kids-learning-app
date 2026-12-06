#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { answersMatch } from '../js/quiz-engine.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function numericChoice(label) {
  const text = label.replace(/−/g, '-');
  if (!/^-?\d+(?:\.\d+)?$/.test(text)) return null;
  return String(Number(text));
}

function clockMinutes(label) {
  const text = String(label).trim().toLowerCase().replace(/[’]/g, "'");
  let match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (match) {
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    if (hour <= 12 && minute < 60) return hour * 60 + minute;
    return null;
  }
  match = text.match(/^(\d{1,2}) o'clock$/);
  if (match) return Number(match[1]) * 60;
  match = text.match(/^half past (\d{1,2})$/);
  if (match) return Number(match[1]) * 60 + 30;
  match = text.match(/^quarter past (\d{1,2})$/);
  if (match) return Number(match[1]) * 60 + 15;
  return null;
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

const esvMismatches = [
  ['i am undone', 'Isaiah 6:5 in the ESV says lost'],
  ['upharsin', 'Daniel 5:25 in the ESV says Parsin'],
  ['fisher of people', 'Matthew 4:19 in the ESV says fishers of men'],
  ['linen belt', 'Jeremiah 13:1 in the ESV says a linen loincloth'],
  ['told zacharias', 'Luke 1:13 in the ESV names Zechariah'],
  ["man's persistence", 'Luke 11:8 in the ESV says impudence'],
  ['the veil of the temple was torn', 'Matthew 27:51 in the ESV says curtain'],
  ['come forth', 'John 11:43 in the ESV says come out'],
  ['sycamore trees', 'Amos 7:14 in the ESV says sycamore figs'],
  ['sycamore fruit', 'Amos 7:14 in the ESV says sycamore figs'],
  ['finished the course', '2 Timothy 4:7 in the ESV says finished the race'],
  ['burned incense to it', '2 Kings 18:4 in the ESV says made offerings to it'],
  ['mighty man of valor', '1 Samuel 9:1 in the ESV says a man of wealth'],
  ['in whom i am well pleased', 'Matthew 17:5 in the ESV says with whom I am well pleased'],
  ['were terrified', 'Matthew 27:54 in the ESV says filled with awe'],
  ['three measures of meal', 'Matthew 13:33 in the ESV says three measures of flour'],
  ['dust of the earth and, in another word', 'Genesis 15:5 compares the offspring to the stars'],
  ['river chebar', 'Ezekiel 1:3 in the ESV says the Chebar canal'],
  ['expressly', 'Ezekiel 1:3 in the ESV does not say expressly'],
  ['investigated everything', 'Luke 1:3 in the ESV says followed all things closely'],
  ['burden of nineveh', 'Nahum 1:1 in the ESV says an oracle concerning Nineveh'],
  ['burden which habakkuk', 'Habakkuk 1:1 in the ESV says the oracle that Habakkuk saw'],
  ['alexandrian by race', 'Acts 18:24 in the ESV says a native of Alexandria'],
  ['mighty in the scriptures', 'Acts 18:24 in the ESV says competent in the Scriptures'],
  ['feed me with that red stew', 'Genesis 25:30 in the ESV says let me eat some of that red stew'],
  ['nobleman', 'John 4:46 in the ESV says an official'],
  ['royal official', 'John 4:46 in the ESV says an official'],
  ['five husbands', 'John 4:18 is too adult for the easy bank'],
  ['played the harp', '1 Samuel 16:23 in the ESV says lyre'],
  ['took the harp', '1 Samuel 16:23 in the ESV says lyre'],
  ['took a harp', '1 Samuel 16:23 in the ESV says lyre'],
  ['too heavy, so david', '1 Samuel 17:39 in the ESV says David had not tested the armor'],
  ["ahaziah's reign", '2 Kings 1:1 still has Ahaziah on the throne'],
  ['called didymus', 'John 11:16 in the ESV says called the Twin'],
  ['didymus', 'John 11:16 in the ESV says the Twin'],
];

const refRules = [
  [/who baptized jesus/i, /3:13/, 'baptism reference must include Matthew 3:13'],
  [/moses and the prophets were enough/i, /16:29|16:28-29|16:28–29/, 'rich-man reference must include Luke 16:29'],
  [/wall fell after israel marched/i, /6:20/, 'Jericho wall reference must include Joshua 6:20'],
  [/town of nain/i, /7:11/, 'Nain reference must include Luke 7:11'],
  [/depart in peace/i, /2:29|2:25-29|2:25–29/, 'Simeon reference must include Luke 2:29'],
  [/mother of joseph and benjamin/i, /35:18/, 'Benjamin reference must include Genesis 35:18'],
  [/book of the law found/i, /22:8|22:3-8|22:3–8/, 'law-book reference must include 2 Kings 22:8'],
  [/youths to his court/i, /1:1-6|1:1–6|1:3/, 'Daniel court reference must include the youths'],
  [/fell on his face/i, /9:6/, 'Mephibosheth reference must include 2 Samuel 9:6'],
  [/nebuzaradan/i, /25:8|25:9/, 'temple-burning reference must include 2 Kings 25:8-9'],
  [/what sea did jesus calm/i, /4:39/, 'calming reference must include Mark 4:39'],
  [/gate of nain/i, /7:11/, 'Nain reference must include Luke 7:11'],
];

const seenIds = new Map();
const bibleStems = new Set();
let questions = 0;
for (const rel of [...school, ...bible].sort()) {
  const bank = JSON.parse(readFileSync(path.join(root, rel), 'utf8'));
  assert(Array.isArray(bank), `${rel} is not a list of questions`);
  const stems = new Set();
  const taught = new Set();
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
    for (const option of question.options) {
      if (option === question.correct) continue;
      assert(
        !answersMatch(option, question.correct, question),
        `${rel} ${id} grades ${JSON.stringify(option)} as ${JSON.stringify(question.correct)}`,
      );
    }

    if (rel.startsWith(`data${path.sep}grade6${path.sep}`)) {
      if (rel.endsWith(`${path.sep}science.json`)) {
        assert(
          String(question.correct).trim().toLowerCase() !== 'god',
          `${rel} ${id} keys God as the science answer`,
        );
      }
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
      if (rel.endsWith(`${path.sep}math.json`)) {
        const seenTimes = new Map();
        for (const option of question.options) {
          const minutes = clockMinutes(option);
          if (minutes === null) continue;
          const prior = seenTimes.get(minutes);
          assert(
            !prior,
            `${rel} ${id} choices ${JSON.stringify(prior)} and ${JSON.stringify(option)} name the same time`,
          );
          seenTimes.set(minutes, option);
        }
      }
      if (rel.endsWith(`${path.sep}english.json`) && id === 'prek-eng-001') {
        assert(question.question === 'Which choice is the best sentence?', `${rel} ${id} no longer asks which choice is the best sentence`);
        assert(!/describing sentence/i.test(question.fact), `${rel} ${id} fact still explains a describing sentence`);
        assert(question.fact.includes('The small dog barked.'), `${rel} ${id} fact does not name the sentence`);
        assert(/whole sentence/i.test(question.fact), `${rel} ${id} fact does not say it is a whole sentence`);
      }
    }

    if (rel.startsWith(`data${path.sep}grade3${path.sep}`)) {
      const kidText = [question.question, question.fact, question.wrongFact]
        .filter((part) => typeof part === 'string')
        .join('\n');
      assert(!/\bmost (?:tall|good|big|small|fast|slow|bad)\b/i.test(kidText), `${rel} ${id} uses a broken superlative`);
      assert(!/\ba what\?/i.test(question.question), `${rel} ${id} asks “a what?”`);
      assert(!/indigenous peoples/i.test(kidText), `${rel} ${id} says “Indigenous peoples”`);
      for (const bit of [
        'You can find the information in the passage',
        'This answer uses the information from the passage',
      ]) {
        assert(!kidText.includes(bit), `${rel} ${id} keeps stock filler: ${bit}`);
      }
      if (rel.endsWith(`${path.sep}history.json`)) {
        assert(!/listed with|listed as/i.test(kidText), `${rel} ${id} points at a list the student cannot see`);
        assert(!/native american friend/i.test(kidText), `${rel} ${id} says “Native American friend”`);
      }
      if (rel.endsWith(`${path.sep}science.json`) && /sprout/i.test(question.question)) {
        const sproutText = `${question.correct}\n${question.fact}`;
        assert(!/\blight\b/i.test(sproutText), `${rel} ${id} says seeds need light to sprout`);
      }
      if (rel.endsWith(`${path.sep}science.json`)) {
        assert(question.question !== 'Force of gravity pulls\u2026', `${rel} ${id} stem is the fragment “Force of gravity pulls…”`);
        if (/which earth layer/i.test(question.question)) {
          for (const option of question.options) {
            assert(/\b(crust|mantle|core)\b/i.test(String(option)), `${rel} ${id} choice is not an earth layer: ${option}`);
          }
        }
        if (/three main steps of the water cycle/i.test(question.question)) {
          for (const option of question.options) {
            assert(/,|\band\b/i.test(String(option)), `${rel} ${id} choice is not a process list: ${option}`);
          }
        }
      }
      if (rel.endsWith(`${path.sep}english.json`)) {
        const adjective = String(question.question).match(/which word is an adjective in this sentence:\s*(.+)$/i);
        if (adjective) {
          const sentence = adjective[1].toLowerCase();
          for (const option of question.options) {
            const word = String(option).toLowerCase();
            assert(sentence.includes(word), `${rel} ${id} choice ${JSON.stringify(option)} is not in the sentence`);
          }
        }
        assert(question.question !== 'A conjunction\u2026', `${rel} ${id} stem is the fragment “A conjunction…”`);
        assert(!/part of the ending/i.test(question.fact || ''), `${rel} ${id} fact calls a final e part of the ending`);
        assert(!/red, blue, and green are examples/i.test(kidText), `${rel} ${id} says red, blue, and green are examples`);
        if (/what does a metaphor do/i.test(question.question)) {
          for (const option of question.options) {
            assert(!/names a person|shows an action/i.test(String(option)), `${rel} ${id} metaphor choice is not a comparison: ${option}`);
          }
        }
        if (String(question.fact || '').includes('picture') && /final e/i.test(question.fact)) {
          assert(!/say its name/i.test(question.fact), `${rel} ${id} fact says the final e makes the vowel say its name`);
        }
      }
      if (rel.endsWith(`${path.sep}reading.json`)) {
        for (const option of question.options) {
          assert(
            !['The barcodes', 'The page sizes', 'The fonts'].includes(option),
            `${rel} ${id} has a stock book-feature choice: ${option}`,
          );
        }
      }
    }

    if (rel.startsWith(`data${path.sep}grade5${path.sep}`)) {
      const kidText = [question.question, question.fact, question.wrongFact, ...question.options]
        .filter((part) => typeof part === 'string')
        .join('\n');
      assert(!/\bmost (?:tall|good|big|small|fast|slow|bad)\b/i.test(kidText), `${rel} ${id} uses a broken superlative`);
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

    if (!rel.split(path.sep).includes('bible')) continue;

    const spoken = `${question.question}\n${question.fact}\n${question.correct}`.toLowerCase();
    for (const [phrase, why] of esvMismatches) {
      assert(!spoken.includes(phrase), `${rel} ${id} ${why}`);
    }
    const optionNames = question.options.map((option) => String(option).toLowerCase());
    assert(
      !(optionNames.includes('zechariah') && optionNames.includes('zacharias')),
      `${rel} ${id} lists Zechariah and Zacharias as separate choices`,
    );
    for (const [pattern, refPattern, why] of refRules) {
      if (pattern.test(question.question) || pattern.test(question.fact || '')) {
        assert(refPattern.test(String(question.ref || '')), `${rel} ${id} ${why}`);
      }
    }
    if (/three words/i.test(question.question)) {
      const parts = String(question.correct).split(',').map((part) => part.trim()).filter(Boolean);
      assert(parts.length === 3, `${rel} ${id} says three words but the answer has ${parts.length} parts`);
    }
    assert(!bibleStems.has(stem), `${rel} ${id} repeats a Bible stem and option set`);
    bibleStems.add(stem);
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

    if (question.id === 'g2-hist-049') {
      const spoken = `${question.question}\n${question.fact}\n${question.options.join('\n')}`;
      assert(!/indigenous/i.test(spoken), `${rel} ${question.id} still says Indigenous`);
      assert(
        question.question === 'Native American nations…',
        `${rel} ${question.id} stem is ${JSON.stringify(question.question)}`,
      );
      assert(
        question.fact === 'Native Americans lived in America long before the United States was formed.',
        `${rel} ${question.id} fact is ${JSON.stringify(question.fact)}`,
      );
      assert(question.options.includes('Lived in Europe'), `${rel} ${question.id} Europe choice is not capitalized`);
      assert(question.correct === 'Were the first peoples of these lands', `${rel} ${question.id} changed the answer key`);
    }

    if (question.id === 'g2-eng-040') {
      assert(
        !/noun names a thing you can hold/i.test(question.fact),
        `${rel} ${question.id} still says a noun names a thing you can hold`,
      );
      assert(
        question.fact === 'A ball is a noun. It names a thing you can hold.',
        `${rel} ${question.id} fact is ${JSON.stringify(question.fact)}`,
      );
      assert(question.correct === 'Ball', `${rel} ${question.id} changed the answer key`);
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

console.log(`question schema tests PASSED (${school.length} banks, ${questions} questions, ${bible.length} Bible files checked)`);
