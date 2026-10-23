# Kindergarten math review

Reviewed `data/prek/math.json` again on 23 October 2026 against Abeka K5. The stored grade id stays `prek`. Kid-facing text says Kindergarten.

## Counts

The bank still has 75 questions. This pass replaced 5 questions. It did not add rows.

The 5 replacements undo a K4 cut. K4 had no zero and no subtraction, so those items had been rewritten into side counts. K5 names both topics, and it does not name side counts, so the side-count slots took the restored items.

- Questions in the bank: 75
- Questions changed in this pass: 5
- Questions left as they were: 70
- wrongFact omitted on the 5 new items, because each fact already states the answer

## What changed

| Id | Before | After |
| --- | --- | --- |
| prek-math-009 | Which shape has 4 sides that match? Answer Square. | What is 5 − 5? Answer 0. Fact says "5 minus 5 is 0." |
| prek-math-011 | Which shape has 4 sides that are not all the same? Answer Rectangle. | What is 4 − 1? Answer 3. |
| prek-math-022 | Which shape has 3 corners? Answer Triangle. | What is 3 − 3? Answer 0. |
| prek-math-029 | How many sides does a rectangle have? Answer 4. | Which number is zero? Answer 0. |
| prek-math-063 | How many sides does a triangle have? Answer 3. | What is 2 − 1? Answer 1. |

Question ids were not renamed. `prek-math-001` is still `prek-math-001`.

## Abeka K5 scope

Checked the Numbers section in both public files.

- Homeschool K5 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/k5-ScopeandSequence2025.pdf
- Christian school K5 scope and sequence (2026): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/SchoolSS/2026/k5.pdf

Checked lines. Count by ones to 100. Compare larger and smaller, and more and less. Recognize numbers 1-100. Before and after 1-100. Largest and smallest 1-100. Add number combination families 1-10. Subtract one or all of a number from numbers 1-10. The printed subtraction sentence is 5 − 5 = 0. Number formation 0-9. Recognize circle, square, rectangle, and triangle.

Before and after, including 17 and 18, stays. `prek-math-069` asks what number is just before 18, and the only match among the choices is 17. Nearby items use 17 and 18 as distractors. Their keyed answers are still the single just-before or just-after number. K5 sets that band at 1-100, so these items stay.

Unverified, and left out.

- The geometry line says recognize the four shapes. It does not say to count sides or corners. Side-count and corner-count questions are gone.
- The four shapes do not include a stop sign or an octagon. That item stays out.
- The pages name the digit 0 and the sentence 5 − 5 = 0. They do not say to add zero, and they do not say to subtract zero. Facts such as 4 + 0 and 6 − 0 stay out.
- Combination families 1-10 are on the page. The bank still drills adding 1, which sits inside that list. The other families were not put back in this pass.
- Time, coins, the calendar, one half, and counting by twos, fives, and tens are on the page. This pass did not add them.

Circle recognition stays on `prek-math-070` (a ball) and `prek-math-073` (round). Those ask the child to recognize the circle. They do not count sides.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/math.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count, so 17 counts as three.

- Printed digits: mean -0.68, median -0.47, min -2.10, max 1.70
- Spoken numerals: mean 0.61, median -0.07, min -2.10, max 5.52
- Alphabetic tokens: 851
- Dolch pre-primer and primer: 41.0%
- Dolch 220 service words: 65.6%
- Dolch 220 plus the noun list: 65.9%

The spoken max of 5.52 is still `prek-math-069` ("just before 18"). The printed max of 1.70 is `prek-math-029` ("Which number is zero?").

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/math.json` reported 75 questions and 0 missing an explanation.

## Tests

`node scripts/test-prek-profile.mjs`

```
prek profile load test PASSED
```

The command also prints the existing Node warning that `js/utils.js` has no `"type": "module"` in `package.json`. `package.json` was not changed.

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

`node scripts/test-quiz-uniqueness.mjs`

```
quiz session uniqueness tests PASSED
```

The same Node warning appears for `js/quiz-engine.js`.

`node scripts/test-access.mjs`

```
access rules ok
```

The same Node warning appears for `js/access.js`. `FREE_QUESTIONS_PER_DAY` is still 20.

## Live app

Served `index.html` on 127.0.0.1:8765 and drove it in headless Chrome. A profile saved with grade `prek`, name Ada, and progress key `prek-math` was written to `learningQuest_v2` before reload.

Home header said "Kindergarten · Explorer". The continue card said "Kindergarten". School grade pills were Kindergarten, 1st Grade, 2nd Grade, 3rd Grade, 4th Grade, 5th Grade, and 6th Grade. The Kindergarten pill said "Kindergarten · yours". The subject screen title was Kindergarten. The create-profile button for id `prek` said Kindergarten. In Manage, the grade select value was `prek` and the selected label was Kindergarten. Visible text did not include Pre-K, PreK, or pre-k.

Practice my misses, Kindergarten math, two saved misses.

Wrong, `prek-math-002`. The screen said "Not quite. The correct answer is 4." and "Why: 4 is just before 5." It did not show Fun Fact.

Correct, `prek-math-009`. The question was "What is 5 − 5?" The screen said "Correct!" and "Fun Fact: 5 minus 5 is 0." It did not show Why.

Shots are in `/opt/cursor/artifacts/kindergarten-math/`.

## For Logan

- The youngest grade label is already Kindergarten in `GRADE_LABELS`. The stored id stays `prek`.
- Side counts, corner counts, the stop-sign octagon, adding zero, and subtracting zero stay out. The public K5 pages do not name them.
- Adding 1 is still the addition drill. K5 also lists combination families 1-10. Say if 2 + 3 and the other families should come back.
- Time, coins, the calendar, one half, and skip counting are on the K5 pages and are not in this bank.
- `docs/abeka-grade-fit.md` lists one fourth for Kindergarten. The 2025 and 2026 K5 pages list one half. This pass did not add a fourth, and it did not edit that doc.
- `scripts/_qa-prek-g1.md` and `scripts/_ship-fn-flow.md` still say Pre-K. They are old notes, not the app, and they mention other subjects. Say if those notes should say Kindergarten.

## Second pass

Rechecked the 75 questions whose text, options, answer, fact, or wrongFact differ from `origin/main`. The bank still has 75 questions. This pass changed 2.

`prek-math-056` and `prek-math-065` used the fun fact "Twins can be the same age." The questions ask about 5 and 5, and about 7 and 7. The facts now say "5 and 5 are the same." and "7 and 7 are the same." Each fact states the answer, so `wrongFact` is left off. `node .cursor/skills/question-bank-review/flags.mjs data/prek/math.json` lists those two because it looks for the option words "They are the same" inside the fact. The facts already say why.

Left for Logan:

- The other fun facts are short true tips, such as "Count steps as you walk." and "Line up toys to see more." The specific reason is in `wrongFact`.
- "Count on your hands." is the tip on just before 15, just after 10, and just before 18, as well as on smaller numbers.
- `prek-math-075` asks what color comes next in red, blue, red, blue. The answer Red is right. The cited K5 number lines cover counting, comparing, before and after, addition families, subtraction of one or all, zero, and the four shapes. The workbook line names number sequences. Say if the color pattern should change.
- Side counts, the stop-sign octagon, adding zero, and subtracting zero stay out.
