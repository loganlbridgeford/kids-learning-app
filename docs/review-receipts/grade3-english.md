# 3rd Grade English review

Reviewed all 203 questions in `data/grade3/english.json` on 23 October 2026. The question count is still 203. No duplicate was dropped. 14 questions changed. The other 189 were left as they were.

## Counts

These counts overlap. One question can be a curriculum change and a fact rewrite.

- Questions reviewed: 203
- Accuracy fixes: 1
- Fun facts rewritten: 14
- wrongFact added: 0
- Reading-level rewrites: 3
- Curriculum-fit changes: 13

The accuracy fix is `g3-eng-106`. It asked what a fragment is, and the fact defined a complete sentence. Fragments are first named on the grade 4 page, so the item was replaced.

The 3 reading-level rewrites are `g3-eng-017`, `g3-eng-075`, and `g3-eng-109`. The first two now use the suffix words -er and -est from the grade 3 page. The root-word item now says “the base word.”

`wrongFact` was not added. The new facts say why the answer is right.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g3-eng-002 | A complex sentence has… An independent clause + a dependent clause. | Which marks go around a person’s exact words? Quotation marks. |
| g3-eng-007 | What does the idiom “break a leg” usually mean? | Which word means they are? they're. |
| g3-eng-033 | Personification… Gives human qualities to nonhuman things. | Which verb is the past of “eat”? ate. |
| g3-eng-107 | A preposition example? Under. | Which noun does “she” stand for in “Mia is here, and she is kind”? Mia. |
| g3-eng-017 | Comparative: This book is ___ than that one. longer. | Which word adds -er to long when comparing two books? longer. |

## Abeka scope

- Scope and sequence index: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Grade 3 (2026): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade3.pdf
- Grade 4, used for skills first named there: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade4.pdf
- Grade 6 also names fragments: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade6.pdf

Grade 3 language names pronouns and antecedents, conjunctions and, or, and but, quotation marks, helping verbs, irregular verbs, run-on sentences, compound sentences, and the words there, their, and they're. It names commas after a greeting and a closing. Phonics names the suffixes -er and -est. Similes are on the grade 3 reading page. Topic sentences are in the grade 3 composition list.

Checked as first named later, so they were taken out of this bank:

- Prepositions, idioms, personification, hyperbole, and metaphors are on the grade 4 pages.
- Complex sentences are on the grade 4 page.
- Fragments are first named on the grade 4 page. Grade 6 names them again.
- “Parallel structure” on `g3-eng-102` matched the math words “parallel lines,” not a language skill. It was replaced.

Words has 53 questions, Sentences has 50, Parts of speech has 50, and Spelling has 50. Each card stays visible.

`node .cursor/skills/question-bank-review/flags.mjs data/grade3/english.json` reported 203 questions and 62 missing an explanation. Those facts already say why. The script looks for the exact correct string. `wrongFact` was not added to them.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade3/english.json`

- Printed digits: mean 3.21, median 2.66, min -1.03, max 10.16
- Spoken numerals: mean 3.21, median 2.66, min -1.03, max 10.16
- Alphabetic tokens: 6960
- Dolch pre-primer and primer: 37.1%
- Dolch 220 service words: 48.1%
- Dolch 220 plus the noun list: 51.8%

The printed max of 10.16 is `g3-eng-011`, the comma-list item. The four list lines are long, and commas in a series are on the grade 3 page, so the item stays.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Curriculum words were left outside the Dolch lists.

The schema test is run once after grade 6. The result goes in the pull request body.

## Second pass

Checked the 14 questions that differ from `origin/question-bank/wrong-fact-pilot`. No question text was changed. The grade 3 page does not name fragments. The grade 4 page is the first one that says “Correcting fragments,” so the note above no longer says grade 6 was the first naming. `g3-eng-106` stays replaced.
