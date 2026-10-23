# Pre-K history review

Reviewed all 78 questions in `data/prek/history.json` on 23 October 2026. The question count is still 78. No duplicate was dropped.

## Grade map

The app calls `prek` Kindergarten. Abeka splits that year into K4 and K5. This bank follows K4, the same map the math pilot used. K5 has the Social Studies course. K4 does not.

| App grade | Abeka grade |
| --- | --- |
| prek | K4, 4-year-olds |
| grade1 | Grade 1 |
| grade2 | Grade 2 |
| grade3 | Grade 3 |
| grade4 | Grade 4 |
| grade5 | Grade 5 |
| grade6 | Grade 6 |

Grade 1 and up are confirmed in their own receipts as those files are reviewed. The K4 and Grade 1 pages are different courses.

## Counts

These counts overlap. One question can be a curriculum change and a reading rewrite.

- Questions reviewed: 78
- Accuracy fixes: 2
- Fun facts rewritten: 78
- wrongFact added: 2
- Reading-level rewrites: 78
- Curriculum-fit changes: 74

The 2 accuracy fixes were inside topics K4 does not name. One fact said the Atlantic and Pacific are the two oceans that border the United States. The Arctic also borders Alaska. One fact gave red, white, and blue official meanings the flag law does not state.

74 questions left a topic the K4 pages do not name, or changed "mail carrier" to the page's "letter carrier." Three helper questions kept their stems. Doctors and nurses, police officers, and firefighters are on the K4 helper list. Their facts were shortened.

76 questions omit `wrongFact`. The fun fact already says why. Two questions keep a short aside as the fun fact and put the why in `wrongFact`.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| prek-hist-004 | Who was the first President? George Washington. | Which place do we learn about? Canada. |
| prek-hist-012 | How many stars are on the current U.S. flag? 50. | A patriotic song is about our what? Country. |
| prek-hist-013 | Who delivers letters? Mail carriers. | Who delivers letters? A letter carrier. |
| prek-hist-027 | Oceans are large bodies of salt water. The fact named only two oceans on the U.S. border. | We learn about Israel. Which one is Israel? |
| prek-hist-052 | Who puts out fires? Firefighters. The fact was two clauses. | Same question. Fact is "Firefighters put out fires." |

## Abeka scope

Read the whole K4 file. It has no History and Geography section. Social topics are in Language Development, safety skills, character skills, and music.

- Homeschool K4 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/k4-ScopeandSequence2025.pdf
- Full homeschool scope, used to see that America, the flag, and globe skills start in K5: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Christian school scope (2025), same K4 helper list, country list, character list, and holiday and patriotic songs: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/SchoolSS/ChristianSchoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

Checked lines from the K4 pages:

- Community helpers: doctor, dentist, firefighter, letter carrier, nurse, pastor, police officer, veterinarian.
- Countries: Canada, England, Israel, Japan, Australia, Mexico, The Netherlands, and the land of Africa.
- Family, neighbors, manners, buses, boats, cars, and kitchen safety.
- Home safety, playground safety, community safety, and obeying traffic signs.
- Hygiene, nutrition, rest, and exercise.
- Character traits, including kindness, courtesy, obedience, truthfulness, respect, helpfulness, cheerfulness, thoughtfulness, and generosity.
- Music includes holiday songs and patriotic songs. The song titles are not named.

K5 Social Studies, not used for this bank, names Christopher Columbus, the Pilgrims, George Washington, Abraham Lincoln, the flag, the Liberty Bell, the Statue of Liberty, 50 states, cardinal directions, 7 continents, and 4 oceans.

Unverified:

- The K4 pages name each helper and do not define the job. Questions use the ordinary job.
- The pages name family, neighbor, holiday, bus, boat, and car, and do not define them. Questions use the ordinary meaning.
- The pages list character traits as stories to encourage. They do not say to quiz the trait word. The questions teach the trait in a short line.
- The 76 picture cards are labeled geography and history. The card titles are not listed, so those cards were not used as a source.
- Patriotic songs and holiday songs are named. No song title is named, so no title is taught.
- The land of Africa is in the country list. The questions do not call it a country.
- Teacher, mayor, baker, and farmer are marked as new in K5. They are not answers here.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/history.json`

- Printed digits: mean 3.12, median 2.80, min -1.32, max 9.62
- Spoken numerals: mean 3.12, median 2.80, min -1.32, max 9.62
- Alphabetic tokens: 1677
- Dolch pre-primer and primer: 42.2%
- Dolch 220 service words: 50.0%
- Dolch 220 plus the noun list: 59.2%

There are no numerals, so the two grade scores match. The max of 9.62 is `prek-hist-019` ("A veterinarian takes care of animals"). The formula scores a short line high when one long word is most of the sentence. The same pattern hits firefighter, letter carrier, pastor, and The Netherlands. Those words stay. They are the K4 topic words.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/history.json` reported 78 questions and 48 missing an explanation. Each of those 48 facts already says why. The script only passes a fact that contains the option text exactly. "Stay safe" is the option and "stay safe" is in the fact. Two items use `wrongFact` because the fun fact does not name the answer.

## Tests

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

## Live app

Served `index.html` and drove it in Chrome. Profile Ada, Kindergarten, Social Studies, Community, Learning Mode.

Learn, question 9 of 10, wrong, `prek-hist-010`. The screen said "Not quite. The correct answer is A doctor." and "Why: A doctor helps sick people with a checkup." It did not show the fun fact "People go for a checkup."

Learn, question 4 of 10, correct, `prek-hist-005`. The screen said "Fun Fact: A pet may need help." It did not say the wrongFact "A veterinarian helps a sick animal."

Shots are in `/opt/cursor/artifacts/prek-history/learn-wrong-why.png` and `/opt/cursor/artifacts/prek-history/learn-correct-fun-fact.png`.

## For Logan

- Pre-K history follows K4, like math. K5 is where the flag, presidents, and maps start. Say if this bank should follow K5 instead.
- The Holidays category stays at 20 so the app can still open it. Those items are holiday songs and patriotic songs. July 4, Veterans Day, and the flag were not in the K4 section.
- Seven items share the answer "A country." A session shows one of them while other answers remain.
- Helper jobs and the words family, neighbor, holiday, bus, boat, and car use ordinary meanings. The page names the words and does not define them.
