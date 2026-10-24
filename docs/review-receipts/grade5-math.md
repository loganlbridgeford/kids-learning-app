# Grade 5 math review

Reviewed all 276 questions in `data/grade5/math.json` on 23 October 2026.

App grade 5 is Abeka Grade 5. The public page titles that section Grade 5, Arithmetic. The app label for this bank is 5th Grade.

## Counts

These counts overlap. The ten fact fixes are both accuracy fixes and fun-fact rewrites.

- Questions reviewed: 276
- Accuracy fixes: 10
- Fun facts rewritten: 10
- wrongFact added: 0
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

The question count stays 276. No duplicate was dropped.

The 10 accuracy fixes are `g5-math-036` through `g5-math-045`. Each stem asks for a fraction of a whole number, and the keyed answer was already right. The fact wrote the fraction as division of the two numerators and then said that quotient was the answer. `1/2 of 8` is 4, but `1 ÷ 2` is not 4. The new fact multiplies and says how the groups split. The fact states the answer, so `wrongFact` is omitted.

The flag list printed one other item, `g5-math-184`. The fact says `5×5` and the option says `5 × 5`. The fact already says an exponent of 2 means the base times itself. `wrongFact` is omitted.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g5-math-036 | Fact: 1 ÷ 2 = 4, and groups of 2 fit into 1. | Fact: (1/2) × 8 = 4. Split 8 into 2 groups of 4, then take 1. |
| g5-math-039 | Fact: 3 ÷ 4 = 6, and groups of 4 fit into 3. | Fact: (3/4) × 8 = 6. Split 8 into 4 groups of 2, then take 3. |
| g5-math-184 | What does 5² mean? Fact says 5×5 = 25. | Left as written. The fact names the answer. |
| g5-math-195 | Choices included 9 and 27/3. 27/3 equals 9. | 27/3 is now 18. The area is still 6. 9, 18, and 11 do not equal 6. |

## Abeka scope

Checked lines are from the Arithmetic section of the single-grade file.

- Homeschool Grade 5 scope and sequence (2025), Arithmetic: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g5-ScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Combined homeschool scope and sequence (2025), not extracted on this machine: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf

Checked lines. Order of operations. Fractions added and subtracted with common and uncommon denominators, including mixed numbers, and multiplied and divided. Decimals through thousandths, added, subtracted, multiplied, compared, rounded, and changed to fractions. Place value of whole numbers. Rounding. Exponents, bases, and squares. Volume of a rectangular prism. Area formulas for a rectangle and a square. Measures named on the page: inch, foot, yard, mile, millimeter, centimeter, meter, gram, kilogram, cup, quart, and the time table of minute and hour. Ordered pairs. A variable, and expressions such as a number more than another.

Unverified:

- Even and odd is not named in this section. The introduction says Arithmetic 5 reviews prior concepts. The even and odd items stay.
- The page names the units. It does not print 12 inches in a foot, 3 feet in a yard, 100 centimeters in a meter, 10 millimeters in a centimeter, 1000 grams in a kilogram, 4 cups in a quart, or 60 minutes in an hour. Those items stay.
- "Just before" is not the phrase. The before items stay because they are one less, and comparing is named.
- The pieces facts say "2ths" and "3ths" beside a correct equation (`g5-math-116` and the items after it). They stay.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade5/math.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count.

- Printed digits: mean 0.17, median 0.53, min -6.29, max 4.12
- Spoken numerals: mean 3.00, median 2.67, min -6.29, max 10.68
- Alphabetic tokens: 4177
- Dolch pre-primer and primer: 36.2%
- Dolch 220 service words: 54.6%
- Dolch 220 plus the noun list: 55.4%

The printed max of 4.12 is `g5-math-175`. The words are centimeters and meters, which are the units the item is teaching. They stay.

The spoken max of 10.68 is `grade5-math-subtraction-045` ("122 - 11 = 111"). Spoken hundreds carry the syllables. The printed-digit grade for that item is not in the hardest printed list.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade5/math.json` was run after the fact edits. It reported 276 questions and 1 whose fact text does not contain the option string. That one is `g5-math-184`, decided above. The ten false facts were not on that list, because each false sentence still contained the keyed digit.

## Tests

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

## Live app

Served `index.html` and drove it in Chrome. Profile Ada, 5th Grade, Math, Learning Mode, All of them.

Learn, question 1, wrong, `g5-math-005`. The screen said "Not quite. The correct answer is 5/6." and "Why: 1/2 + 1/3 = 5/6. Find a common denominator, rewrite both fractions, then add the numerators. Never add the denominators." This item has no `wrongFact`, so the Why line is the fact.

Learn, question 2, correct, `g5-math-179`. The screen said "Fun Fact: 1 yard = 3 feet, so 3 × 3 = 9 feet." It did not say Why.

Shots are in `/opt/cursor/artifacts/grade5-math/learn-wrong-why.png` and `/opt/cursor/artifacts/grade5-math/learn-correct-fun-fact.png`.

## For Logan

- Say if even and odd should leave. It is not printed in the Grade 5 arithmetic section.
- Say if the measure ratios should wait until the numbers are on a page we can cite.
- The pieces facts say "2ths" next to a correct equation. Say if that word should become "halves."

## One answer

`g5-math-195` asks for the area of a 2/3 m by 9 m rectangle. (2/3) × 9 = 6. The choices were 9, 6, 27/3, and 11. 27/3 equals 9, so two choices were the same amount. 27/3 is now 18, from 2 × 9 before dividing by 3. The stem is still "A rectangle is 2/3 m by 9 m. Area?" The choices are 9, 6, 18, and 11. Only 6 is the area.

## Placement

Grade 5 Arithmetic prints expanded form, rounding of whole numbers, greater than, a variable, mean, median, mode, and range, a number line for comparing fractions, acute, obtuse, and straight angles, a triangle sum of 180°, converting measures, the volume formula for a rectangular prism, and the cube with face, edge, and vertex. The section does not name even and odd.

- Piece facts `g5-math-116` through `123` now say halves, thirds, fourths, and fifths. The equations are the same.
- Kept measure ratios `g5-math-174` through `181`. The page says to convert measures within the same system. No new ratios were added.
- Added `g5-math-201` (53 in expanded form, from grade 2), `g5-math-202` (straight belongs with acute and obtuse), `g5-math-203` (triangle angles add to 180°), `g5-math-204` and `205` (mode, from grade 6), `g5-math-206` (a cube has 6 faces; the net was not on a grade 1–6 page), and `g5-math-207` (which number makes x > 4 true).
- Even and odd left for grade 4. Volume items already in this bank stayed.

Bank is 280 questions. Readability: printed digits mean 0.20, median 0.53, min -6.29, max 4.43 (`g5-math-203`). Spoken numerals mean 3.01, median 2.62, min -6.29, max 10.68 (`grade5-math-subtraction-045`). Tokens 4219. Dolch 36.2% / 54.6% / 55.4%.

Source: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g5-ScopeandSequence2025.pdf
