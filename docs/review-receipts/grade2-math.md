# Grade 2 math review

Reviewed all 120 questions in `data/grade2/math.json` on 23 October 2026.

App grade 2 is Abeka Grade 2. The public page titles that section Grade 2, Arithmetic. The app label for this bank is 2nd Grade.

## Counts

These counts overlap. One question can be a curriculum change and a fun-fact edit.

- Questions reviewed: 120
- Accuracy fixes: 2
- Fun facts rewritten: 11
- wrongFact added: 3
- Reading-level rewrites: 5
- Curriculum-fit changes: 5

The question count stays 120. No duplicate was dropped.

The 2 accuracy fixes are the skip-count stem and one addition fact. `g2-math-030` asked what comes after 15 when counting by 5s, and 25 was also a choice. The stem now says "just after". `g2-math-049` is 0 + 5, and the fact told the child to line up tens. Both addends are a single digit, so that sentence is gone. The other 31 addition facts keep the tens sentence because the addends have tens.

The 5 curriculum changes replace work the Grade 2 arithmetic list does not name. Multiplication tables on the page are 0, 1, 2, 3, 5, and 10. Division tables are 2, 3, 5, and 10. Area is not in the section. Perimeter of a rectangle is.

`wrongFact` is on three items whose facts do not state the keyed answer. Every other fact already says why, including `g2-math-001` ("it is odd"), `g2-math-053` (2 rows of 6 is 12, written 2 × 6), and `g2-math-063` ("centimeters"). The flag script is case-sensitive, so those three still print. The facts explain the answer.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g2-math-030 | Skip-count by 5s: what comes after 15? Choices included 25. | What comes just after 15? |
| g2-math-034 | What is 8 × 4? | What is 10 × 3? The 10 table is on the page. |
| g2-math-025 | What is 24 ÷ 6? | What is 30 ÷ 5? Division tables are 2, 3, 5, and 10. |
| g2-math-038 | Area of rectangle 6 by 3? | Perimeter of rectangle 5 by 4? The distance around is 18. The area is 20. |
| g2-math-054 | Fact called the endings "the even club" and did not list them. | Fact says even numbers split in two. wrongFact lists 0, 2, 4, 6, or 8. |

`g2-math-058` moved from 9 × 4 to 10 × 4. `g2-math-060` moved from 16 ÷ 4 to 16 ÷ 2.

## Abeka scope

- Homeschool Grade 2 scope and sequence (2025), Arithmetic: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g2-ScopeandSequence2025.pdf
- Combined homeschool scope and sequence (2025), Grade 2 Arithmetic: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

Checked lines from the Arithmetic section. Addition families 1 to 18 and carrying through ten-thousands. Subtraction families 1 to 18 and borrowing through four digits, including subtracting 0. Numbers through 100,000. Counting by ones, twos, threes, fours, fives, tens, and twenty-fives. Place value through hundred thousands. Round to the nearest ten. Multiply by 0 and 1, and tables 0, 1, 2, 3, 5, and 10. Divide by 1, and tables 2, 3, 5, and 10. Fractions one half, one third, and one fourth, including a fractional part of a whole number. Time, coins through a half dollar, length in inches and centimeters, symmetry, and perimeter of a rectangle and a square. Vertices of plane shapes.

Unverified:

- The time table names hours and days. It does not print 24. `g2-math-016` stays.
- The time table names minutes and hours. It does not print 60. `g2-math-031` stays. Its line about old number systems counting by 60 is not on the page.
- "Expanded form" is not the phrase on the page. `g2-math-024` stays because it asks for tens and ones, which are named.
- "Array" is not the word on the page. `g2-math-053` stays because it is 2 equal rows, which is multiplication.
- A number line is not named. `g2-math-090` stays because it is 40 + 10.
- Rounding to the nearest ten is printed under money. `g2-math-018` and `g2-math-028` round 32 and 47, not dollars.
- Even and odd is named in Grade 1 counting. The Grade 2 introduction says Arithmetic 2 reviews prior learning. The even and odd items stay.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade2/math.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count, so 17 counts as three.

- Printed digits: mean 0.79, median 0.53, min -1.79, max 6.58
- Spoken numerals: mean 4.49, median 5.10, min -0.05, max 9.37
- Alphabetic tokens: 1809
- Dolch pre-primer and primer: 43.8%
- Dolch 220 service words: 56.2%
- Dolch 220 plus the noun list: 57.6%

The printed max of 6.58 is `g2-math-063` ("centimeters"). That is the unit the item is teaching. A shorter sentence made the formula higher, because one long word sits in a short line. The sentence on screen is "A pencil is a few centimeters long." `g2-math-087` is 5.88 because the fact names repeated addition and multiplication. Those words stay.

