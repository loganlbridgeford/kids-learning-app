# Grade 6 math review

Reviewed all 262 questions in `data/grade6/math.json` on 23 October 2026.

App grade 6 is Abeka Grade 6. The public page titles that section Grade 6, Arithmetic. The app label for this bank is 6th Grade.

## Counts

These counts overlap. On this bank they do not.

- Questions reviewed: 262
- Accuracy fixes: 0
- Fun facts rewritten: 0
- wrongFact added: 1
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

The question count stays 262. No duplicate was dropped.

`g6-math-142` asks what `x < 0` means. The fact says negative numbers sit to the left of zero. That is true, and it does not say why "all numbers left of 0" is the answer instead of "just the number −1". `wrongFact` says the inequality means every number to the left of zero. The fun fact is unchanged.

Eight other facts do not contain the option string. Each one already says why. A minus sign in the fact is `−` and the option uses `-`. `g6-math-191` says a statistical question expects many heights, not one fact. `wrongFact` is omitted on those eight.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g6-math-142 | Fact: negative numbers sit to the left of zero. No `wrongFact`. | Same fact. wrongFact: x < 0 means all numbers to the left of zero, not only −1. |
| g6-math-111 | Fact: −5 + −4 = −9. Option text is -9. | Left as written. The fact names the sum. |
| g6-math-191 | Which is a statistical question? Fact says many heights, not one fact. | Left as written. See Unverified. |
| g6-math-046 | Choices included 1/9 and 2/18. 2/18 equals 1/9. | 2/18 is now 12. The quotient is still 4. 1/9, 12, and 1/4 do not equal 4. |

## Abeka scope

Checked lines are from the Arithmetic section of the single-grade file.

- Homeschool Grade 6 scope and sequence (2025), Arithmetic: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g6-ScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Combined homeschool scope and sequence (2025), not extracted on this machine: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf

Checked lines. Ratios, proportions, scale drawings, and unit rates. Greatest common factor, least common multiple, and prime factors. Percent of a number, percent as a fraction or decimal, discount, sales tax, tip, and percent of increase or decrease. Equations, including two-step equations, and negative numbers. Exponents and squares. Area of a rectangle, square, parallelogram, triangle, and circle. Circumference. Perimeter of a polygon, and a hexagon. Mean, median, and range.

Unverified:

- "Statistical question" is not on the page. Mean, median, and range are. `g6-math-191` stays.
- Absolute value is not named. `g6-math-108` and `g6-math-109` stay.
- Quadrant numbers are not named. Ordered pairs are a Grade 5 line, and Grade 6 names flipping shapes. The quadrant and reflection items stay.
- Solving an inequality is not named. Grade 5 names greater than and less than. The inequality items stay, including `g6-math-142`.
- Surface area is not named. `g6-math-169` stays.
- A net of a cube is not named. Cube faces are a Grade 5 line. `g6-math-177` stays.
- Mode is named in Grade 5. The Grade 6 statistics line says range, mean, median, and ranked. The mode items stay as review.
- Volume is a Grade 5 formula. It is not repeated on the Grade 6 list. The volume items stay as review.
- `g6-math-168` names the Pythagorean theorem. That theorem is not on the page. The area equation is right, so the fact stays.
- Multiplying and dividing negative numbers is not spelled out. The page lists negative numbers. Those items stay.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade6/math.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count.

- Printed digits: mean 0.69, median 0.54, min -3.27, max 5.47
- Spoken numerals: mean 4.33, median 4.00, min -2.03, max 11.09
- Alphabetic tokens: 4142
- Dolch pre-primer and primer: 38.1%
- Dolch 220 service words: 53.5%
- Dolch 220 plus the noun list: 54.7%

The printed max of 5.47 is `g6-math-142`. The sentence is the inequality and the new `wrongFact`. It sits at this grade. It stays.

The spoken max of 11.09 is `grade6-math-subtraction-017` ("574 - 470 = 104") and five other subtraction facts with the same spoken grade. Spoken hundreds carry the syllables. The printed-digit grades for those items are not in the hardest printed list.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade6/math.json` was run after `wrongFact` was added. It reported 262 questions and 8 whose fact text does not contain the option string. Those eight are decided above.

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

Served `index.html` and drove it in Chrome. Profile Ada, 6th Grade, Math, Learning Mode, All of them.

Learn, question 1, wrong, `g6-math-182`. The screen said "Not quite. The correct answer is 7." and "Why: Median is the middle value when ordered. 7 sits in the middle." This item has no `wrongFact`, so the Why line is the fact.

Learn, question 2, correct, `g6-math-041`. The screen said "Fun Fact: -4 × 3 = -12. A negative times a positive is negative; two negatives make a positive. Here the product is negative." It did not say Why.

Shots are in `/opt/cursor/artifacts/grade6-math/learn-wrong-why.png` and `/opt/cursor/artifacts/grade6-math/learn-correct-fun-fact.png`.

## For Logan

- Say if the statistical question, absolute value, quadrants, inequalities, surface area, and the cube net should leave. They are not printed on the Grade 6 arithmetic page.
- Say if mode and volume should stay as Grade 5 review.
- Say if the Pythagorean sentence on `g6-math-168` should come off. The area equation is already right.

## One answer

`g6-math-046` asks "What is 2/3 ÷ 1/6?" Keep-change-flip gives (2/3) × (6/1) = 4. The choices were 1/9, 2/18, 4, and 1/4. 2/18 equals 1/9, so two choices were the same amount. 2/18 is now 12, from 2 × 6 before dividing by 3. The choices are 1/9, 12, 4, and 1/4. Only 4 is the quotient.

## Placement

Grade 6 Arithmetic prints statistics as range, mean, median, and ranked. It prints area formulas for the rectangle, square, parallelogram, triangle, and circle. It prints negative numbers and solving equations. It does not print a statistical question, absolute value, quadrants, inequalities, surface area, a cube net, mode, volume, or the Pythagorean theorem. The combined book places absolute value, surface area, quadrants, the Pythagorean theorem, inequality solving, and 24-hour time in Intermediate Mathematics, which is past grade 6.

- Removed quadrants `g6-math-062`, `196`, `197`; absolute value `108`, `109`; inequalities `140`, `142`, `145`; surface area `169`; volume `170`, `175`, `178`, `180`; and the statistical question `191`.
- Moved mode `183` and `187` to `g5-math-204` and `205`. Grade 5 names mode. This page does not.
- Moved `g6-math-138` (which number makes x > 4 true) to `g5-math-207`. Grade 5 prints greater than, number sentences, and a variable. The other inequality items were not moved.
- Rewrote the cube net `g6-math-177` as `g5-math-206` (how many faces a cube has). Grade 5 names the cube and the face.
- Volume stays in grade 5, which prints the rectangular-prism formula. These grade 6 volume items were not copied again.
- `g6-math-168` keeps the triangle area: half of 3 × 4 is 6. The Pythagorean sentence is off. `g6-math-119` and `121` no longer mention absolute value.

Bank is 244 questions. Readability: printed digits mean 0.58, median 0.53, min -3.27, max 5.36 (`g6-math-120`). Spoken numerals mean 4.40, median 4.00, min -2.03, max 11.09 (`grade6-math-subtraction-017`). Tokens 3842. Dolch 38.7% / 54.1% / 55.3%.

Sources: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g6-ScopeandSequence2025.pdf and https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
