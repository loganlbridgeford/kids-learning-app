# Pre-K science review

Reviewed all 75 questions in `data/prek/science.json` on 23 October 2026.

App pre-K is the Kindergarten button. For science it maps to Abeka Kindergarten 4-year-olds (K4), the same map the math pilot used. K4 has no separate science textbook. The science scope is the Language Development topic list (animals, senses, health, and the named science topics) plus the health and safety lines in Developmental Skills. Abeka K5 God's World is a different year. It is the first dedicated science text, and it sits in the year before Abeka Grade 1. This bank does not use the K5 list.

Question count stays 75. No duplicate was dropped.

## Counts

These counts overlap. One question can be a curriculum change and a reading rewrite.

- Questions reviewed: 75
- Accuracy fixes: 2
- Fun facts rewritten: 75
- wrongFact added: 42
- Reading-level rewrites: 75
- Curriculum-fit changes: 61

The 2 accuracy fixes are the photosynthesis item whose fact said plants eat light, and the gravity item whose fact said a bigger planet always pulls harder.

42 questions were replaced because the topic is a later Abeka grade (Earth's spin, climate, states of matter, food chains, photosynthesis, carnivore and herbivore, six insect legs, lungs, buoyancy, and the rest of that set). 19 kept stems had a fact or a junk option trimmed because the old sentence taught a later grade (mammal, gills, six legs, degrees Celsius, climate, the moon reflecting the sun, Earth's tilt).

33 questions omit `wrongFact`. On each one the fun fact already says why the keyed answer is right.

The flag script still lists 25 of those 33, because the fact does not quote the option text. A fact can explain the answer without quoting it. Those 25 were left without `wrongFact`.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| prek-sci-001 | Day and night happen because Earth spins. | What is the sky like at night? wrongFact says "The sky is dark at night." |
| prek-sci-009 | Weather versus climate. | Which one is rainy weather? |
| prek-sci-037 | Photosynthesis. The fact said plants eat light. | Which animal is a panda? |
| prek-sci-047 | Stem stays: which animal is an insect? The fact taught six legs and three body parts. | Fact says "An ant is an insect." |
| prek-sci-048 | Gravity. The fact said a bigger planet pulls harder. | Which bird is very big and runs? Correct answer Ostrich. |

## Abeka scope

Checked lines from the K4 Language Development list and the Developmental Skills health lines in the homeschool files below.

- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Homeschool K4 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/k4-ScopeandSequence2025.pdf
- Homeschool scope and sequence book (2025), K4 section: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf

Named science topics used here: apples, eggs, Edison and the light bulb, flowers, garden, magnets, night, jungle, peanuts, pond, rain forest, rubber, sea, spring and fall, summer and winter, vegetables, water, wind and weather, zinnias. Named animals include ants, arctic animals, bears, butterflies, birds, cats, camels, ducks, dogs, hummingbirds, insects, jellyfish, koalas, ladybugs, lambs, mice, ostriches, pandas, rabbits, reptiles, underground animals, and woodpeckers. Senses on the page are tasting, smelling, seeing, hearing, and touching. Health lines used here are rest, exercise, and washing hands. Rainbow is on the miscellaneous list.

The Christian school scope file was not opened for this grade.

Unverified:

- The K4 list names dogs. It does not name a baby dog. Baby animal names are a K5 science line. The puppy question stays.
- The list names insects. It does not name honey. The bee question stays.
- The list names night. It does not name the sun. The daytime-sun question stays as the plain meaning of day.
- The list names the farm. It does not name cows. The milk question and the moo question stay.
- The list names the sea and the pond. It does not name fish. The fish questions stay.
- The list names water and the garden. Grade 1 is the page that says seeds need sunlight. The plant question still says water and sunlight.
- The list names arctic animals. The polar bear in that fun fact is not named on the page.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/science.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count. This bank has no numerals, so the two scores match.

- Printed digits: mean 1.59, median 1.03, min -2.10, max 6.94
- Spoken numerals: mean 1.59, median 1.03, min -2.10, max 6.94
- Alphabetic tokens: 1764
- Dolch pre-primer and primer: 37.2%
- Dolch 220 service words: 51.4%
- Dolch 220 plus the noun list: 63.7%

The max of 6.94 is `prek-sci-075` ("butterfly", "colorful"). Those are the teaching words. They were not swapped out to raise the Dolch percentage. The same pattern sits on `prek-sci-056` (caterpillar, butterfly, moth) and `prek-sci-073` (jellyfish, tentacles).

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/science.json` reported 75 questions and 25 missing an explanation. Those 25 facts already say why. `wrongFact` was left off.

## Tests

`node scripts/test-question-schema.mjs` on 23 October 2026, after this edit:

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

`node scripts/test-quiz-uniqueness.mjs`

```
quiz session uniqueness tests PASSED
```

`node scripts/test-access.mjs`

```
access rules ok
```

Both commands also print an existing Node warning that `js/quiz-engine.js` and `js/access.js` have no `"type": "module"` in `package.json`. `package.json` was not changed. `FREE_QUESTIONS_PER_DAY` is still 20. Bible files were not edited.

## Live app

Served `index.html` on port 8765 and drove it in Chrome. No learner profile. School, Kindergarten, Science, Learning Mode.

Learn, question 2, wrong, `prek-sci-064`. The screen said "Not quite. The correct answer is They change color." and "Why: Many leaves change color in the fall." It did not show the fun fact "Fall comes after summer."

Learn, question 3, correct, `prek-sci-045`. This item has a `wrongFact` ("A snake is a reptile."). The screen said "Fun Fact: A snake has no legs." It did not say Why and it did not show the wrongFact.

Shots:

- `/opt/cursor/artifacts/prek-science/learn-wrong-why.png`
- `/opt/cursor/artifacts/prek-science/learn-correct-fun-fact.png`
- `/opt/cursor/artifacts/prek-science/drive-log.txt`

## For Logan

- Say if pre-K science should follow K5 God's World instead of the K4 language list. K5 would put five senses, weather, seasons, seeds, animals, and the seashore in this bank, and Grade 1 would stay Discovering God's World.
- The unverified rows above can be cut if you want the bank to use only words the K4 page names.
- Insect leg counts, mammal classes, and the water-cycle words wait for later grades, where Abeka names them.
