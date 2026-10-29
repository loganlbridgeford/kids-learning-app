# Grade 1 science review

Reviewed all 80 questions in `data/grade1/science.json` on 23 October 2026.

App grade 1 is the 1st Grade button. It maps to Abeka Grade 1. The science text on that page is Discovering God's World. Health, Safety, and Manners 1 is a separate reader. This review uses the Science section. A few health-reader items stay and are marked unverified.

Question count stays 80. No duplicate was dropped.

## Counts

These counts overlap. One question can be a curriculum change and a reading rewrite.

- Questions reviewed: 80
- Accuracy fixes: 0
- Fun facts rewritten: 55
- wrongFact added: 32
- Reading-level rewrites: 58
- Curriculum-fit changes: 42

No keyed answer was factually wrong. The seed question was changed because Abeka Grade 1 says seeds need sunlight, water, and soil. The old correct answer left sunlight out.

31 questions were replaced because the topic is a later grade (food chains, states of matter, climate, photosynthesis, habitats, buoyancy, human lungs, and the water-cycle words). 11 kept stems had a fact trimmed because it taught a later grade (gills, climate, Celsius, Earth's tilt, the moon reflecting the sun, the sun as a star).

48 questions omit `wrongFact`. On each one the fun fact already says why the keyed answer is right.

The flag script lists 25 of those, because the fact does not quote the option text. Those facts still say why. `wrongFact` was left off.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g1-sci-008 | Which tool measures temperature? | Which one is a ramp? |
| g1-sci-027 | Weather versus climate. | What do many trees do in the fall? |
| g1-sci-042 | The process was named photosynthesis. | Which one can plants give us? Correct answer Food. |
| g1-sci-053 | Which animal is cold-blooded and often lays eggs? | Which animal has tusks? Correct answer An elephant. |
| g1-sci-063 | Seeds need water, warmth, and air. The fact said a seed can start on a wet paper towel. | Seeds need sunlight, water, and soil. |

## Abeka scope

Checked lines from the Grade 1 Science section in the homeschool files below.

- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Homeschool Grade 1 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g1-ScopeandSequence2025.pdf
- Homeschool scope and sequence book (2025), Grade 1 science: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf

The science text is Discovering God's World. Checked topics: five senses and sense organs, push and pull, magnets, wheels, ramps, levers, animals that are born and drink milk, animals that hatch, elephants, ducks, turtles, owls (herbivore, carnivore, omnivore), insects (six legs, three body parts, ants), plant parts, seeds need sunlight, water, and soil, seasons, and stewardship activities such as a bird feeder and a bean garden.

The Christian school scope file was not opened for this grade.

Unverified:

- Sleep, washing hands, and breathing air are in the Health reader, not in the Science section. Those questions stay.
- The page does not name fish, cows, apples, rain, snow, or the moon. Those questions stay as plain examples of animals, plants, and seasons.
- The page does not name shadows or say that ice is cold. Those questions stay.
- Leaves catching sunlight is the plant-parts list plus the seed line that names sunlight. The page does not say "leaves catch sunlight" in those words.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade1/science.json`

Printed digits and spoken numerals match. This bank has no numerals left in the scored text.

- Printed digits: mean 2.34, median 2.28, min -2.10, max 7.78
- Spoken numerals: mean 2.34, median 2.28, min -2.10, max 7.78
- Alphabetic tokens: 2110
- Dolch pre-primer and primer: 34.1%
- Dolch 220 service words: 49.7%
- Dolch 220 plus the noun list: 56.7%

The max of 7.78 is `g1-sci-003` ("vibrations"). That is the teaching word for the sound item. It was not swapped out to raise the Dolch percentage. `g1-sci-055` stays high because "hibernate" is the Grade 1 winter word.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade1/science.json` reported 80 questions and 25 missing an explanation. Those 25 facts already say why.

## Tests

`node scripts/test-question-schema.mjs` on 23 October 2026, after this edit:

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

## For Logan

- Say if the Health reader items (sleep, washing hands, breathing) should leave the science bank.
- Say if unnamed examples (fish, cows, apples, rain, snow, the moon) should leave too.
- States of matter, climate, photosynthesis, and the water-cycle words wait for the grades where Abeka names them.
