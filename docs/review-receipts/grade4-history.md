# Grade 4 history review

Reviewed all 234 questions in `data/grade4/history.json` on 23 October 2026. The question count is still 234. No duplicate was dropped.

## Counts

These counts overlap. One question can be an accuracy fix and a fun-fact rewrite.

- Questions reviewed: 234
- Accuracy fixes: 1
- Fun facts rewritten: 1
- wrongFact added: 1
- Reading-level rewrites: 0
- Curriculum-fit changes: 0

233 questions omit `wrongFact`.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g4-hist-115 | What do the 13 stripes represent? The fact described the colonies and never said the stripes stand for them. | Same question and fact. wrongFact says the 13 stripes stand for the 13 original colonies. |
| g4-hist-122 | Oceans are large bodies of salt water. The fact said the Atlantic and Pacific are the two oceans that border the United States. | Same question. Fact says the Atlantic and Pacific border the United States, and the Arctic Ocean borders Alaska. |

## Abeka scope

- Homeschool scope and sequence (2025), Grade 4 History & Geography, The History of Our United States: https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

The Grade 4 course is a narrative U.S. history from exploration through the nation's growth. It names Jamestown, the colonies, the Revolution, the Constitution, three branches, and the Bill of Rights. Accurate U.S. history and civics items were left in place.

The Arctic Ocean borders Alaska, so a fact that names only two bordering oceans is false.

Unverified:

- The page's exploration and colony lines were checked. Not every later chapter name was matched to every question.

Category counts: U.S. history 72, Civics 62, Geography 50, World history 50.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade4/history.json`

- Printed digits: mean 8.06, median 7.98, min -0.46, max 17.00
- Spoken numerals: mean 8.53, median 8.41, min 1.17, max 17.98
- Alphabetic tokens: 8039
- Dolch pre-primer and primer: 29.3%
- Dolch 220 service words: 39.5%
- Dolch 220 plus the noun list: 40.7%

The max of 17.00 is `g4-hist-092`. A short line with long history words scores high. Curriculum words stay.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade4/history.json` reported 234 questions and 134 missing an explanation. Each of those 134 facts already says why. The script only passes a fact that contains the option text exactly. One item uses `wrongFact` because the fun fact does not say why that option is right.

## For Logan

- The ocean fact now includes the Arctic coast of Alaska. Say if Grade 4 should instead name only the Atlantic and Pacific, which are the oceans the earlier grades emphasize.
