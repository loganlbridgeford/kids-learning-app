# Pre-K English review

Reviewed all 93 questions in `data/prek/english.json` on 23 October 2026. The question count is still 93. No duplicate was dropped.

## Counts

These counts overlap. One question can be a curriculum change and a fact rewrite.

- Questions reviewed: 93
- Accuracy fixes: 3
- Fun facts rewritten: 69
- wrongFact added: 2
- Reading-level rewrites: 17
- Curriculum-fit changes: 54

21 questions were left as they were. They already had one answer, a true fact that says why, and a K4 skill.

The 3 accuracy fixes are facts that did not match the question. `prek-eng-031` explained quotation marks with a sentence that did not say what the marks do. `prek-eng-049` asked for a color and the fact talked about a predicate. `prek-eng-061` asked for a capital letter and the fact talked about a common noun.

The 2 `wrongFact` lines are the color items. Each fun fact is a true aside. The why line says why that word is the color. Every other fact already says why, so `wrongFact` is left off.

The 54 curriculum-fit changes left a skill the K4 language arts pages do not name. That set is grammar labels (noun, verb, adjective, adverb, pronoun, conjunction, preposition, subject, predicate), syllables, synonyms, homonyms, contractions of there/their/they're, plural spelling, verb tense, a/an, commas, quotation marks, dialogue, compound words, alphabetical order, days of the week, proper-name capitals, question marks, exclamation points, the spelling of because, and the spellings fish and book. Fish uses sh. Book uses oo. Those special sounds are on the K5 page.

The 17 reading-level rewrites are the junk choice "a run-on sentence", the words antonyms, preposition, subject, and predicate on items whose skill stayed, and spelling prompts that used vehicle, furniture, container, and similar hard words. Teaching words from the K4 list stayed. Those include vowel, consonant, letter, blend, sight word, capital, and period.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| prek-eng-001 | Choose the best describing sentence. | Which word rhymes with “pig”? Wig. |
| prek-eng-006 | Which word is a conjunction? And. | Which word starts with c? Cat. The fact states the c/k rule. |
| prek-eng-031 | What do quotation marks often show? The fact did not answer that. | What sound does the letter T make at the start of “top”? |
| prek-eng-049 | Which word is a color word? The fact talked about a predicate. | Same question. Fact: “A stop sign is red.” wrongFact: “Red is a color.” |
| prek-eng-061 | Which is an uppercase letter? The fact talked about a common noun. | Same question. Fact: “M is a capital letter. The little letter is m.” |

## Abeka scope

App grade `prek` is labeled Kindergarten. Abeka splits kindergarten into K4 (4-year-olds) and K5 (5-year-olds). This bank maps to K4, the same mapping the math pilot used. K5 was read so the boundary is the public page, not a guess.

- Homeschool scope and sequence index: https://www.abeka.com/homeschool/scopeandsequence.aspx
- K4 (2026 individual download): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/k4.pdf
- K5, used only to see what is new after K4: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/k5.pdf
- Grade 1, used to see where later skills are named: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade1.pdf
- Grade 2 language, nouns through predicates: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade2.pdf
- Grade 3 language, pronouns and conjunctions: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade3.pdf

Checked lines from the K4 phonics, reading, language, and poetry sections: short and long vowels, 21 consonants, consonant-vowel blends, one- and two-vowel words, the c/k rule, c and k said once, s saying s or z, q followed by u, a double consonant said once, sight words the, a, and I, the purpose of a story title, possessive ’s, a capital at the start of a sentence, a period at the end, rhyming words, opposite words, and positional words. Colors are in the K4 language topics. The K5 opposites-and-positions visuals are marked for K4 and K5 and name over, under, in, and out.

Checked as first named later, so they were taken out of this bank:

- K5 phonics names special sounds (including sh and oo in book), compound words, and a question mark or exclamation point at the end of a sentence. K5 also adds the sight words to, do, and of.
- Grade 1 language names syllables, synonyms, homonyms, plurals, verb tenses, alphabetical order, proper names, and capitals on days of the week.
- Grade 2 language names nouns, verbs, adjectives, adverbs, and subjects and predicates.
- Grade 3 language names pronouns and conjunctions, and quotation marks.

