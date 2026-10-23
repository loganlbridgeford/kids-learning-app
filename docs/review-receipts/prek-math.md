# Pre-K math review

Reviewed all 75 questions in `data/prek/math.json` on 23 October 2026.

## Counts

These counts overlap. One question can be an accuracy fix and a curriculum change.

- Questions reviewed: 75
- Accuracy fixes: 59
- Fun facts rewritten: 75
- wrongFact added: 58
- Reading-level rewrites: 75
- Curriculum-fit changes: 33

17 questions omit `wrongFact`. Each one is an add-1 fact, and the fun fact already states the sum, as in "1 plus 1 is 2."

The 59 accuracy fixes are 36 facts that taught tens and ones for a one-digit sum, 19 before-or-after questions whose choices included another number on the same side of the target, the circle question whose keyed answer was 0 sides, the ball question whose fact said a circle is not the ball, and 2 equal questions whose choices were not statements.

The 33 curriculum-fit changes left a skill the K4 numbers list does not name. That set is 16 sums where neither addend is 1, 11 sums with 0, 2 questions about 0, the question whose answer was the number before 1, subtraction of 0, a circle side count, and a stop-sign octagon.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| prek-math-001 | What is 5 + 4? The fact told the child to line up tens. | What is 1 + 1? Fact says "1 plus 1 is 2." No wrongFact. |
| prek-math-002 | What number comes before 5? 3 was also a choice. | What number is just before 5? wrongFact says "4 is just before 5." |
| prek-math-060 | What is 6 minus 0? | What is next? 1, 2, 3, ___ |
| prek-math-073 | How many sides does a circle have? Correct answer 0. | Which shape is round? Correct answer Circle. |
| prek-math-075 | How many sides does a stop sign have? The fact named an octagon. | What is next? Red, Blue, Red, Blue, ___ |

## Abeka scope

The K4 numbers list used here is the same in both public files below.

- Homeschool K4 scope and sequence (2025), Numbers section: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/k4-ScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Christian school scope and sequence (2025), Kindergarten 4-year-olds, Numbers: https://static.abeka.com/ABeka/InteractivePDF/SchoolCatalog/2025-Scope-and-Sequence/CS-Scope-and-Sequence-2025.pdf

Checked lines from those pages: count objects, recognize numbers 1 to 20, count by ones to 100, compare larger and smaller, before and after 1 to 20, more or less, largest and smallest, recognize + and =, add 1 to numbers 1 to 9, and recognize circle, square, rectangle, and triangle. Patterns may use colors, shapes, and numbers.

Unverified:

- The pages do not say to count a shape's sides. Side-count questions for the rectangle and the triangle stay so a text item can tell those shapes apart.
- The pages list square and rectangle as two shapes. They do not discuss a square being a rectangle. The rectangle stem says the sides are not all the same, so the Square choice does not also fit.
- The pages do not mention 0. Questions about 0 were removed.
- The K4 numbers section does not list subtraction. The one subtraction item was removed.
- Count by ones to 100 is listed. Before and after items stop at 20, which is the before-and-after band on the page. There is no multiple-choice item for rote counting to 100.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/math.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count, so 17 counts as three.

- Printed digits: mean -0.59, median -0.07, min -2.10, max 1.57
- Spoken numerals: mean 0.61, median -0.04, min -2.10, max 5.52
- Alphabetic tokens: 932
- Dolch pre-primer and primer: 40.2%
- Dolch 220 service words: 64.4%
- Dolch 220 plus the noun list: 64.8%

The spoken max of 5.52 is `prek-math-069` ("just before 18"). The digits 17 and 18 carry the syllables. The same item's printed-digit grade is in the low band with the other before-and-after items.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Words outside the pre-primer and primer lists are mostly the K4 topic words (`number`, `before`, `after`, `rectangle`, `triangle`) and the word `just`, which keeps "just before" from having a second answer.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/math.json` reported 75 questions and 0 missing an explanation.

## Tests

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

`node scripts/test-quiz-uniqueness.mjs`

```
quiz session uniqueness tests PASSED
```

The command also prints an existing Node warning that `js/quiz-engine.js` has no `"type": "module"` in `package.json`. `package.json` was not changed.

`node scripts/test-access.mjs`

```
access rules ok
```

The same Node warning appears for `js/access.js`. `FREE_QUESTIONS_PER_DAY` is still 20. Entitled and grandfathered access still skip the cap.

## Live app

Served `index.html` and drove it in Chrome. Profile Ada, Kindergarten, Math.

Learn, question 1, wrong, `prek-math-049`. The screen said "Not quite. The correct answer is 3." and "Why: 3 is just before 4." It did not show the fun fact "Count steps as you walk."

Learn, question 2, wrong, `prek-math-034`. This item has no `wrongFact`. The screen said "Why: 3 plus 1 is 4." which is the fun fact.

Learn, question 3, correct, `prek-math-065`. The screen said "Fun Fact: Twins can be the same age." It did not say the wrongFact "7 and 7 are the same amount."

Test, question 1, wrong, `prek-math-007`. The screen said "Why: 3 is just after 2."

Test, question 2, correct, `prek-math-061`. This item has no `wrongFact`. The screen said "Fun Fact: 1 plus 5 is 6." A later correct Test item that does have `wrongFact` (`prek-math-057`) also showed only its fun fact. The script checked that text. The saved Test correct shot is the no-`wrongFact` item.

Family Quiz Night, Kindergarten math, wrong, `prek-math-005`. The screen said "Why: 1 is just before 2." and stayed on Next.

Family Quiz Night, correct, `prek-math-021`. The screen said "Yes! +200 points" and "Correct: 6." It did not show Why or the fun fact.

Free cap. 10 Learn questions, then 2 Family Quiz Night questions, then Test. The 20th question shown was Test question 8 (`prek-math-024`). The next Test question opened the parent check, then Unlock All, with the line "Come back tomorrow for 20 more free questions." The stored quota length stayed 20. The header still said "Question 8 of 15" because the 21st question did not paint.

Paid and grandfathered. With 20 charges already stored, an entitled profile opened "What number is just after 2?" and a grandfathered profile opened "What is 1 + 2?" The quota length stayed 20. Neither screen showed the paywall.

Shots are in `/opt/cursor/artifacts/prek-math/`.

## For Logan

- Family Quiz Night wrong answers now wait on Next so the why line can be read. Correct answers still advance on their own.
- Wrong school screens use the label Why. Correct screens still use Fun Fact.
- Spoken grades for 17 and 18 are high. The on-screen digits are not. Say if teens should wait.
- Side counts, zero, and subtraction are called out under Unverified. Say if any of those should come back.
- A square is a rectangle in later geometry. K4 lists them separately, and the stem keeps Square from also being right.
