# Grade 3 math review

Reviewed all 291 questions in `data/grade3/math.json` on 23 October 2026.

App grade 3 is Abeka Grade 3. The public page titles that section Grade 3, Arithmetic. The app label for this bank is 3rd Grade.

## Counts

These counts overlap. One question can sit in more than one row. On this bank they do not.

- Questions reviewed: 291
- Accuracy fixes: 1
- Fun facts rewritten: 1
- wrongFact added: 0
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

The question count stays 291. No duplicate was dropped.

The one accuracy fix is `g3-math-102`, 0 + 5. The fact told the child to line up tens. Both addends are a single digit, so that sentence is gone. The sum and the subtraction check stay, so the fact still says why. `wrongFact` is omitted.

The other questions passed. Keyed arithmetic matches the operation. Before questions already say "just before", and the other smaller choice is two steps away. Multiplication tables on the page run through 12, and division divisors run through 12, so those items stay.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g3-math-102 | Fact told the child to line up tens for 0 + 5. | Fact says "0 + 5 = 5" and the subtraction check. |
| g3-math-fill008 | Area fact says "15 square centimeters." The option says "15 square cm." | Left as written. The fact names the area. |
| grade3-math-number-017 | Which is greater, 269 or 49? Choices include 318. | Left as written. The stem names the pair. 318 is the sum, not the greater of the pair. |

## Abeka scope

Checked lines are from the Grade 3 Arithmetic section of the combined homeschool scope.

- Combined homeschool scope and sequence (2025), Grade 3 Arithmetic: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Single-grade file, not extracted on this machine: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g3-ScopeandSequence2025.pdf

Checked lines. Place value through 100,000,000. Addition families 1 to 18 and carrying. Subtraction with borrowing, including zeros in the minuend. Multiplication tables 0, 1, 2, 3, 5, 10, then 4, 6 through 9, and 11 through 12, with a second factor of up to two digits. Division tables through 12, with one- and two-digit divisors. Fractions through tenths, equivalent fractions, and reducing. Decimals for money. Measures, including meter, centimeter, mile, and liter. Perimeter by adding sides. Area of rectilinear figures by counting square units. Hexagon. Right angle.

Unverified:

- The section does not say "round." Nearest ten is a Grade 2 money line. `g3-math-fill002` and `g3-math-fill003` round to the nearest ten and stay as review. `g3-math-fill004` rounds 386 to the nearest hundred. That phrase is not on the Grade 2 or Grade 3 pages I read. It stays.
- Even and odd is named in Grade 1, not in this Grade 3 section. The even and odd items stay as review.
- Area on the page is counting square units. The area items use length times width, which is that count. They stay.
- `g3-math-fill021` uses millimeters and kilometers as wrong choices. The length list names centimeter, meter, and mile. The keyed answer is meters, which is named.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade3/math.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count.

- Printed digits: mean 0.62, median 0.53, min -1.79, max 8.80
- Spoken numerals: mean 4.30, median 4.17, min -0.05, max 14.68
- Alphabetic tokens: 4453
- Dolch pre-primer and primer: 37.8%
- Dolch 220 service words: 55.8%
- Dolch 220 plus the noun list: 57.6%

The printed max of 8.80 is `g3-math-fill021`. The words are meters, millimeters, kilometers, and liters. Those are the units the item is teaching. They stay.

The spoken max of 14.68 is `g3-math-fill006` ("500 − 276"). The fact also says 200, 300, and 76. Spoken hundreds carry the syllables. The printed-digit grade for that item is not in the hardest printed list.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade3/math.json` reported 291 questions and 2 whose fact text does not contain the option string. `g3-math-fill008` and `g3-math-fill022` say "square centimeters" where the option says "square cm." Each fact states the area. `wrongFact` is omitted.

## Tests

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

## For Logan

- Say if rounding to the nearest hundred should leave. It is not printed on the pages I read.
- Say if the greater-than items should drop the sum and the difference from the choices.
- `wrongFact` is omitted. Each fact already says why, including the two area facts that spell out "centimeters."

## Placement

Grade 3 Arithmetic prints greater/less than. It does not print rounding. Nearest hundred is on the grade 4 page.

- Removed `g3-math-fill004` (round 386 to the nearest hundred). Grade 4 already asks nearest hundred.
- Left the nearest-ten items. That was not the open choice.
- On the greater-than items, the keyed number is now the largest choice. Sums and differences are out of the choices: `g3-math-fill010`, `grade3-math-number-017`, `035`, `036`, `038`, `041`, `050`.

Bank is 290 questions. Readability: printed digits mean 0.58, median 0.53, min -1.79, max 8.80 (`g3-math-fill021`). Spoken numerals mean 4.28, median 4.17, min -0.05, max 14.68 (`g3-math-fill006`). Tokens 4419. Dolch 37.4% / 55.3% / 57.1%.

Source: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g3-ScopeandSequence2025.pdf