Unverified:

- The K4 pages do not say that spaces keep words apart. `prek-eng-047` stays, with simpler wording. The skill is not on the page.
- The K4 page says 29 sets of opposites and 14 positional words. It does not name the pairs. The K5 page names over, under, in, and out. Other pairs used here (big/small, up/down, hot/cold, wet/dry, yes/no, on/off, day/night, happy/sad) are examples of the named skill, not a published list.
- Letter names are taught. The page does not say “first letter” or “last letter.” `prek-eng-052` and `prek-eng-018` stay.
- The K4 writing list says children write blends and one-vowel words. Phonics also says to sound two-vowel words, and dictation is listed. `prek-english-spelling-017` (tree) stays as a two-vowel word. Say if two-vowel spelling should wait.
- There is no multiple-choice item for cursive letter formation. The page lists it under handwriting.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/english.json` reported 93 questions and 15 missing an explanation. Each of those 15 facts already says why. The script looks for the exact correct string. These facts use a different capital letter, or they say why without quoting the choice. `wrongFact` was not added to them.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/english.json`

- Printed digits: mean 0.88, median 1.17, min -2.03, max 3.31
- Spoken numerals: mean 0.89, median 1.17, min -2.03, max 3.31
- Alphabetic tokens: 2522
- Dolch pre-primer and primer: 40.9%
- Dolch 220 service words: 51.7%
- Dolch 220 plus the noun list: 62.6%

The printed max of 3.31 is `prek-eng-054` (“Which is the capital letter A?”). The word lowercase carries the syllables. It stays because capital and lowercase letters are the K4 skill.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Words outside the pre-primer and primer lists are mostly the K4 topic words (`letter`, `vowel`, `consonant`, `sound`, `spelling`, `sentence`, `capital`). Those words were not replaced to raise the Dolch percentage.

## Tests

`node scripts/test-question-schema.mjs`

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

`node scripts/test-quiz-uniqueness.mjs`

```
quiz session uniqueness tests PASSED
```

The command also prints an existing Node warning that `js/quiz-engine.js` has no `"type": "module"` in `package.json`. `package.json` was not changed.

`node scripts/test-access.mjs`

```
access rules ok
```

The same Node warning appears for `js/access.js`. `FREE_QUESTIONS_PER_DAY` is still 20. Entitled and grandfathered access still skip the cap. The paywall was not replayed. The math pilot already did that.

## Live app

Served `index.html` and drove it in Chrome. Profile Ada, Kindergarten, English, Words, Learning Mode.

Learn picks from a shuffled bank. So these two items would open first, the other items in the served copy had their difficulty raised. The question text, choices, fun fact, and why line are the file text. The app code was not edited.

Learn, question 1, wrong, `prek-eng-049`. The screen said “Not quite. The correct answer is Red.” and “Why: Red is a color.” It did not show the fun fact “A stop sign is red.”

Learn, question 2, correct, `prek-eng-060`. This item has a `wrongFact` (“Blue is a color.”). The screen said “Fun Fact: The sky can look blue.” It did not say the why line.

Shots:

- `/opt/cursor/artifacts/prek-english/learn-wrong-why.png`
- `/opt/cursor/artifacts/prek-english/learn-correct-fun-fact.png`

## For Logan

- Kindergarten in the app is Abeka K4 for English, same as math. K5 is the next Abeka year. Say if this bank should be K5 instead.
- The Parts of speech card hides. That category needs 20 questions, and K4 does not teach parts of speech. Words, Spelling, and Sentences still show. The question count is still 93.
- Spaces, the first letter, and the last letter are called out under Unverified. Say if any of those should go.
- Two-vowel spelling (tree) stayed. Special sounds (fish, book) did not. Say if tree should wait until the writing list names two-vowel words.
- The 29 opposite pairs and 14 position words are not itemized on the K4 page. The pairs above are examples.
