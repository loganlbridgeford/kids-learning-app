# Kindergarten English review

## K5 phonics added 24 October 2026

Eight questions were added to `data/prek/english.json`. The bank now has 101 questions. Other grades were left as they were. The sight words to, do, and of stay out. Number-word spelling stays out. `wrongFact` was left off the new items. Each new fact already says why the answer is right.

The sound choices are the sounds a child hears: ch, th, ou, st, and bl. The other choices are different sounds. Each question has one answer.

The choice on screen stays ch. The speaker sends the utterance string chuh. th, ou, st, and bl are sent as thuh, ouh, stuh, and bluh. A device voice says the bare spelling ch as the letter names C and H.

Source opened: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/k5.pdf

The reading pages in that file name the patterns used here:

- ch in church, at the start (`prek-eng-076`) and at the end (`prek-eng-077`). The phonics page in the same file says ch can come at the beginning or end of a word.
- th in thick (`prek-eng-078`) and th in this (`prek-eng-079`).
- ou in out (`prek-eng-080`).
- The consonant blends st in stop (`prek-eng-081`) and bl in block (`prek-eng-082`).
- Words that end with two different consonants (`prek-eng-083`). The phonics page in the same file names band for that pattern.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/english.json` reported 101 questions and 19 missing an explanation. Those 19 are older facts. None of the eight new facts is on that list.

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/english.json`

- Printed digits: mean 0.82, median 1.18, min -2.03, max 3.31
- Spoken numerals: mean 0.83, median 1.18, min -2.03, max 3.31
- Alphabetic tokens: 2713
- Dolch pre-primer and primer: 40.2%
- Dolch 220 service words: 51.3%
- Dolch 220 plus the noun list: 61.7%

The printed max is still `prek-eng-054`. The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

## 23 October 2026 review

Reviewed all 93 questions in `data/prek/english.json` on 23 October 2026. The file id stays `prek`. The question count is still 93. No duplicate was dropped, and no new slot was added. Seven questions changed. The other 86 were left as they were.

## Counts

These counts overlap. One question can be a curriculum change and a fact rewrite.

- Questions reviewed: 93
- Accuracy fixes: 0
- Fun facts rewritten: 7
- wrongFact added: 0
- Reading-level rewrites: 2
- Curriculum-fit changes: 7

`wrongFact` was not added. Each changed fact already says why the answer is right. The two color items had a `wrongFact` line. Those questions were replaced, and the new facts say why, so the extra line is gone.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| prek-eng-001 | Which word rhymes with “pig”? Wig. | Choose the best describing sentence. The small dog barked. |
| prek-eng-011 | Which blend do you hear at the start of “sun”? su. | Which is a compound word? Rainbow. |
| prek-eng-025 | Which letter is the lowercase b? | Which mark shows strong feeling? An exclamation point (!). |
| prek-eng-049 | Which word is a color word? Red. The fun fact was “A stop sign is red.” | What do we put at the end of a question? A question mark (?). |
| prek-english-spelling-016 | Which spelling means a hard shell with a seed inside? nut. | Which spelling means the pages we read? book. The fact names the oo sound. |

Also changed: `prek-eng-060` was “Which word is a color?” and is now “Which sentence is an exclamation?” `prek-english-spelling-015` was the spelling of web and is now fish, with the sh sound. The fish prompt was shortened to “an animal with fins.” The book prompt says “the pages we read” so it does not use the word fastened.

## Abeka scope

The app grade `prek` is labeled Kindergarten. This bank is Abeka K5.

- Scope and sequence index: https://www.abeka.com/homeschool/scopeandsequence.aspx
- K5 (2026 individual download): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/k5.pdf
- Grade 1, used to see which skills are first named there: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade1.pdf

K5 Language Arts: Phonics lists the one- and two-vowel rules, the c/k rule, s saying s or z, q followed by u, a double consonant said once, and the sight words the, a, and I. Red lines that are new for K5 name 49 special sounds, the rule that sh and ch can come at the beginning or end of a word, compound words, the sight words to, do, and of, and an exclamation point or question mark at the end of a sentence. The reading pages name the special sounds sh in ship and oo in book.

K5 Language Arts: Language lists 38 pairs of opposites and 9 positional words. The opposites-and-positions visual names over, under, in, and out. Vocabulary lists complete statements and descriptive words. Poetry lists a story title.

Skills put back because the K5 page lists them and the earlier K4 pass had removed them:

- A complete sentence with a describing word (`prek-eng-001`).
- Compound words (`prek-eng-011`).
- An exclamation point (`prek-eng-025` and `prek-eng-060`).
- A question mark (`prek-eng-049`).
- The special sound sh in fish (`prek-english-spelling-015`).
- The special sound oo in book (`prek-english-spelling-016`).

