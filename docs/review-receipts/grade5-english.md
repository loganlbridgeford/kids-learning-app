# 5th Grade English review

Reviewed all 217 questions in `data/grade5/english.json` on 23 October 2026. The question count is still 217. No duplicate was dropped. 57 questions changed. The other 160 were left as they were.

## Counts

These counts overlap. One question can be a curriculum change and a fact rewrite.

- Questions reviewed: 217
- Accuracy fixes: 18
- Fun facts rewritten: 47
- wrongFact added: 2
- Reading-level rewrites: 11
- Curriculum-fit changes: 39

The 18 accuracy fixes are facts that named the wrong rule. `g5-eng-028`, `g5-eng-029`, `g5-eng-061`, and `g5-eng-094` used a template that said a spelling rule was being tested. `g5-eng-090` and `g5-eng-159` defined a complete sentence for a fragment and a run-on. `g5-eng-006`, `g5-eng-041`, `g5-eng-059`, and `g5-eng-127` used a generic pronoun sentence. `g5-eng-013` defined only a predicate. `g5-eng-035` said books are italicized; this grade underlines book titles. `g5-eng-062`, `g5-eng-083`, `g5-eng-095`, and `g5-eng-148` explained a different skill from the question. `g5-eng-139` explained and, but, and or for an either/or item. `g5-eng-130` said only that spelling uses the right letters.

The `wrongFact` lines are `g5-eng-003` (accept means to receive) and `g5-eng-112` (effect is the result). Their fun facts stayed.

The 11 reading-level rewrites remove the junk choices “a run-on sentence” and “a fragment.” `g5-eng-159` also had a second defensible answer, because “a run-on sentence” could answer “A run-on is…”

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g5-eng-014 | Choose the best thesis statement. | Which word is a proper adjective? American. |
| g5-eng-034 | Which sentence is written in passive voice? | Which sentence uses well correctly? She sings well. |
| g5-eng-090 | A fragment is… The fact defined a complete sentence. | Same question. Fact: a fragment is an incomplete sentence. |
| g5-eng-149 | Which sentence uses a colon correctly? A list. | Which reference uses a colon correctly? John 3:16. |
| g5-eng-003 | Accept / except. The fact said the word makes the sentence correct. | Same question. wrongFact: accept means to receive. |

## Abeka scope

- Scope and sequence index: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Grade 5 (2026): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade5.pdf
- Grade 6, used for a colon before a list, a hyphen in compound numbers, and connotation: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade6.pdf

Grade 5 language names semicolons, a colon in a scripture reference, a colon in a written time, a colon after a business-letter greeting, subordinating and correlative conjunctions, clauses, run-ons, fragments, and appositives. It also names amount and number, between and among, can and may, less and fewer, good and well, and the thesaurus. Reading names idiom, simile, metaphor, personification, hyperbole, allegory, irony, jargon, and evidence from the text. Composition names alliteration, fact and opinion, show don’t tell, paragraph unity, and onomatopoeia in the reading analysis list.

Checked as first named in grade 6, or not named on the grade 5 pages, so they were taken out of this bank:

- A colon before a list, a hyphen inside a compound number such as twenty-one, and connotation are on the grade 6 page. Grade 5 spelling does name hyphenated compound words. That is a different item from twenty-one, so no hyphenated-compound question was added.
- The grade 5 pages do not name thesis statements, passive or active voice, parallel structure, subjunctive mood, gerunds, infinitives, denotation, allusion, plagiarism, ellipsis, syntax, or past perfect.

Words has 57 questions, Sentences has 60, Parts of speech has 50, and Spelling has 50. Each card stays visible.

Left in place and marked unverified, because a nearby skill is named and the answer is still one choice: tone (`g5-eng-086`), formal wording (`g5-eng-036`, `g5-eng-111`), central idea (`g5-eng-021`), paraphrase with a citation (`g5-eng-011`, `g5-eng-113`), and whom (`g5-eng-019`, `g5-eng-fill004`). The page names author’s style, mood, writing style, main idea, biblical paraphrase, and objective pronouns.

`node .cursor/skills/question-bank-review/flags.mjs data/grade5/english.json` reported 217 questions and 100 missing an explanation. Those facts already say why. The script looks for the exact correct string. `wrongFact` was not added to them.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade5/english.json`

- Printed digits: mean 5.24, median 4.96, min 0.33, max 13.47
- Spoken numerals: mean 5.25, median 4.96, min 0.33, max 13.47
- Alphabetic tokens: 8060
- Dolch pre-primer and primer: 34.4%
- Dolch 220 service words: 44.8%
- Dolch 220 plus the noun list: 47.1%

The printed max of 13.47 is `g5-eng-039` (“Semicolon can join…”). The long choice is the definition, and semicolons are on the grade 5 language page, so the item stays.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Curriculum words were left outside the Dolch lists.

The schema test is run once after grade 6. The result goes in the pull request body.

## Second pass

`g5-eng-035` asked which sentence uses italics or quotes for a short story in academic style. The grade 5 page puts a short story in quotation marks and underlines a book. The stem is now “Which sentence marks a short story title correctly?” The keyed answer stays I read “The Lottery” last night. The fact still says short stories take quotation marks and a book title is underlined. The other items left for Logan stayed.
