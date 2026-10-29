# Grade 1 history review

Restored eight holiday questions on 24 October 2026 from the file as it stood before commit `a6167b0`. The question count is still 85. No new claims were written. Presidents' Day (`grade1-history-holidays-016`) and Thanksgiving (`g1-hist-007`) were already in the bank and were left as they were.

## Holidays kept

- Christmas: `grade1-history-holidays-014`
- New Year's Day: `grade1-history-holidays-013`
- Martin Luther King Jr. Day: `grade1-history-holidays-015`
- Veterans Day: `g1-hist-030`
- Memorial Day: `g1-hist-031` and `grade1-history-holidays-017`
- Flag Day: `grade1-history-holidays-018`
- Labor Day: `grade1-history-holidays-019`
- Presidents' Day: `grade1-history-holidays-016`
- Thanksgiving: `g1-hist-007`

`g1-hist-031` still says Memorial Day is on the last Monday in May. That wording was not changed. It appears once in this file.

Holidays and symbols still has 20 questions. The grade 1 category floor is 20, so the button still shows.

## Abeka scope

- Homeschool scope and sequence (2025), Grade 1 History & Geography: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf

The Grade 1 page names Presidents' Day and Thanksgiving. Christmas, New Year's Day, Martin Luther King Jr. Day, Veterans Day, Memorial Day, Flag Day, and Labor Day stay in this bank anyway. Their text is the earlier bank text, not a new write-up.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade1/history.json`

- Printed digits: mean 6.40, median 6.83, min 0.16, max 15.57
- Spoken numerals: mean 6.58, median 6.94, min 0.53, max 15.57
- Alphabetic tokens: 2651
- Dolch pre-primer and primer: 31.4%
- Dolch 220 service words: 40.9%
- Dolch 220 plus the noun list: 43.9%

The max of 15.57 is `g1-hist-054`. A short line with a long word scores high. Curriculum words stay.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade1/history.json` reported 85 questions and 56 missing an explanation. Those facts already say why. The restored holiday facts were copied whole, including no `wrongFact`.
