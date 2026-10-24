# 2nd Grade English review

Reviewed all 119 questions in `data/grade2/english.json` on 23 October 2026. The question count is still 119. No duplicate was dropped. 32 questions changed. The other 87 were left as they were.

## Counts

These counts overlap. One question can be a curriculum change and a fact rewrite.

- Questions reviewed: 119
- Accuracy fixes: 7
- Fun facts rewritten: 24
- wrongFact added: 0
- Reading-level rewrites: 12
- Curriculum-fit changes: 17

The accuracy fixes are facts that answered a different question. `g2-eng-046` asked for a color and the fact talked about a predicate. `g2-eng-070` asked for an uppercase letter and the fact talked about a common noun. `g2-eng-031` asked what a sentence needs and the fact only defined a predicate. `g2-eng-003`, `g2-eng-068`, `g2-eng-075`, and `g2-eng-095` had facts that did not match the stem. Those four were also replaced because the skill is named later.

`wrongFact` was not added. The new facts say why the answer is right.

The 12 reading-level rewrites replace the junk choices “a run-on sentence” and “a fragment,” and they shorten three long definition items (`g2-eng-034`, `g2-eng-065`, `g2-eng-094`).

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g2-eng-002 | Which is a pronoun? They. | Which word asks permission? May. |
| g2-eng-026 | Prepositional phrase? under the table. | Which short form stands for doctor? Dr. |
| g2-eng-046 | Which word is a color word? Red. The fact talked about a predicate. | Same question. Fact: “Red is a color word.” |
| g2-eng-058 | A simile… Compares using like or as. | What is the root word in “replay”? play. |
| g2-eng-075 | A run-on is… The fact defined a complete sentence. | Which word means also in “I want a book too”? too. |

## Abeka scope

- Scope and sequence index: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Grade 2 (2026): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade2.pdf
- Grade 3, used for skills first named there: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade3.pdf
- Grade 4, used for prepositions and figurative language: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade4.pdf

Grade 2 language names nouns, verbs, adjectives, adverbs, subjects, and predicates. It names the four sentence types, commas in a series, abbreviations, dictionary guide words, and the usage pairs may/can, sit/set, teach/learn, and to/too/two. It also keeps the grade 1 skills: capitals, end marks, syllables, prefixes, suffixes, compounds, rhymes, antonyms, synonyms, homonyms, contractions, possessives, and plurals.

Checked as first named later, so they were taken out of this bank:

- Pronouns, conjunctions, quotation marks, and similes are on the grade 3 language pages.
- Prepositions, personification, and hyperbole are on the grade 4 pages.
- Run-on sentences are first named on the grade 3 page. Idioms are on the grade 4 page. Complex sentences are on the grade 4 page.

Words has 54 questions, Parts of speech has 24, Sentences has 21, and Spelling has 20. Each card stays visible.

Unverified:

- The grade 2 page does not name color words. `g2-eng-046` stays, with a fact that matches the question. Reading in earlier grades names descriptive words.
- The page does not say “first letter” or “last letter.” The alphabetize skill is listed. `g2-eng-045` stays.

`node .cursor/skills/question-bank-review/flags.mjs data/grade2/english.json` reported 119 questions and 60 missing an explanation. Those facts already say why. The script looks for the exact correct string. `wrongFact` was not added to them.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade2/english.json`

- Printed digits: mean 3.43, median 3.27, min -1.16, max 7.73
- Spoken numerals: mean 3.43, median 3.27, min -1.16, max 7.73
- Alphabetic tokens: 3552
- Dolch pre-primer and primer: 37.6%
- Dolch 220 service words: 49.4%
- Dolch 220 plus the noun list: 53.2%

The printed max of 7.73 is `g2-eng-087` (“Synonym for happy?”). Synonym is the grade 2 word, so it stays.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Curriculum words were left outside the Dolch lists.

The schema test is run once after grade 6. The result goes in the pull request body.
