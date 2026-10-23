# Grade 3 history review

Reviewed all 228 questions in `data/grade3/history.json` on 23 October 2026. The question count is still 228. No duplicate was dropped.

## Counts

These counts overlap.

- Questions reviewed: 228
- Accuracy fixes: 0
- Fun facts rewritten: 0
- wrongFact added: 3
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

225 questions omit `wrongFact`. Their fun facts already say why the answer is right.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g3-hist-004 | What do the 13 stripes represent? The fact described the colonies and never said the stripes stand for them. | Same question and fact. wrongFact says the 13 stripes stand for the 13 original colonies. |
| g3-hist-091 | A governor usually leads a state. The fact described a state and never said a governor leads it. | Same question and fact. wrongFact says a governor usually leads a state. |
| g3-hist-115 | What is a capital of a state? The fact named a capital city and never said it is where the state government works. | Same question and fact. wrongFact says a state capital is the city where the state government works. |

## Abeka scope

- Homeschool scope and sequence (2025), Grade 3 History & Geography, Our American Heritage: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

The Grade 3 course is a biography study of people in U.S. history, with maps and a U.S. history timeline. Civics and geography items that are accurate parts of that story were left in place.

Unverified:

- The page does not print a line that says a governor leads a state or that a state capital is where the government meets. Those meanings are the ordinary ones, and the why lines say them.
- A full name-by-name check of every biography on the Grade 3 list against every question was not finished. See For Logan.

Category counts: U.S. history 59, Civics 69, Geography 50, World history 50.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade3/history.json`

- Printed digits: mean 7.58, median 7.26, min 1.52, max 15.61
- Spoken numerals: mean 7.81, median 7.33, min 1.52, max 16.23
- Alphabetic tokens: 7967
- Dolch pre-primer and primer: 32.1%
- Dolch 220 service words: 40.9%
- Dolch 220 plus the noun list: 41.9%

The max of 15.61 is `g3-hist-077`. A short line with long history words scores high. Curriculum words stay.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade3/history.json` reported 228 questions and 99 missing an explanation. Each of those 99 facts already says why. The script only passes a fact that contains the option text exactly. Three items use `wrongFact` because the fun fact does not say why that option is right.

## For Logan

- Our American Heritage is a biography course. This bank also has a large civics set. Say if those civics items should be swapped for the named biographies.
