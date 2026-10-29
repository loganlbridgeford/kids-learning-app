# Grade 4 math review

Reviewed all 293 questions in `data/grade4/math.json` on 23 October 2026.

App grade 4 is Abeka Grade 4. The public page titles that section Grade 4, Arithmetic. The app label for this bank is 4th Grade.

## Counts

These counts overlap. On this bank they do not.

- Questions reviewed: 293
- Accuracy fixes: 0
- Fun facts rewritten: 0
- wrongFact added: 1
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

The question count stays 293. No duplicate was dropped.

Keyed sums, differences, products, quotients, and fraction operations match the stems. No two choices are the same amount when the question asks for one result.

`g4-math-175` asks for the measure of each angle of a rectangle. The fact says the angles are right angles and does not say 90. `wrongFact` says each corner measures 90 degrees. The other facts already say why, so they omit `wrongFact`. The flag list prints 21 other items because the fact uses a word or a spelled-out unit instead of the option text. Those facts name the answer. Examples are "prime," "acute," "90 degrees" for 90°, and "same amount" for "They are equal."

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g4-math-175 | Fact: a rectangle has four right angles. No degree measure. | Same fact. wrongFact: each corner measures 90 degrees. |
| g4-math-008 | Round 18,460 to the nearest thousand. | Left as written. See Unverified. |
| g4-math-072 | Simplify 6/8. Choices include 4/8 and 2/4, which are the same amount. | Left as written. Neither equals the keyed answer 3/4. |

## Abeka scope

Checked lines are from the Grade 4 Arithmetic section of the combined homeschool scope.

- Combined homeschool scope and sequence (2025), Grade 4 Arithmetic: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Single-grade file, not extracted on this machine: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g4-ScopeandSequence2025.pdf

Checked lines. Place value through 100,000,000 and decimals through thousandths. Even and odd. Rounding to the nearest ten, hundred, and dollar. Prime and composite. Factors, GCF, multiples, and LCM. Multiplication facts 0 through 12 and a second factor of up to three digits. Division facts 0 through 12 and two-digit divisors. Fractions added and subtracted with common and uncommon denominators, multiplied, and reduced. Decimals read as fractions and added. Perimeter and area formulas for a square and a rectangle. Acute, right, and obtuse angles, and a protractor. A circle is 360 degrees. Measures convert within the customary system and within the metric system.

Unverified:

- Rounding to the nearest thousand is not in the list. The list says ten, hundred, and dollar. `g4-math-008` stays.
- A straight angle is not named. `g4-math-164` says 180°. Two right angles (`g4-math-167`) do make 180°. Both stay.
- The three angles of a triangle adding to 180° is not named. `g4-math-201` stays.
- The page says to convert measures. It does not print 12 inches in a foot, 16 ounces in a pound, 4 quarts in a gallon, or the other ratios. Those items stay.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade4/math.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count.

- Printed digits: mean 0.04, median 0.08, min -7.83, max 8.25
- Spoken numerals: mean 4.33, median 5.09, min -7.83, max 11.88
- Alphabetic tokens: 4209
- Dolch pre-primer and primer: 38.8%
- Dolch 220 service words: 55.7%
- Dolch 220 plus the noun list: 57.8%

The printed max of 8.25 is `g4-math-168`. The word is protractor, which is the tool the item is teaching. It stays.

The spoken max of 11.88 is `g4-math-052`. Spoken place-value numbers carry the syllables. The printed mean is about grade 0.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs` was run before `wrongFact` was added. It printed the 22 items whose option text is not a substring of the fact. After the edit, `g4-math-175` has `wrongFact`. The other 21 still explain the answer in their own words.

## Tests

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

## For Logan

- Say if nearest thousand, a straight angle, and the 180° triangle should leave the bank.
- Say if the measure conversions should wait until the ratios are on a page we can cite.

## Placement

Grade 4 Arithmetic prints rounding to the nearest ten and hundred, even and odd numbers, and converting measures within the same system. Angles are obtuse, right, and acute. A circle is 360°. The page does not print nearest thousand, a straight angle, or a triangle angle sum.

- `g4-math-008` now rounds 18,460 to the nearest hundred (18,500).
- Removed `g4-math-167` (two right angles make 180°). No grade 1–6 page prints that sum, so it was not moved.
- Removed the 180° straight-angle measure (`g4-math-164`). Grade 5 names straight, so `g5-math-202` asks which name belongs with acute and obtuse. It does not state a degree measure the page does not print.
- Moved the triangle sum (`g4-math-201`) to `g5-math-203`. Grade 5 prints "Sum of angles is 180°."
- Kept measure conversions `g4-math-202` through `g4-math-209`. The page says to convert measures within the same system. It does not print the factors, so no new ratios were added.
- Moved even and odd from grade 5 to `g4-math-220`, `221`, and `222`. Grade 4 prints "Even/odd numbers." The grade 5 section does not.

Bank is 293 questions. Readability: printed digits mean 0.04, median 0.08, min -7.83, max 8.25 (`g4-math-168`). Spoken numerals mean 4.28, median 4.92, min -7.83, max 11.88 (`g4-math-052`). Tokens 4247. Dolch 38.6% / 55.5% / 57.6%.

Source: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g4-ScopeandSequence2025.pdf