The spoken max of 9.37 is `g2-math-066` ("55 − 17 = 38") and `g2-math-076` ("100 − 26 = 74"). The spoken forms of 17, 55, and 74 carry the syllables. The same items' printed-digit grades sit with the other subtraction facts.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade2/math.json` reported 120 questions and 3 whose fact text does not contain the option string. Those three are decided above. Each fact says why.

## Tests

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

## For Logan

- Three items have `wrongFact`: half past 3, even endings, and a line of symmetry. The rest omit it because the fact already says why.
- Say if 8 × 4, 9 × 4, 24 ÷ 6, and 16 ÷ 4 should come back. The tables on the page do not include 4, 6, 8, or 9.
- Say if area should come back. The section names perimeter and does not name area.
- The 24-hour day, the 60-minute hour, expanded form, arrays, and the number line are under Unverified.

## Second pass

Rechecked the 13 questions that differ from `question-bank/wrong-fact-pilot`. The other 107 were not opened. Unverified lines above were left as written.

Two facts were wrong.

| Id | Before | After |
| --- | --- | --- |
| g2-math-054 | Even numbers split in two. | Even numbers split into two equal groups. |
| g2-math-063 | A pencil is a few centimeters long. | A new pencil is about 19 centimeters long. |

Odd numbers also split in two. Two equal groups is the even test. That sentence still does not list 0, 2, 4, 6, or 8, so `wrongFact` stays.

A new pencil is about 19 centimeters (7.5 inches). It is not a few centimeters long. The fact names centimeters, so `wrongFact` stays off. The flag list still prints `g2-math-063` because the option says `Centimeters`.

The other 11 changed questions were left as written. Each has one correct option. Each fact is true and on the question. `wrongFact` stays on half past 3 and the line of symmetry. Those facts do not name the keyed choice, and the two sentences are not the same.

`node .cursor/skills/question-bank-review/readability.mjs data/grade2/math.json` after these two edits:

- Printed digits: mean 0.80, median 0.53, min -1.79, max 6.90
- Spoken numerals: mean 4.51, median 5.10, min -0.05, max 9.37
- Alphabetic tokens: 1811
- Dolch pre-primer and primer: 43.8%
- Dolch 220 service words: 56.2%
- Dolch 220 plus the noun list: 57.6%

The printed max of 6.90 is still `g2-math-063`. The words are centimeters and kilometers, the units the item is teaching. It stays. `g2-math-054` prints at 4.57. The new words are equal and groups.

`g2-math-038` was "Perimeter of rectangle 6 by 3?" The perimeter is 18 and the area is 18, so both ways land on the keyed number. The stem is now "Perimeter of rectangle 5 by 4?" Two sides of 5 and two sides of 4 are 5 + 4 + 5 + 4 = 18. The area is 20. The choices are 18, 9, 20, and 10. Only 18 is the distance around. 20 is the area, 9 is 5 + 4, and 10 is 5 + 5.

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

## Placement

Grade 2 Arithmetic multiplies tables 0, 1, 2, 3, 5, and 10, and divides by 1 and tables 2, 3, 5, and 10. Perimeter is rectangle and square. The page names seconds, minutes, hours, days, months, and a year. It does not print 24, 60, area, expanded form, array, or number line.

- Kept the on-table replacements: `g2-math-034` (10 × 3), `g2-math-058` (10 × 4), `g2-math-025` (30 ÷ 5), `g2-math-060` (16 ÷ 2). Did not put 8 × 4, 9 × 4, 24 ÷ 6, or 16 ÷ 4 back. Those facts are already in grade 3.
- Kept `g2-math-038`, perimeter of a 5 by 4 rectangle (18). Area stays out. Grade 3 counts square units. Grade 4 uses area formulas.
- Removed `g2-math-016` (hours in a day) and `g2-math-031` (minutes in an hour). The combined book prints 24-hour time under Intermediate Mathematics, past grade 6.
- Moved `g2-math-024` (53 in expanded form) to `g5-math-201`. Grade 5 prints "In expanded form."
- Rewrote `g2-math-053` to "What is 2 × 6?" and `g2-math-090` to "What is 40 + 10?" so the array and the number line are gone.
- The 10 × 4 check now divides by 10. The 2 × 4 and 3 × 4 checks divide by 2 and 3 and name the other factor (4).

Bank is 117 questions. Readability: printed digits mean 0.71, median 0.53, min -1.94, max 6.90 (`g2-math-063`). Spoken numerals mean 4.47, median 5.10, min 0.05, max 9.37 (`g2-math-066`). Tokens 1718. Dolch 44.2% / 56.3% / 57.7%.

Sources: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g2-ScopeandSequence2025.pdf and https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