The q-followed-by-u item stayed on `prek-eng-041`. The sight word I stayed on `prek-eng-027`. Blends of a consonant and a vowel stayed on `prek-eng-048` and `prek-eng-074`.

Grade 1 language first names syllables, synonyms, homonyms, plurals, verb tenses, alphabetical order, proper names, days of the week and months, and contractions. Those stayed out of this bank.

Unverified, and left in place:

- The K5 pages do not say that spaces keep words apart. `prek-eng-047` stays.
- The pages do not say “first letter” or “last letter.” `prek-eng-052` and `prek-eng-018` stay.
- The pages do not say to count the letters in a word. `prek-eng-067` stays.
- The page says 38 opposite pairs and 9 positional words. It names over, under, in, and out on the visual. The other pairs in this bank are examples of that skill.

For Logan:

- The K5 phonics page lists the sight words to, do, and of. This bank did not have those items before the K4 pass, so they were not put back into a removed slot.
- K5 Numbers says to spell the number words one through ten. That is outside Language Arts, so the spelling of two stayed out of this English bank.
- Color words are on the K4 language topics (“rainbow colors, What color is it?”). The K5 language page does not list them. The two color questions were replaced. `prek-english-spelling-010` still asks for the spelling of red and uses a stop sign as the meaning clue. That item is a one-vowel spelling word.
- The K5 reading pages also name ch, th, ou, consonant blends such as st and bl, and words that end with two different consonants, such as band. Those items were not in the bank before the K4 pass.
- Words has 50 questions, Spelling has 20, and Sentences has 23. Parts of speech stays under the 20-question floor, so that card stays hidden.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/english.json` reported 93 questions and 19 missing an explanation. Each of those 19 facts already says why. The script looks for the exact correct string. These facts use a different capital letter, or they say why without quoting the choice. `wrongFact` was not added.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/english.json`

- Printed digits: mean 0.96, median 1.20, min -2.03, max 3.31
- Spoken numerals: mean 0.96, median 1.20, min -2.03, max 3.31
- Alphabetic tokens: 2539
- Dolch pre-primer and primer: 40.6%
- Dolch 220 service words: 51.6%
- Dolch 220 plus the noun list: 62.5%

The printed max of 3.31 is `prek-eng-054` (“Which is the capital letter A?”). The word lowercase carries the syllables. It stays because capital and lowercase letters are on the K5 writing list.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948. Curriculum words were left outside the Dolch lists.

## Live app

Served `index.html` and drove it in headless Chrome. No profile was required to open Learn. Path: School, Kindergarten, English, Words.

Learn picks an easier item first. So `prek-eng-011` would open first, the other Words items in the served copy had difficulty 3. Those difficulty numbers were put back before the commit. The question text, choices, and fact are the file text. The app code was not edited.

Learn, wrong, `prek-eng-011`. The screen said “Not quite. The correct answer is Rainbow.” and “Why: A compound word joins two smaller words, like rain + bow = rainbow.”

Learn, correct, `prek-eng-011`. The screen said “Fun Fact: A compound word joins two smaller words, like rain + bow = rainbow.” It did not show a Why line. This item has no `wrongFact`, because the fact already says why.

Shots:

- `/opt/cursor/artifacts/kindergarten-english/learn-wrong-why.png`
- `/opt/cursor/artifacts/kindergarten-english/learn-correct-fun-fact.png`

The schema test is run once after grade 6. The result goes in the pull request body.

## 11 November 2026

Reviewed all 101 questions again. Seven changed. `prek-eng-057` now sets `match` to `exact`, because the grader was also accepting `i see the sun.` The facts on `prek-eng-019` and `prek-eng-071` no longer say every sentence ends with a period. The other four edits replace choices that could not answer the question.

`node .cursor/skills/question-bank-review/readability.mjs data/prek/english.json`

- Printed digits: mean 0.84, median 1.18, min -2.03, max 3.31
- Spoken numerals: mean 0.85, median 1.18, min -2.03, max 3.31
- Alphabetic tokens: 2721
- Dolch pre-primer and primer: 39.9%
- Dolch 220 service words: 51.2%
- Dolch 220 plus the noun list: 61.4%

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975.

Live check on 11 November 2026 used `prek-eng-057` in Learn, Test, and Family Quiz Night. A wrong answer showed Why. A correct Learn or Test answer showed Fun Fact. A correct Family Quiz Night answer showed Yes and Correct and did not show a fun fact.

Later the same day, quoted example sentences in the facts, and a few stems that were not full sentences, were rewritten. The answers stayed the same.
