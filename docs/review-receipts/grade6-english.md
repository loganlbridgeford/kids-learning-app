# 6th Grade English review

Reviewed all 242 questions in `data/grade6/english.json` on 23 October 2026. The question count is still 242. No duplicate was dropped. 28 questions changed. The other 214 were left as they were.

## Counts

These counts overlap. One question can be a curriculum change and a fact rewrite.

- Questions reviewed: 242
- Accuracy fixes: 3
- Fun facts rewritten: 28
- wrongFact added: 0
- Reading-level rewrites: 0
- Curriculum-fit changes: 27

The 3 accuracy fixes are the book-title items. `g6-engl-n085`, `g6-engl-n086`, and `g6-engl-n158` said novels are italicized. This grade underlines book titles and puts short stories and poems in quotation marks.

No `wrongFact` line was added. The fun facts that stayed already say why the answer is right. Rewritten facts say why as well.

No reading-level rewrite was needed. The run-on and fragment items are real questions, and this grade names both skills. There were no junk choices of the form “a run-on sentence” or “a fragment.”

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g6-engl-n006 | Which sentence is in the subjunctive mood? | Foreshadowing is… A hint about what will happen later. |
| g6-engl-n086 | How should you write the title of a novel? In italics. | How should you mark the title of a novel? Underline it. |
| g6-engl-n096 | A thesis statement is… The main claim of an essay. | Symbolism is… A thing that stands for a bigger idea. |
| g6-engl-n114 | Which sentence uses an ellipsis in a quote? | Which sentence uses a hyphen in a fraction correctly? She drew a one-half circle. |
| g6-engl-n168 | The indicative mood is used to… | A declarative sentence is used to… State a fact or opinion. |

## Abeka scope

- Scope and sequence index: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Grade 6 (2026): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade6.pdf

Grade 6 language names fragments, run-on sentences, a colon before a list, a colon in a time or a scripture reference, semicolons, indefinite pronouns, pronoun agreement, compound proper adjectives, those and them, adjective-forming suffixes, and unnecessary prepositions. It also names a hyphen in compound numbers and in fractions used as adjectives. Reading names foreshadowing, symbolism, parody, dialect, dialogue, the protagonist, excerpts, idiom, irony, and connotation in the spelling and poetry list. Composition names verbs with picturing power.

The grade 6 pages do not name subjunctive mood, indicative mood, gerunds, infinitives, thesis statements, ellipsis, a dash as punctuation, parentheses, reflexive or intensive pronouns, compound-complex sentences, parallel structure, or active and passive voice. Those items were replaced. A colon that only introduces an explanation was changed to a scripture reference, which the page does name.

Run-on questions, fragment questions, semicolons, connotation, and twenty-one stayed. They are on the page.

Words has 92 questions, Parts of speech has 50, Sentences has 50, and Spelling has 50. Each card stays visible.

Left in place and marked unverified: articles a and an (`g6-engl-n147`, `g6-engl-n148`), paraphrase (`g6-engl-n098`), and dangling or misplaced modifiers (`g6-engl-n076`, `g6-engl-n136`, `g6-engl-n171`). The page names adjective placement, summary, and a research report. It does not name those three labels.

`node .cursor/skills/question-bank-review/flags.mjs data/grade6/english.json` reported 242 questions and 100 missing an explanation. Those facts already say why. The script looks for the exact correct string. `wrongFact` was not added to them.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade6/english.json`

- Printed digits: mean 4.71, median 4.49, min -0.42, max 12.87
- Spoken numerals: mean 4.71, median 4.49, min -0.28, max 12.87
- Alphabetic tokens: 9484
- Dolch pre-primer and primer: 35.9%
- Dolch 220 service words: 46.4%
- Dolch 220 plus the noun list: 48.6%

The printed max of 12.87 is `g6-engl-n104` (“more interesting”). The long choices are the comparative forms, and comparison is on the grade 6 language page, so the item stays.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Curriculum words were left outside the Dolch lists.

The schema test is run once after this grade. The result goes in the pull request body.

## Second pass

Checked the 28 questions that differ from `origin/question-bank/wrong-fact-pilot`. One fact was hard to read and was fixed.

- `g6-engl-n089` said “To or at at the end.” The fact now says Where are you going? is already complete, and not to add to or at on the end. The grade 6 language page names unnecessary prepositions.
