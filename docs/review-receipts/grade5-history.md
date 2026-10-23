# Grade 5 history review

Reviewed all 252 questions in `data/grade5/history.json` on 23 October 2026. The question count is still 252. No duplicate was dropped.

## Counts

These counts overlap. One question can be an accuracy fix and a fun-fact rewrite.

- Questions reviewed: 252
- Accuracy fixes: 1
- Fun facts rewritten: 1
- wrongFact added: 0
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

Every question omits `wrongFact`. The fun fact says why, or the one rewritten fact now does.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g5-hist-060 | Oceans are large bodies of salt water. The fact said the Atlantic and Pacific are the two oceans that border the United States. | Same question. Fact says oceans are large bodies of salt water. |

## Abeka scope

- Homeschool scope and sequence (2025), Grade 5 History & Geography, Eastern Hemisphere: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

The Grade 5 course studies the Eastern Hemisphere: the Middle East, Asia, Europe, Africa, Australia, Oceania, and Antarctica. It is not a U.S. history course.

The old ocean fact was false. The Arctic Ocean also borders Alaska. This grade's course is not U.S. coasts, so the rewritten fact stops at what an ocean is.

Unverified, and not rewritten:

- About 70 questions are U.S. history and a larger civics set is U.S. government. Those topics are not the Eastern Hemisphere list. They were left in place. Replacing them would be a new bank, and that work is not finished.
- `grade5-history-geography-033` says many school maps name five oceans: Pacific, Atlantic, Indian, Arctic, and Southern. That count was left. The page does not print the number 5 in the introduction I checked.

Category counts: Civics 82, Geography 50, U.S. history 70, World history 50.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade5/history.json`

- Printed digits: mean 7.95, median 7.61, min -0.40, max 17.00
- Spoken numerals: mean 8.35, median 8.18, min 1.17, max 17.98
- Alphabetic tokens: 8887
- Dolch pre-primer and primer: 28.7%
- Dolch 220 service words: 38.0%
- Dolch 220 plus the noun list: 39.1%

The max of 17.00 is `g5-hist-008`. A short line with long history words scores high. Curriculum words stay.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade5/history.json` reported 252 questions and 168 missing an explanation. Each of those 168 facts already says why. The script only passes a fact that contains the option text exactly.

## For Logan

- Grade 5 is Eastern Hemisphere. Most of this bank is still U.S. civics and U.S. history. Say if that set should be replaced with the Middle East, Asia, Europe, Africa, Australia, Oceania, and Antarctica lines.
