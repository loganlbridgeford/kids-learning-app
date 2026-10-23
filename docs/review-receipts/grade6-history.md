# Grade 6 history review

Reviewed all 234 questions in `data/grade6/history.json` on 23 October 2026. The question count is still 234. No duplicate was dropped. No question text was changed.

## Counts

These counts overlap.

- Questions reviewed: 234
- Accuracy fixes: 0
- Fun facts rewritten: 0
- wrongFact added: 0
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

Every question omits `wrongFact`. The fun fact already says why the answer is right.

## Before and after

No question failed the accuracy check or the why check in a way that required a rewrite. No before-and-after row.

## Abeka scope

- Homeschool scope and sequence (2025), Grade 6 History & Geography, New World History and Geography: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

The Grade 6 course is North and South America, with a chapter on Canada and recent events in the United States and the world. U.S. and Canada items fit that course.

Unverified, and not rewritten:

- A set of ancient-world items is about Mesopotamia, Egypt, Athens, Sparta, Rome, the Silk Road, the Indus Valley, the Renaissance, and Gutenberg. Those lines are in the Grade 5 Eastern Hemisphere course, not in this New World introduction. They were left in place. Examples: `g6-hist-n001` through `g6-hist-n021`, and `g6-hist-n030`, `g6-hist-n031`.
- `grade6-history-geography-035` says many school maps name five oceans. That fact names the Arctic and the Southern Ocean, so it does not repeat the false "only two oceans border the United States" line. It was left.

Category counts: Civics 84, U.S. history 50, World history 50, Geography 50.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade6/history.json`

- Printed digits: mean 8.94, median 8.86, min 3.12, max 16.11
- Spoken numerals: mean 9.26, median 9.08, min 3.12, max 16.11
- Alphabetic tokens: 9862
- Dolch pre-primer and primer: 29.3%
- Dolch 220 service words: 40.2%
- Dolch 220 plus the noun list: 41.3%

The max of 16.11 is `g6-hist-n040`. A short line with long history words scores high. Curriculum words stay.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade6/history.json` reported 234 questions and 180 missing an explanation. Each of those 180 facts already says why. The script only passes a fact that contains the option text exactly. No `wrongFact` was added.

## For Logan

- Say if the ancient-world items should leave Grade 6 and stay with the Grade 5 Eastern Hemisphere course.
