# 4th Grade English review

Reviewed all 212 questions in `data/grade4/english.json` on 23 October 2026. The question count is still 212. No duplicate was dropped. 28 questions changed. The other 184 were left as they were.

## Counts

These counts overlap. One question can be a curriculum change and a fact rewrite.

- Questions reviewed: 212
- Accuracy fixes: 5
- Fun facts rewritten: 12
- wrongFact added: 1
- Reading-level rewrites: 15
- Curriculum-fit changes: 7

The 5 accuracy fixes are facts that did not match the question. `g4-eng-032` asked about two and too and the fact talked about their, there, and they're. `g4-eng-061` used a template sentence that did not say what quotation marks do. `g4-eng-045` asked what a fragment is and the fact defined a complete sentence. `g4-eng-118` asked what a sentence needs and the fact only defined a predicate. `g4-eng-fill007` told students to fix a run-on with a semicolon. Semicolons are first named in grade 5, so the fact now says to use a period, or a comma with and or but.

The `wrongFact` line is `g4-eng-070`. The fun fact says the word makes the sentence correct and does not say why reads matches she.

The 15 reading-level rewrites replace the junk choices “a run-on sentence” and “a fragment.”

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g4-eng-006 | Thesis statement is… Main claim of an essay. | A complex sentence has… An independent clause and a dependent clause. |
| g4-eng-010 | Appositive example idea… A noun phrase renaming another noun. | Which word is a preposition in “The book is under the desk”? under. |
| g4-eng-032 | Homophones: Two and too. The fact explained their, there, and they're. | Same question. Fact: two is a number, and too means also. |
| g4-eng-088 | Colon often introduces… A list or explanation. | Which mark belongs between the hour and the minute in 3:30? A colon. |
| g4-eng-100 | Semicolon can join… Closely related independent clauses. | Which pronoun agrees with “the dogs”? they. |

## Abeka scope

- Scope and sequence index: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Grade 4 (2026): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade4.pdf
- Grade 5, used for semicolons: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade5.pdf
- Grade 6, used for a colon before a list: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade6.pdf

Grade 4 language names prepositions, linking verbs, pronoun agreement, complex sentences, fragments, and a colon between the hour and the minute. Reading names idioms, personification, and evidence from the text. The composition list names correcting fragments and run-on sentences.

Checked as first named later, so they were taken out of this bank:

- Semicolons are on the grade 5 page.
- A colon before a list is on the grade 6 page.
- The grade 4 pages do not name thesis statements, appositives, denotation, subordinating conjunctions, or plagiarism.

Words has 62 questions, Parts of speech has 50, Sentences has 50, and Spelling has 50. Each card stays visible.

`node .cursor/skills/question-bank-review/flags.mjs data/grade4/english.json` reported 212 questions and 85 missing an explanation. Those facts already say why. The script looks for the exact correct string. `wrongFact` was not added to them.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade4/english.json`

- Printed digits: mean 4.29, median 3.83, min -0.88, max 12.59
- Spoken numerals: mean 4.29, median 3.83, min -0.88, max 12.59
- Alphabetic tokens: 7050
- Dolch pre-primer and primer: 36.5%
- Dolch 220 service words: 46.9%
- Dolch 220 plus the noun list: 50.5%

The printed max of 12.59 is `g4-eng-040` (“Personification…”). The long choice is the definition, and personification is on the grade 4 reading page, so the item stays.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Curriculum words were left outside the Dolch lists.

The schema test is run once after grade 6. The result goes in the pull request body.

## Second pass

Checked the 28 questions that differ from `origin/question-bank/wrong-fact-pilot`. Two facts named the wrong skill.

- `g4-eng-027` asks what an idiom is. The fact defined literal language. It now says an idiom does not mean the words by themselves, and “Break a leg” means good luck. Idioms are on the grade 4 reading page cited above.
- `g4-eng-127` asks what a run-on is. The fact defined a complete sentence. It now says a run-on joins two sentences the wrong way, and they need a period, or a comma with and or but. The grade 4 language page names run-on sentences. It does not name a semicolon, so the fact does not use one.

## Nightly pass, 9 November 2026

`g4-eng-022` asks which sentence is correct. The choices included "we Went to the Park." and "We went to the park." Grading ignores capitals unless the question is about capital letters, so both choices counted as right. The choices also included "A letter" and "A number". The item now has four sentences. Only "We went to the park." grades as correct. The other three miss a capital, a period, or the word order.
