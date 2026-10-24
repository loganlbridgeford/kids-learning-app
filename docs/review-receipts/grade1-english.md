# 1st Grade English review

Reviewed all 98 questions in `data/grade1/english.json` on 23 October 2026. The question count is still 98. No duplicate was dropped. 43 questions changed. The other 55 were left as they were.

## Counts

These counts overlap. One question can be a curriculum change and a fact rewrite.

- Questions reviewed: 98
- Accuracy fixes: 8
- Fun facts rewritten: 31
- wrongFact added: 3
- Reading-level rewrites: 12
- Curriculum-fit changes: 23

The 8 accuracy fixes are facts that did not match the question, plus three facts that printed an extra period. `g1-eng-012` asked for the past tense and the fact only defined a verb. `g1-eng-043` asked about two and too and the fact talked about their, there, and they're. `g1-eng-053` asked for a proper name and the fact called Florida a noun. `g1-eng-059` asked for a color and the fact talked about a predicate. `g1-eng-074` asked for an uppercase letter and the fact talked about a common noun. `g1-eng-013`, `g1-eng-019`, and `g1-eng-077` had a doubled period in the fact.

The 3 `wrongFact` lines are `g1-eng-024`, `g1-eng-032`, and `g1-eng-038`. Each fun fact is true and does not say why that choice is the one. The why line does.

The 12 reading-level rewrites replace the junk choices “a run-on sentence” and “a fragment,” and they drop the word exposition from `g1-eng-018`.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g1-eng-007 | A noun is… A person, place, thing, or idea. | Which contraction means “it is”? it's. |
| g1-eng-043 | Homophones: Two and too. The fact explained their, there, and they're. | Same question. Fact: two is a number, and too means also. |
| g1-eng-056 | The bird flew ___ the tree. over. | Which month should start with a capital letter? january. |
| g1-eng-059 | Which word is a color word? Red. The fact talked about a predicate. | Same question. Fact: “Red is a color word.” |
| g1-eng-074 | Which is an uppercase letter? The fact talked about a common noun. The choices included “a run-on sentence.” | Same question. Choices are m, t, s, and M. Fact: “M is an uppercase letter.” |

## Abeka scope

- Scope and sequence index: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Grade 1 (2026): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade1.pdf
- Grade 2, used for skills first named there: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade2.pdf
- Grade 3, used for pronouns, conjunctions, and quotation marks: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade3.pdf
- Grade 4, used for prepositions: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade4.pdf

Grade 1 language names capitalization of the first word, the word I, days, months, and proper names. It names a period, a question mark, and an exclamation point. It names syllables, root words, prefixes, suffixes, compound words, rhyming words, antonyms, synonyms, homonyms, contractions, possessives, plurals, verb tenses, and alphabetical order. Reading names descriptive words.

Checked as first named later, so they were taken out of this bank:

- Grade 2 language names nouns, verbs as a definition, adjectives, adverbs, subjects and predicates, and commas in a series.
- Grade 3 language names pronouns, conjunctions, dialogue, and quotation marks.
- Grade 4 language names prepositions.

Words has 48 questions, Sentences has 25, and Spelling has 20. Parts of speech has 5 verb-tense items, under the 20-question floor, so that card stays hidden.

Unverified:

- The grade 1 through grade 6 language pages that were checked do not name the articles a and an. `g1-eng-001` and `g1-eng-051` stay.
- The page does not say that spaces keep words apart. `g1-eng-069` stays.
- The page does not say to count the letters in a word. `g1-eng-064` stays.
- The page says to alphabetize. It does not say “first letter” or “last letter.” `g1-eng-040` and `g1-eng-071` stay.
- The page does not name a story’s beginning. `g1-eng-018` stays, without the word exposition.

`node .cursor/skills/question-bank-review/flags.mjs data/grade1/english.json` reported 98 questions and 25 missing an explanation. Each of those 25 facts already says why. The script looks for the exact correct string. `wrongFact` was not added to them.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade1/english.json`

- Printed digits: mean 2.41, median 2.56, min -0.66, max 5.73
- Spoken numerals: mean 2.41, median 2.56, min -0.66, max 5.73
- Alphabetic tokens: 2859
- Dolch pre-primer and primer: 36.4%
- Dolch 220 service words: 47.4%
- Dolch 220 plus the noun list: 54.4%

The printed max of 5.73 is `g1-eng-026` (“Which should be capitalized?” monday). Capitalized and ordinary carry the syllables. The day-of-the-week capital stays because the grade 1 page names it.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Curriculum words were left outside the Dolch lists.

The schema test is run once after grade 6. The result goes in the pull request body.

## Second pass

Checked the 43 questions that differ from `origin/question-bank/wrong-fact-pilot`. Three clear errors were fixed. The unverified items above stayed.

- `g1-eng-020` asked which letter is lowercase. Both a and b were lowercase. The last choice is now D.
- `g1-eng-051` asked for the article before apple. The was also a correct article, so that choice is now And. The a and an items stay unverified, as noted above.
- `g1-eng-077` asked which sentence uses I correctly. The fact only listed the parts of a complete sentence, and “I likes apples.” matches that list. The fact now says I like apples uses I, me is not that word, and I likes does not match one person. The grade 1 language page names the word I.
