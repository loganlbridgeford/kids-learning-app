# Grade 1 math review

Reviewed all 90 questions in `data/grade1/math.json` on 23 October 2026.

App grade 1 is Abeka Grade 1. The public page titles that section Grade 1, Arithmetic. The app label for this bank is 1st Grade.

## Counts

These counts overlap. One question can be an accuracy fix and a fun-fact edit.

- Questions reviewed: 90
- Accuracy fixes: 82
- Fun facts rewritten: 65
- wrongFact added: 0
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

The question count stays 90. No duplicate was dropped.

The 82 accuracy fixes are 17 before-or-after stems and 65 addition facts. They do not overlap.

17 stems said "comes before" or "comes after" while another choice was also before or after the target. Each of those stems now says "just before" or "just after". One before question was already a single answer (`g1-math-073`, the number before 1). It was left as written.

65 addition facts told the child to line tens up with tens when both addends were a single digit. That sentence is removed. The sum and the subtraction check stay, so the fact still says why the answer is right. `wrongFact` is omitted on every item for that reason. Seven facts keep the tens sentence because one addend is 10, and Grade 1 teaches tens and ones.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g1-math-001 | What number comes after 3? Choices included 5. | What number is just after 3? Fact still says the next number is 4. |
| g1-math-010 | What number comes before 3? Choices included 1. | What number is just before 3? |
| g1-math-002 | Fact told the child to line up tens for 1 + 7. | Fact says "1 + 7 = 8" and the subtraction check. |
| g1-math-007 | What is 4 + 10? Fact lines up tens and ones. | Left as written. 10 has a tens digit. |

## Abeka scope

The Grade 1 arithmetic list used here is the same in both public files below.

- Homeschool Grade 1 scope and sequence (2025), Arithmetic: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g1-ScopeandSequence2025.pdf
- Combined homeschool scope and sequence (2025), Grade 1 Arithmetic: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

Checked lines from the Arithmetic section. Numbers 1 to 1,000. Before and after by ones. Place value for hundreds, tens, and ones. Addition families 1 to 18, including carrying. Subtraction families 1 to 18. The section also names multiplication as repeated addition, fractions (one half, one third, one fourth), money, time, measurement, graphs, and shapes.

Unverified:

- The numbers list starts at 1. It does not name 0. Nine addition facts use 0, and `g1-math-073` asks for the number before 1. Those items stay. The page does not say to drop 0.
- The bank does not ask subtraction, fractions, money, time, or measurement, which the section does list. No questions were added.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade1/math.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count, so 14 counts as two.

- Printed digits: mean 0.30, median -0.07, min -0.07, max 2.29
- Spoken numerals: mean 2.57, median 2.30, min 0.59, max 7.80
- Alphabetic tokens: 940
- Dolch pre-primer and primer: 39.5%
- Dolch 220 service words: 49.1%
- Dolch 220 plus the noun list: 49.1%

The printed max of 2.29 is `g1-math-073` ("comes before 1"). That stem was already a single answer, so it was not rewritten. The spoken max of 7.80 is `g1-math-041` ("7 + 7 = 14"). The digits 7 and 14 carry the syllables. The same item's printed-digit grade sits with the other addition facts, near the bottom of the band.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Words outside the pre-primer and primer lists are mostly the check sentence (`check`, `backward`, `minus`, `returns`) and the number-line words (`number`, `before`, `after`, `just`). `minus` is the subtraction word the check is teaching. `just` keeps "just before" from having a second answer.

`node .cursor/skills/question-bank-review/flags.mjs data/grade1/math.json` reported 90 questions and 0 missing an explanation.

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

Served `index.html` and drove it in Chrome. Profile Ada, 1st Grade, Math, Learning Mode.

Learn, question 2, wrong, `g1-math-077`. The screen said "Not quite. The correct answer is 11." and "Why: 6 + 5 = 11. Check backward: 11 minus 5 returns 6." The tens sentence is gone. This item has no `wrongFact`, so the Why line is the fact.

Learn, question 3, correct, `g1-math-003`. The screen said "Fun Fact: When you count up by 1, the next number after 1 is 2. Each step to the right on a number line adds 1." It did not say Why. The stem on screen was "What number is just after 1?"

Shots are in `/opt/cursor/artifacts/grade1-math/learn-wrong.png` and `/opt/cursor/artifacts/grade1-math/learn-correct.png`.

## For Logan

- `wrongFact` is omitted on this bank because each fact already states the sum or the next number. A wrong answer shows that fact on the Why line. A correct answer shows the same fact on the Fun Fact line.
- The check sentence still says "returns". Say if that word should become "is".
- Zero is called out under Unverified. Say if those nine additions and the number before 1 should leave the bank.
- Spoken grades for 7 and 14 are high. The on-screen digits are not. Say if the check sentence should be shorter.

## Placement

Grade 1 Arithmetic in `g1-ScopeandSequence2025.pdf` starts numbers at 1 and lists addition families 1–18. It does not print 0, and it does not print the word "returns."

- Kept the addition checks. Each one now says "is." `g1-math-002`: "8 minus 7 is 1."
- Removed the nine additions with zero: `g1-math-009`, `015`, `017`, `021`, `036`, `042`, `055`, `078`, `081`. No grade 1–6 arithmetic page prints "add 0," so they were not moved.
- Removed `g1-math-073` (the number before 1) and `g1-math-080` (the number just after 0).
- Left 0 as a wrong choice on `g1-math-003` and `g1-math-056`.

Bank is 79 questions. `node .cursor/skills/question-bank-review/readability.mjs data/grade1/math.json`: printed digits mean -0.20, median -0.72, min -0.72, max 1.89 (`g1-math-010`). Spoken numerals mean 1.97, median 1.89, min -0.07, max 7.14 (`g1-math-041`). Tokens 828. Dolch pre-primer and primer 47.1%, Dolch 220 57.0%, Dolch 220 plus nouns 57.0%.

Source: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g1-ScopeandSequence2025.pdf
