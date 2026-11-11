# Kindergarten science

Follow-up on 24 October 2026. Faith questions stay. Other kindergarten science topics follow the Abeka K5 Science heading. The bank is 58 questions. No replacement questions were added.

## Kept

- `prek-sci-052` Who cares for the animals? God.
- `prek-sci-069` Who designed your body? God.

The other 56 questions use topics named under Science on page 17: senses and body parts, weather, seasons, seeds and plants, animals, and the seashore.

## Removed

17 rows. The Science section does not name these words.

| Id | Question | Why it left |
| --- | --- | --- |
| prek-sci-012 | Why do coats help us in winter? | Page 17 says dressing appropriately, and warm coats for animals. It does not say coats trap heat. |
| prek-sci-014 | What do we call a baby dog? | Baby animal names are listed. Puppy is not. |
| prek-sci-016 | What do birds use to fly? | Bird is listed. Wings are not. |
| prek-sci-019 | What lights the sky during the day? | Sunny and sunshine are listed. This claim is not. |
| prek-sci-020 | Why do we need sleep? | Rest is on page 18, under Health & Safety, not under Science. |
| prek-sci-022 | What do magnets stick to? | Magnets are on page 18, under Motor Skills, not under Science. |
| prek-sci-023 | What falls from clouds when it rains? | Rainy weather is listed. Clouds are not. |
| prek-sci-024 | What can a strong wind do to a hat? | Wind is listed. A hat is not. |
| prek-sci-025 | Which one can hatch into a baby bird? | Hatch from eggs is listed. Hen is not. |
| prek-sci-030 | What do fish live in? | Fish are seashore animals. Living in water is not named. |
| prek-sci-040 | What helps your body stay strong? | Exercise is on page 18, under Health & Safety, not under Science. |
| prek-sci-042 | What do you wear to stay dry in the rain? | Dressing appropriately is listed. Raincoat and umbrella are not. |
| prek-sci-051 | Which animal is a lamb? | Baby animal names are listed. Lamb is not. |
| prek-sci-055 | Where does milk often come from on a farm? | Cows are listed. Milk is not. |
| prek-sci-060 | Which is a plant? | Plants are a unit. Tree is not named. |
| prek-sci-063 | Which animal says “moo”? | Cows are listed. Moo is not. |
| prek-sci-068 | Why do we wash our hands? | Hygiene is on page 17. Germs is not on page 17 or page 18. |

## Abeka scope

Opened the homeschool K5 file: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/k5-ScopeandSequence2025.pdf

- Page 17, Science. God’s World K5. Health and human body, weather, seasons, seeds and plants, animals, and the seashore.
- Page 18. Magnets are under Motor Skills. Rest and exercise are under Health & Safety Skills. Those headings are outside Science.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/science.json`

This bank has no numerals, so the printed-digit and spoken-numeral scores match.

- Printed digits: mean 1.61, median 1.75, min -1.32, max 4.93
- Spoken numerals: mean 1.61, median 1.75, min -1.32, max 4.93
- Alphabetic tokens: 1179
- Dolch pre-primer and primer: 37.8%
- Dolch 220 service words: 53.1%
- Dolch 220 plus the noun list: 65.6%

The max of 4.93 is shared by `prek-sci-036` and `prek-sci-073`. Those lines use the K5 names chicken and starfish.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/science.json` reported 58 questions and 32 whose fact does not quote the option text. Those 32 facts already say why. `wrongFact` was left off.

## Tests

Every `scripts/test-*.mjs` exited 0 on 24 October 2026.

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5535 questions, 4 Bible files unchanged)
```

`node scripts/test-quiz-uniqueness.mjs` passed. `node scripts/test-access.mjs` printed `access rules ok`. `node scripts/test-bible.mjs`, `node scripts/test-ranks.mjs`, `node scripts/test-speech.mjs`, and `node scripts/test-top10.mjs` passed. The Node module warning on several files was already there. `package.json` was not changed.

## Live app

Served `index.html` on port 8765. Profile Ada, Kindergarten, Science.

Learn, question 1, wrong, `prek-sci-052`. The screen said "Not quite. The correct answer is God." and "Why: Animals are under God's care." It did not show Fun Fact.

Learn, question 2, correct, `prek-sci-061`. The screen said "Fun Fact: Windy is a kind of weather." It did not say Why.

Test, question 1, wrong, `prek-sci-071`. The screen said "Why: Some animals grow a warm coat in winter."

Test, question 2, correct, `prek-sci-043`. The screen said "Fun Fact: Some animals make a home in a nest."

Family Quiz Night, grade Kindergarten, subject Science. Wrong, `prek-sci-007`. The screen said "Not this time." "Correct: Ladybug" and "Why: A ladybug is the little bug."

Family Quiz Night, correct, `prek-sci-046`. The screen said "Yes! +200 points" and "Correct: A beach." It did not show a fun fact.

The browser console recorded no errors.

## 11 November 2026

Reviewed all 58 questions again. Nineteen changed in the first pass. The new choices were the same kind of thing as the answer.

Later the same day, the seed-eating questions were replaced with plant questions. The two items that keyed God now key a science fact. God stays in the question or the fact. Odd object choices were replaced with a real alternative. Snow as air, water, and dust stays, because that line is on the K5 science page.

`node .cursor/skills/question-bank-review/readability.mjs data/prek/science.json`

- Printed digits: mean 1.87, median 1.75, min -1.32, max 6.81
- Spoken numerals: mean 1.87, median 1.75, min -1.32, max 6.81
- Alphabetic tokens: 1176
- Dolch pre-primer and primer: 36.3%
- Dolch 220 service words: 53.2%
- Dolch 220 plus the noun list: 64.0%
