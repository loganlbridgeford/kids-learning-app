# Question bank review, October 2026

This note is for Logan. It covers the six open question-bank pull requests. The counts come from the review receipts on those branches. Counts overlap. One question can sit in more than one column, and a later recheck can touch a question that was already counted.

Kindergarten is the `prek` files. The stored grade id is still `prek`. Kid-facing text says Kindergarten.

## What shipped

None of these pull requests are merged.

- [Pull request 11](https://github.com/loganlbridgeford/kids-learning-app/pull/11), `question-bank/wrong-fact-pilot`. Kindergarten math.
- [Pull request 12](https://github.com/loganlbridgeford/kids-learning-app/pull/12), `question-bank/math`. Math for grades 1 through 6.
- [Pull request 13](https://github.com/loganlbridgeford/kids-learning-app/pull/13), `question-bank/science`. Science, kindergarten through grade 6.
- [Pull request 14](https://github.com/loganlbridgeford/kids-learning-app/pull/14), `question-bank/english`. English, kindergarten through grade 6.
- [Pull request 15](https://github.com/loganlbridgeford/kids-learning-app/pull/15), `question-bank/history`. History, kindergarten through grade 6. On screen this subject is Social Studies.
- [Pull request 16](https://github.com/loganlbridgeford/kids-learning-app/pull/16), `question-bank/reading`. Reading, kindergarten through grade 6.

`wrongFact` is the optional string beside `fact`. A correct Learn answer and a correct Test answer still show the fun fact. A wrong answer shows Why.

## Counts

There are 35 banks and 5,552 questions. Kindergarten math is the receipt on pull request 11. Math for grades 1 through 6 is the receipts on pull request 12. The other subjects are the receipts on pull requests 13 through 16.

A cell written as `2 + 3` means the receipt's first count, plus a later recheck noted in that same receipt. The note under the table says which questions those added numbers are.

Kindergarten math does not use the same count labels. That receipt says the bank has 75 questions, a K5 pass replaced 5, and a later recheck rewrote 2 fun facts. It does not give totals for accuracy fixes, `wrongFact` added, or reading-level rewrites, so those cells say "not listed." The 5 replacements are curriculum-fit changes: side-count items became subtraction and the number zero. `wrongFact` was left off the 5 new items and the 2 rewritten facts because each fact states the answer.

| Grade | Subject | Questions reviewed | Accuracy fixes | Fun facts rewritten | wrongFact added | Reading-level rewrites | Curriculum-fit changes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kindergarten | Math | 75 | not listed | 2 | not listed | not listed | 5 |
| 1 | Math | 90 | 82 | 65 | 0 | 0 | 0 |
| 2 | Math | 120 | 2 + 3 | 11 + 2 | 3 | 5 | 5 |
| 3 | Math | 291 | 1 | 1 | 0 | 0 | 0 |
| 4 | Math | 293 | 0 | 0 | 1 | 0 | 0 |
| 5 | Math | 276 | 10 + 1 | 10 | 0 | 0 | 0 |
| 6 | Math | 262 | 0 + 1 | 0 | 1 | 0 | 0 |
| Kindergarten | Science | 75 | 0 | 43 | 0 | 0 | 43 |
| 1 | Science | 80 | 0 | 55 | 32 | 58 | 42 |
| 2 | Science | 100 | 0 + 1 | 53 | 0 | 11 | 42 |
| 3 | Science | 150 | 2 | 58 | 0 | 4 | 52 |
| 4 | Science | 152 | 1 | 49 | 0 | 4 | 46 |
| 5 | Science | 165 | 1 | 46 | 0 | 2 | 46 |
| 6 | Science | 170 | 0 + 3 | 160 | 0 | 0 | 160 |
| Kindergarten | English | 93 | 0 | 7 | 0 | 2 | 7 |
| 1 | English | 98 | 8 + 3 | 31 + 1 | 3 | 12 | 23 |
| 2 | English | 119 | 7 | 24 | 0 | 12 | 17 |
| 3 | English | 203 | 1 | 14 | 0 | 3 | 13 |
| 4 | English | 212 | 5 + 2 | 12 + 2 | 1 | 15 | 7 |
| 5 | English | 217 | 18 | 47 | 2 | 11 | 39 |
| 6 | English | 242 | 3 | 28 | 0 | 0 | 27 |
| Kindergarten | History | 78 | 0 | 50 | 0 | 0 | 50 |
| 1 | History | 85 | 1 | 10 | 2 | 0 | 9 |
| 2 | History | 123 | 1 | 25 | 2 | 0 | 24 |
| 3 | History | 228 | 0 | 0 | 3 | 0 | 0 |
| 4 | History | 234 | 1 | 1 | 1 | 0 | 0 |
| 5 | History | 252 | 1 | 162 | 0 | 0 | 161 |
| 6 | History | 234 | 0 | 46 | 0 | 0 | 46 |
| Kindergarten | Reading | 75 | 4 | 55 | 6 | 33 | 41 |
| 1 | Reading | 80 | 11 | 61 | 0 | 40 | 50 |
| 2 | Reading | 100 | 16 | 36 | 0 | 24 | 25 |
| 3 | Reading | 120 | 31 + 1 | 60 | 0 | 0 | 47 |
| 4 | Reading | 140 | 25 | 50 | 0 | 0 | 30 |
| 5 | Reading | 160 | 24 | 48 | 0 | 0 | 29 |
| 6 | Reading | 160 | 0 + 3 | 69 | 0 | 0 | 69 |

Grade 5 history also left 45 questions unverified. Grade 6 history left 173 unverified. Those are not in the change columns.

Later rechecks, from the receipt notes:

- Kindergarten math: `prek-math-056` and `prek-math-065`. The fun fact had been "Twins can be the same age." The facts now say "5 and 5 are the same." and "7 and 7 are the same."
- Grade 2 math: two wrong facts (`g2-math-054`, `g2-math-063`) and one dual answer (`g2-math-038`). `g2-math-054` had already been rewritten once, so it is inside the 11 and inside the added 2.
- Grade 5 math: `g5-math-195`. Two choices were the same amount.
- Grade 6 math: `g6-math-046`. Two choices were the same amount.
- Kindergarten science: `prek-sci-051` lost a `wrongFact` because the fun fact already says a lamb is a baby sheep. That did not add a column.
- Grade 2 science: `g2-sci-066`. The answer had called recycling "Reusing materials."
- Grade 6 science: `g6-scie-n063`, `g6-scie-n075`, and `g6-scie-n076`. Those three were already inside the 160 fun-fact rewrites.
- Grade 1 English: `g1-eng-020` and `g1-eng-051` had two right answers. `g1-eng-077` had a fact that did not match the question.
- Grade 3 English: the recheck changed no question text.
- Grade 4 English: `g4-eng-027` and `g4-eng-127`. The facts had named the wrong skill.
- Grade 5 English: the stem of `g5-eng-035` was rewritten. That item is already inside the 18 accuracy fixes. The stem is now "Which sentence marks a short story title correctly?"
- Grade 6 English: the fact on `g6-engl-n089` was hard to read ("To or at at the end.") and was rewritten. That item is already inside the 28 fun-fact rewrites.
- Grade 1 history: the fun fact on `g1-hist-057` had pasted the answer into the sentence. It was repaired. It stays inside the 10.
- Grade 2 history: the stem of `g2-hist-019` no longer says "(simple)." It stays inside the 1 accuracy fix.
- Grade 5 history: 13 fun facts had pasted a capital into the middle of the sentence. They were cleaned. They stay inside the 162.
- Grade 6 history: 12 fun facts had the same pasted-capital problem. They stay inside the 46.
- Grade 3 reading: `g3-read-101`. "Frogs eat bugs" did not support "Frogs live in ponds." The detail is now "Frogs lay eggs in ponds."
- Grade 6 reading: `g6-read-n022`, `g6-read-n056`, and `g6-read-n123`.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| prek-math-009 | Which shape has 4 sides that match? Answer Square. | What is 5 minus 5? Answer 0. The fact says "5 minus 5 is 0." |
| prek-math-056, prek-math-065 | Fun fact: "Twins can be the same age." | "5 and 5 are the same." and "7 and 7 are the same." |
| g1-math-001 | What number comes after 3? Choices included 5. | What number is just after 3? |
| g5-math-036 | The fact said 1 divided by 2 equals 4. | The fact says one half of 8 is 4: split 8 into 2 groups of 4, then take 1. |
| g2-math-038 | Perimeter of a 6 by 3 rectangle. The area and the perimeter were both 18. | Perimeter of a 5 by 4 rectangle. The distance around is 18. The area is 20. |
| g5-math-195 | Choices included 9 and 27/3. 27/3 equals 9. | 27/3 is now 18. Only 6 is the area. |
| g6-math-046 | Choices included 1/9 and 2/18. Those are the same amount. | 2/18 is now 12. Only 4 is the quotient. |
| g4-sci-035 | The fact said plants eat light. | Photosynthesis is how green plants make food. |
| g5-eng-035 | The stem asked which sentence uses italics or quotes for a short story in academic style. | "Which sentence marks a short story title correctly?" |
| g2-sci-066 | Recycling was "Reusing materials." | "Turning used materials into new things." |

## Abeka sources

Kindergarten was rechecked against K5, not K4. Kindergarten math used the K5 Numbers section. Kindergarten science used the K5 Science section. Kindergarten English, reading, and history used the K5 language, phonics, reading, and Social Studies lines. The receipts say so.

Every receipt cites the page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

Kindergarten math also cites:

- Homeschool K5 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/k5-ScopeandSequence2025.pdf
- Christian school K5 scope and sequence (2026): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/SchoolSS/2026/k5.pdf

Kindergarten history also cites the Christian school scope (2025): https://static.abeka.com/ABeka/InteractivePDF/SchoolCatalog/2025-Scope-and-Sequence/CS-Scope-and-Sequence-2025.pdf

Kindergarten science, reading, and history cite the same 2025 homeschool K5 file as kindergarten math. The kindergarten science receipt says the Christian school scope file was not opened.

English cites the 2026 single-grade files:

- K5: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/k5.pdf
- Grade 1: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade1.pdf
- Grade 2: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade2.pdf
- Grade 3: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade3.pdf
- Grade 4: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade4.pdf
- Grade 5: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade5.pdf
- Grade 6: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade6.pdf

Math for grades 1 through 6, science for grades 1 through 6, and reading for grades 1 through 6 cite the 2025 single-grade files. The pattern is `g1-ScopeandSequence2025.pdf` through `g6-ScopeandSequence2025.pdf` in https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/

Several of those receipts also cite the combined homeschool book (2025): https://static.abeka.com/Abeka/InteractivePDF/ScopeSequence/HomeschoolSS/HomeschoolScopeandSequence2025.pdf

History for grades 1 through 6 cites that same combined book, not the single-grade files. The receipts name the course on the page they used: Grade 1 History and Geography, Grade 2 Our America, Grade 3 Our American Heritage, Grade 4 The History of Our United States, Grade 5 Eastern Hemisphere, and Grade 6 New World History and Geography.

Two source files are unverified because the receipts say they were not extracted on the review machine:

- Grade 3 and grade 4 math single-grade files. Those reviews used the combined book.
- The combined book, for grade 5 and grade 6 math. Those reviews used the single-grade arithmetic files.

Unverified questions were left as written. The large sets are grade 5 history (45) and grade 6 history (173). Grade 5 history left map and research words the page does not define, details beyond the printed line, and capital cities the geography study says to memorize but does not print. Grade 6 history left New World, United States, map, and economics items because the page does not print the specific claim. They are not the ancient-world set, which was moved out.

Smaller sets are marked unverified in the other receipts. The usual reason is that the page names a nearby skill, or names the lesson, and does not print the detail in the question. Those items were not rewritten. The open choices are in the last section.

## Readability

The grade level is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

Each receipt printed two grade scores. Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count, so 17 counts as three. It also printed three Dolch shares: pre-primer and primer, the Dolch 220 service words, and the Dolch 220 plus the noun list.

The table uses the printed-digit score. Grade 2 math uses the scores printed after the two fact edits.

| Grade | Subject | Printed mean | Printed median | Dolch pre-primer and primer | Dolch 220 | Dolch 220 plus nouns |
| --- | --- | --- | --- | --- | --- | --- |
| Kindergarten | Math | -0.68 | -0.47 | 41.0% | 65.6% | 65.9% |
| 1 | Math | 0.30 | -0.07 | 39.5% | 49.1% | 49.1% |
| 2 | Math | 0.80 | 0.53 | 43.8% | 56.2% | 57.6% |
| 3 | Math | 0.62 | 0.53 | 37.8% | 55.8% | 57.6% |
| 4 | Math | 0.04 | 0.08 | 38.8% | 55.7% | 57.8% |
| 5 | Math | 0.17 | 0.53 | 36.2% | 54.6% | 55.4% |
| 6 | Math | 0.69 | 0.54 | 38.1% | 53.5% | 54.7% |
| Kindergarten | Science | 1.51 | 1.47 | 37.3% | 52.1% | 65.0% |
| 1 | Science | 2.34 | 2.28 | 34.1% | 49.7% | 56.7% |
| 2 | Science | 4.81 | 4.45 | 32.0% | 44.0% | 48.7% |
| 3 | Science | 5.83 | 5.68 | 29.5% | 41.9% | 46.8% |
| 4 | Science | 6.19 | 6.13 | 30.0% | 43.1% | 47.7% |
| 5 | Science | 6.83 | 6.74 | 28.6% | 40.1% | 44.5% |
| 6 | Science | 4.66 | 4.73 | 36.3% | 46.8% | 55.0% |
| Kindergarten | English | 0.96 | 1.20 | 40.6% | 51.6% | 62.5% |
| 1 | English | 2.41 | 2.56 | 36.4% | 47.4% | 54.4% |
| 2 | English | 3.43 | 3.27 | 37.6% | 49.4% | 53.2% |
| 3 | English | 3.21 | 2.66 | 37.1% | 48.1% | 51.8% |
| 4 | English | 4.29 | 3.83 | 36.5% | 46.9% | 50.5% |
| 5 | English | 5.24 | 4.96 | 34.4% | 44.8% | 47.1% |
| 6 | English | 4.71 | 4.49 | 35.9% | 46.4% | 48.6% |
| Kindergarten | History | 2.85 | 2.58 | 40.9% | 50.8% | 56.5% |
| 1 | History | 6.16 | 6.80 | 31.7% | 41.9% | 44.5% |
| 2 | History | 6.61 | 6.28 | 32.5% | 42.6% | 44.6% |
| 3 | History | 7.58 | 7.26 | 32.1% | 40.9% | 41.9% |
| 4 | History | 8.06 | 7.98 | 29.3% | 39.5% | 40.7% |
| 5 | History | 5.78 | 5.62 | 34.1% | 45.2% | 46.8% |
| 6 | History | 8.04 | 7.90 | 30.7% | 41.4% | 42.9% |
| Kindergarten | Reading | 0.25 | -0.04 | 44.1% | 54.4% | 62.6% |
| 1 | Reading | 1.82 | 1.70 | 41.4% | 52.8% | 58.3% |
| 2 | Reading | 5.66 | 6.27 | 36.7% | 48.1% | 51.0% |
| 3 | Reading | 6.26 | 6.78 | 35.5% | 46.0% | 47.8% |
| 4 | Reading | 6.79 | 7.12 | 35.9% | 45.7% | 47.3% |
| 5 | Reading | 7.05 | 7.19 | 35.1% | 45.1% | 46.6% |
| 6 | Reading | 7.69 | 7.67 | 35.6% | 46.6% | 48.0% |

Spoken scores match the printed scores when the bank has no numerals. On math, spoken scores sit higher because the numerals are spoken aloud. Grade 1 math has a printed mean of 0.30 and a spoken mean of 2.57. Grade 3 math has a spoken max of 14.68 on a subtraction fact whose printed score is not in the hardest printed list. History spoken scores sit a little above the printed scores.

The receipts left the high scores when the long words are the lesson words. Examples they name: centimeters and kilometers, protractor, evaporation and condensation, personification, semicolon, and short history lines such as July 4. Reading for grades 2 through 6 has a median around 6 to 8 because the stems are short and the topic words are long. Those questions were left.

## Verification

This section uses the rerun on the local scratch branch `scratch/question-bank-verify-2`. That branch was not pushed.

Scratch HEAD: `5088ea2c69e2ce03b04e283a78ac7716165e66db`

The merge order was `origin/main`, then pull requests 11, 12, 13, 14, 15, and 16. Git reported no conflicts.

Pins:

- Pull request 11, `question-bank/wrong-fact-pilot`: `09f6bcd69096b6819117981a0c932b696c36a850`
- Pull request 12, `question-bank/math`: `20f917b315017fe331b43727fcfdf0c528f24fec`
- Pull request 13, `question-bank/science`: `4b3af2302cf60d5169c9849fd67fd3d7646eecb4`
- Pull request 14, `question-bank/english`: `67034b1dc259aa6b89873daff95f3b62644c51be`
- Pull request 15, `question-bank/history`: `4d4fef9cc0e5f1e34035a625f7b012c5817fc9f5`
- Pull request 16, `question-bank/reading`: `82a9de0187c8a7f0a4a82c066da81b67a30277e3`

All 8 `scripts/test-*.mjs` scripts exited 0. That includes the schema test (35 banks, 5,552 questions), the access test, the uniqueness test, and the prek profile test.

Headless Chrome opened the static `index.html` from that scratch worktree. The matrix was 105 cells: 7 grades times 5 subjects times Learn, Test, and Family Quiz Night. All 105 loaded a question. Pass 105. Fail 0. Every wrong answer showed Why. Every Learn and Test correct answer showed Fun Fact. A profile saved as `prek` still loaded, and the picker said Kindergarten. Console errors: none.

A correct answer in Family Quiz Night shows Yes and Correct and no fun fact. That behavior is unchanged from before this review. It is an open question below. It is not a failed cell.

## Left for Logan

Nothing in this section is merged.

Family Quiz Night is decided. A right answer shows Yes and Correct and does not show the fun fact. A wrong answer still shows Why. No code was edited.

Memorial Day is decided. It stays the last Monday in May. The grade 2 page says May 30. The grade 5 and grade 6 history receipts both say this. No code was edited.

Kindergarten math is decided for the additions. Addition families through 10, time, coins, the calendar, and one half are in the bank. That is 57 new questions. The bank is 132. The code change is on [pull request 18](https://github.com/loganlbridgeford/kids-learning-app/pull/18) (`0920137d57503754ca26fb5465913001bcc6bef4`). Skip counting, the red-blue color pattern, and the old notes that still say Pre-K were not changed. Those three are still open. Skip counting is on the K5 pages and is not in this bank. `prek-math-075` asks what color comes next in red, blue, red, blue. Say if that color pattern should change. `scripts/_qa-prek-g1.md` and `scripts/_ship-fn-flow.md` still say Pre-K. Say if those old notes should say Kindergarten.

Grades 1 to 6 math are decided. Each open placement choice follows the 2025 Abeka page for that grade. The banks for grades 1 to 6 are 79, 117, 290, 293, 280, and 244. The code change is on [pull request 22](https://github.com/loganlbridgeford/kids-learning-app/pull/22) (`15798fe1e3add339418e0117a252cbb93ead3480`).

Kindergarten science is a separate earlier decision. The bank keeps "Who cares for the animals?" and "Who designed your body?". 17 off-heading items were removed. The bank is 58. The code change is on [pull request 17](https://github.com/loganlbridgeford/kids-learning-app/pull/17) (`60203a4173e427889bab6f6cd06e177fe8c9e3d1`).

Science grades 1 through 6 are decided. Every science question in those grades stays. Metamorphosis, adaptation, and the other topics that are hard to read stay. [Pull request 13](https://github.com/loganlbridgeford/kids-learning-app/pull/13) was not given question cuts.

Kindergarten English phonics are decided. Eight K5 phonics questions were added. The choices show ch, th, ou, st, and bl. Speech says chuh, thuh, ouh, stuh, and bluh. One of the eight asks which word ends with two different consonants. The code change is on [pull request 19](https://github.com/loganlbridgeford/kids-learning-app/pull/19) (`9b759c8ce9f3c45d069ce90a1af1a2e185283d80`).

The other English items are still open. The sight words to, do, and of were not put back, because they were not in the bank before the K4 pass. Spelling of number words stayed out of this English bank. Spaces between words, the first letter, the last letter, and counting letters are unverified and were left in place. Grades 1 and 6 leave the articles a and an unverified. The grade 1 through grade 6 language pages that were checked do not name them. Grade 5 leaves tone, formal wording, central idea, paraphrase with a citation, and whom unverified. Grade 6 also leaves paraphrase and dangling or misplaced modifiers unverified.

Grade 1 history holidays are decided. The bank keeps Christmas, New Year's Day, Martin Luther King Jr. Day, Veterans Day, Memorial Day, Flag Day, and Labor Day. Grade 3 history is decided. The 69 civics questions are now Our American Heritage biographies. Both code changes are on [pull request 21](https://github.com/loganlbridgeford/kids-learning-app/pull/21) (`7a38df4243c085edeccffd6048e08956898f83a7`).

The other history items are still open. Kindergarten follows K5 Social Studies. The earlier pass followed K4. Say if skills, health, or music on the same K5 file should come back, and if you want a biography line the page does not print. The White House, 50 stars, 13 stripes, and flag-color meanings were not put back. The grade 1 flag-color fact is still valor, purity, and justice. The page does not print those words. In grade 2, the three branches, the Bill of Rights, the Constitution, Jamestown, and Sacagawea are later-grade lines. Martin Luther King Jr. and Rosa Parks are not on the grade 2 people list. Jackie Robinson and Jim Thorpe are. The page says five oceans. The bank still has "What is culture (simple)?" The grade 4 ocean fact includes the Arctic coast of Alaska. Say if this grade should name only the Atlantic and Pacific.

Reading is decided for theme, mood, point of view, and the short passages. Theme, mood, and point of view stay out of grades whose Abeka page does not teach them. Grades 2 to 6 definition stems became short passages. There are 586 stems. The printed medians for grades 2 to 6 are 1.72, 3.38, 4.39, 5.10, and 6.22. The code change is on [pull request 23](https://github.com/loganlbridgeford/kids-learning-app/pull/23) (`b5c08748c31ee8f06359a20854fd80d62b8594d5`). Metaphor, simile, satire, and the other removed skills were not brought back.

Reading skills Logan asked about are decided. Kindergarten main character is back (`prek-read-076`). Kindergarten reading is 76. Grade 1 fiction, nonfiction, main idea, and fact and opinion are back (`g1-read-081` through `g1-read-084`). Grade 1 reading is 84. Grades 2 to 6 already had those skills, so they were not copied. Theme, mood, and point of view stay out. Syllable counting was already gone from grade 4 and grade 5 reading. Those banks stay 140 and 160. It now lives in English: `g4-eng-140` (rainbow; grade 4 English is 213), `g5-eng-161` (imagination), and `g5-eng-162` (what a syllable is; grade 5 English is 219). The reading change is on [pull request 23](https://github.com/loganlbridgeford/kids-learning-app/pull/23) (`b45eeaaa6c4ddf3d4f303a65ee577a9bac60754a`). The English change is on [pull request 19](https://github.com/loganlbridgeford/kids-learning-app/pull/19) (`2d9e2c99b853a4c04a80de0bd6d68bc2b0c85179`). The other removed reading skills are still open. In kindergarten, they are real versus pretend, predict, and syllables. In grade 1, they are biography and predict. In grade 2, they are metaphor, simile, and biography. In grade 3, they are metaphor, first and third person, narrator, hyperbole, and foreshadowing. In grade 4, they are personification, flashback, irony, protagonist, and antagonist. Foreshadowing stayed in grade 4. In grade 5, they are antagonist, tone, motif, and allusion. In grade 6, they are satire, propaganda, sources, websites, motif, allusion, and antagonist.

Items marked unverified were left in place. Kindergarten still has left to right, top left, "words are made of letters," and "ask a grown-up." Grade 1 still has the caption, the nursery rhyme, retell, and the cover and left-to-right items. The upper grades still have inform, entertain, persuade, the caption, the glossary, the illustrator, chronological order, and conflict. Grade 6 also still has the memoir, round and flat characters, and omniscient or limited point of view.

Logan decided to keep all 119 flagged history questions. That is the 20 grade 5 move-or-cut questions and the 99 grade 6 move-or-cut questions. The cuts were not applied. None of those questions were deleted, and none were moved to another grade. The code change is on [pull request 20](https://github.com/loganlbridgeford/kids-learning-app/pull/20) (`dfac328a810be09c8ffc473697387d2cc1c74d49`), branch `question-bank/history-unverified`. The list is in the section Unverified grade 5 and grade 6 history, later in this file.

`grade6-history-world-040` fits. Canada shares the longest border with the United States. The source is https://www.international.gc.ca/country-pays/us-eu/relations.aspx?lang=eng That page says Canada and the U.S. share a land border that, at close to 9,000 km, is the longest international border in the world. The question was left as written.

Four Bill of Rights items were checked and left as written. `g6-hist-079` already says the right to a lawyer is not in the First Amendment, and the fact already names the Sixth Amendment. `g6-hist-n072` is about jury service. `g6-hist-n121` is about due process. `grade6-history-us-048` says the Bill of Rights is the first 10 amendments.

Eleven grade 6 questions were rewritten in plainer words on pull request 20. The topic stayed, and the answer is still the accurate one.

| Id | Before | After |
| --- | --- | --- |
| `g6-hist-n045` | Judicial review is the courts’ power to… Decide whether a law follows the Constitution. | Judicial review lets a court check a law. What does the court check? Whether the law follows the Constitution. |
| `g6-hist-n087` | Marbury v. Madison (1803) is important because it established… Judicial review — courts can strike down laws that break the Constitution. | Marbury v. Madison is a famous court case. What did it set up? Judicial review, so a court can throw out a law that breaks the Constitution. |
| `g6-hist-n089` | The Electoral College formally elects… The President and Vice President. | The Electoral College picks the winners of a national election. Who does it pick? The President and the Vice President. |
| `g6-hist-n091` | The 12th Amendment (1804) changed presidential elections by… Having electors cast separate votes for President and Vice President. | What did the 12th Amendment change? Electors vote separately for President and for Vice President. |
| `g6-hist-n092` | The word “gerrymander” comes from an 1812 Massachusetts district shaped like a salamander under Governor… Elbridge Gerry. | Which governor gave us the word gerrymander? Elbridge Gerry. |
| `g6-hist-n084` | The Elastic Clause lets Congress… Make laws “necessary and proper” to carry out its listed powers. | The elastic clause lets Congress pass extra laws. What kind of laws? Laws that are needed to carry out powers the Constitution already lists. |
| `g6-hist-n085` | A reserved power is one that… The Constitution leaves to the states (or the people). | A reserved power is set aside. Who is it for? The states or the people. |
| `g6-hist-n086` | A concurrent power is one that… Both the national government and the states may use, like taxing. | A concurrent power is shared. Who gets to use it? Both the national government and the states. |
| `g6-hist-n073` | Naturalization is the process by which… An immigrant becomes a U.S. citizen. | Naturalization is one way to become a citizen. What is that way? The steps for a person from another country to become a U.S. citizen. |
| `g6-hist-n116` | Mercantilism was the idea that colonies should… Supply the parent country with raw goods and buy its finished products. | Mercantilism was a trade idea for colonies. What should colonies do? Send raw goods to the parent country and buy the finished goods it made. |
| `g6-hist-n095` | Interest on a loan is… The extra money you pay for the privilege of borrowing. | What is interest on a loan? The extra money you pay when you borrow. |

## Unverified grade 5 and grade 6 history

This section records the later pass over the questions the history receipts had left unverified. The question edits are on [pull request 20](https://github.com/loganlbridgeford/kids-learning-app/pull/20), branch `question-bank/history-unverified`. They are not copied onto this branch. Pull request 11 stays open.

Grade 5 has 45 unverified questions. 23 fit, 2 were fixed, and 20 are move or cut. None were unlabeled. The bank stays at 252 questions. The two fixes are `g5-hist-083` and `g5-hist-113`.

Grade 6 has 173 unverified questions. 73 fit, 0 were fixed, and 99 are move or cut. The earlier pass left `grade6-history-world-040` unlabeled. It now fits. Global Affairs Canada says Canada and the U.S. share a land border of close to 9,000 km, the longest international border in the world: https://www.international.gc.ca/country-pays/us-eu/relations.aspx?lang=eng The question was left as written. The bank stays at 234 questions.

Moves and cuts were not applied. No question was deleted.

Pages opened:

- https://www.bjupress.com/category/elementary-social-studies/5th-grade-social-studies/5637160400.c
- https://www.bjupress.com/elementary-social-studies
- https://www.bjupress.com/category/social-studies/6th-grade-social-studies/5637160438.c
- https://www.bjupress.com/pdfs/lpo/heritage-studies-6-4th-lpo.pdf
- https://www.bjupress.com/pdfs/catalogs/2026-biblical-worldview-scope-and-sequence.pdf
- https://www.coreknowledge.org/wp-content/uploads/2023/03/CK_Sequence2023_GK8_W3.pdf
- https://www.coreknowledge.org/history-geography/
- https://christianlight.org/shop-curriculum/by-subject/social-studies
- https://prod-clp-files.s3.amazonaws.com/samples/Scope-and-Sequence-for-Social-Studies-5.pdf
- https://www.sonlight.com/pages/scope-and-sequence
- https://www.sonlight.com/pages/level-e
- https://www.sonlight.com/pages/level-f
- https://www.memoriapress.com/wp-content/uploads/2024/05/Scope-Sequence.pdf
- https://www.memoriapress.com/curriculum/american-and-modern-studies/states-and-capitals-set/
- https://shop.notgrass.com/america-the-beautiful-how-it-works
- https://tea.texas.gov/educators/subject-areas/grade-5-2024-2025-crosswalk.pdf
- https://tea2.tea.texas.gov/educators/subject-areas/grade-6-2024-2025-crosswalk.pdf
- https://education.nationalgeographic.org/resource/latitude/
- https://education.nationalgeographic.org/resource/longitude/
- https://en.wikipedia.org/wiki/List_of_national_capitals
- https://en.wikipedia.org/wiki/List_of_capitals_in_the_United_States
- https://en.wikipedia.org/wiki/Official_languages_of_Canada
- https://en.wikipedia.org/wiki/List_of_official_languages_by_country_and_territory
- https://en.wikipedia.org/wiki/Ecuador
- https://en.wikipedia.org/wiki/Atacama_Desert
- https://en.wikipedia.org/wiki/Panama_Canal
- https://en.wikipedia.org/wiki/List_of_U.S._states_and_territories_by_area
- https://en.wikipedia.org/wiki/Lake_Michigan
- https://en.wikipedia.org/wiki/List_of_longest_rivers_of_the_United_States
- https://www.usgs.gov/water-science-school/science/rivers-world-worlds-longest-rivers
- https://www.time.gov/

An ACSI standards page was not opened. A Census Bureau regions page timed out. A USA.gov state governments page was opened and did not list the capitals. Abeka is not cited as the new source.

Grade 5 move or cut:

- `g5-hist-085`: Texas grade 6, not grade 5, names natural resources as a factor of production.
- `g5-hist-128`: Core Knowledge places the roots of democratic government in grade 6, with Athens.
- `g5-hist-130`: Texas grade 6, not grade 5, asks students to describe traits that define cultures.
- `g5-hist-039`: The United Nations line is in the later Core Knowledge U.S. history unit, after World War II. No opened grade 5 page names the United Nations.
- `grade5-history-world-012`: BJU Heritage Studies 6 compares life in Sparta with life in Athens. Core Knowledge grade 6 says Sparta defeated Athens. That is not a grade 5 unit in the pages that were opened.
- `grade5-history-world-021`: Core Knowledge states that Vesuvius buried Pompeii in the grade 3 Rome unit.
- `grade5-history-world-023`: Core Knowledge places the Silk Road in the grade 4 China unit.
- `grade5-history-world-025`: Core Knowledge places medieval castles in grade 4. BJU Heritage Studies 6 also teaches the medieval castle.
- `grade5-history-world-026`: BJU Heritage Studies 6 teaches the steps of becoming a knight and life on a manor. Core Knowledge grade 4 names lords and knights.
- `grade5-history-world-027`: Core Knowledge grade 4 names the Magna Carta, King John, and 1215. BJU Heritage Studies 6 also traces the Magna Carta.
- `grade5-history-world-038`: Core Knowledge grade 6 says the Industrial Revolution began in Great Britain.
- `grade5-history-world-041`: BJU Heritage Studies 6 teaches how the ancient Shona built zimbabwes, in the Africa chapter. That course is grade 6.
- `grade5-history-geography-031`: Core Knowledge grade 4 names the Himalayas and Mount Everest.
- `grade5-history-geography-032`: Core Knowledge grade 6 studies the Sahara as a great hot desert. Grade 4 also names it.
- `grade5-history-geography-033`: The five named oceans, including the Southern Ocean, are introduced early in Core Knowledge and reviewed as major oceans in grade 6, not as a grade 5 unit.
- `grade5-history-geography-041`: Tokyo is the capital of Japan on the national capitals list. Memoria Press puts Asia capitals in grade 6 geography, not grade 5.
- `grade5-history-geography-043`: Beijing is the capital of China on the national capitals list. Memoria Press puts Asia capitals in grade 6 geography, not grade 5.
- `grade5-history-geography-049`: Nairobi is the capital of Kenya on the national capitals list. Memoria Press puts sub-Saharan Africa capitals in grade 6 geography.
- `grade5-history-geography-059`: New Delhi is the capital of India on the national capitals list. Memoria Press puts Asia capitals in grade 6 geography.
- `grade5-history-geography-061`: Canberra is the capital of Australia on the national capitals list. Memoria Press puts Oceania capitals in grade 6 geography.

Grade 6 move or cut:

- `g6-hist-002`: Brown, voting rights, Little Rock, the Montgomery bus boycott, and King belong with modern U.S. history. Sonlight Level E is the fifth-grade course through the late twentieth century. The opened grade 6 courses stop before that.
- `g6-hist-003`: The Dust Bowl is in the Core Knowledge Depression unit, which sits after grade 6, and Sonlight Level E covers the Great Depression in fifth grade.
- `g6-hist-005`: Brown, voting rights, Little Rock, the Montgomery bus boycott, and King belong with modern U.S. history. Sonlight Level E is the fifth-grade course through the late twentieth century. The opened grade 6 courses stop before that.
- `g6-hist-008`: A two-term limit on the president is not in the opened grade 5 or grade 6 scope lines. It sits with later U.S. government study.
- `g6-hist-027`: Shays' Rebellion, the Great Compromise, the Federalist Papers, and the Articles of Confederation are in the Core Knowledge constitution unit after the grade 6 course. Texas grade 5 studies the Constitution of 1787.
- `g6-hist-030`: World War I, World War II, D-Day, the Holocaust, internment, and the League of Nations are not in the opened grade 6 courses. Sonlight Level E covers those wars in fifth grade, and Core Knowledge prints the details in a later U.S. history unit.
- `g6-hist-049`: Brown, voting rights, Little Rock, the Montgomery bus boycott, and King belong with modern U.S. history. Sonlight Level E is the fifth-grade course through the late twentieth century. The opened grade 6 courses stop before that.
- `g6-hist-052`: World War I, World War II, D-Day, the Holocaust, internment, and the League of Nations are not in the opened grade 6 courses. Sonlight Level E covers those wars in fifth grade, and Core Knowledge prints the details in a later U.S. history unit.
- `g6-hist-054`: Texas grade 5, not grade 6, teaches the Missouri Compromise, Reconstruction, and the 13th, 14th, and 15th Amendments. Core Knowledge grade 5 also names those amendments.
- `g6-hist-067`: World War I, World War II, D-Day, the Holocaust, internment, and the League of Nations are not in the opened grade 6 courses. Sonlight Level E covers those wars in fifth grade, and Core Knowledge prints the details in a later U.S. history unit.
- `g6-hist-079`: Core Knowledge grade 4 and Texas grade 5 teach the Bill of Rights, including speech and religion, due process, and a jury. The right to a lawyer is not in the First Amendment.
- `g6-hist-083`: No opened grade 6 page states the census rule. The count belongs with the Constitution unit, which Texas places in grade 5.
- `g6-hist-087`: Core Knowledge grade 5 names impeachment during Reconstruction. The opened grade 6 courses do not.
- `g6-hist-089`: The Berlin Wall, NATO, the Cuban Missile Crisis, and the Cold War are in the later Core Knowledge unit and in Sonlight's fifth-grade modern U.S. course, not in the opened grade 6 courses.
- `g6-hist-100`: Brown, voting rights, Little Rock, the Montgomery bus boycott, and King belong with modern U.S. history. Sonlight Level E is the fifth-grade course through the late twentieth century. The opened grade 6 courses stop before that.
- `g6-hist-111`: Shays' Rebellion, the Great Compromise, the Federalist Papers, and the Articles of Confederation are in the Core Knowledge constitution unit after the grade 6 course. Texas grade 5 studies the Constitution of 1787.
- `g6-hist-114`: Shays' Rebellion, the Great Compromise, the Federalist Papers, and the Articles of Confederation are in the Core Knowledge constitution unit after the grade 6 course. Texas grade 5 studies the Constitution of 1787.
- `g6-hist-132`: The Berlin Wall, NATO, the Cuban Missile Crisis, and the Cold War are in the later Core Knowledge unit and in Sonlight's fifth-grade modern U.S. course, not in the opened grade 6 courses.
- `g6-hist-143`: Prohibition, the GI Bill, and the 26th Amendment sit in twentieth-century U.S. history. Sonlight Level E is the fifth-grade course for that era.
- `g6-hist-155`: Prohibition, the GI Bill, and the 26th Amendment sit in twentieth-century U.S. history. Sonlight Level E is the fifth-grade course for that era.
- `g6-hist-163`: The Berlin Wall, NATO, the Cuban Missile Crisis, and the Cold War are in the later Core Knowledge unit and in Sonlight's fifth-grade modern U.S. course, not in the opened grade 6 courses.
- `g6-hist-n032`: Core Knowledge grade 5 teaches the meeting of Europe and the Americas, including disease and conquest. That is the Columbian Exchange.
- `g6-hist-n033`: Core Knowledge grade 5 teaches the meeting of Europe and the Americas, including disease and conquest. That is the Columbian Exchange.
- `g6-hist-n036`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n037`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n038`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n040`: Texas grade 5, not grade 6, teaches the Missouri Compromise, Reconstruction, and the 13th, 14th, and 15th Amendments. Core Knowledge grade 5 also names those amendments.
- `g6-hist-n041`: Texas grade 5, not grade 6, teaches the Missouri Compromise, Reconstruction, and the 13th, 14th, and 15th Amendments. Core Knowledge grade 5 also names those amendments.
- `g6-hist-n043`: Prohibition, the GI Bill, and the 26th Amendment sit in twentieth-century U.S. history. Sonlight Level E is the fifth-grade course for that era.
- `g6-hist-n044`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n045`: Judicial review, Marbury, dissents, the Electoral College, the election of 1800, the 12th Amendment, and the Gerry-mander story are not in the opened grade 6 courses. Core Knowledge places the Electoral College and the early republic in the constitution unit after grade 6.
- `g6-hist-n047`: Texas grade 5, not grade 6, teaches the Missouri Compromise, Reconstruction, and the 13th, 14th, and 15th Amendments. Core Knowledge grade 5 also names those amendments.
- `g6-hist-n049`: World War I, World War II, D-Day, the Holocaust, internment, and the League of Nations are not in the opened grade 6 courses. Sonlight Level E covers those wars in fifth grade, and Core Knowledge prints the details in a later U.S. history unit.
- `g6-hist-n050`: World War I, World War II, D-Day, the Holocaust, internment, and the League of Nations are not in the opened grade 6 courses. Sonlight Level E covers those wars in fifth grade, and Core Knowledge prints the details in a later U.S. history unit.
- `g6-hist-n051`: World War I, World War II, D-Day, the Holocaust, internment, and the League of Nations are not in the opened grade 6 courses. Sonlight Level E covers those wars in fifth grade, and Core Knowledge prints the details in a later U.S. history unit.
- `g6-hist-n052`: World War I, World War II, D-Day, the Holocaust, internment, and the League of Nations are not in the opened grade 6 courses. Sonlight Level E covers those wars in fifth grade, and Core Knowledge prints the details in a later U.S. history unit.
- `g6-hist-n053`: The Berlin Wall, NATO, the Cuban Missile Crisis, and the Cold War are in the later Core Knowledge unit and in Sonlight's fifth-grade modern U.S. course, not in the opened grade 6 courses.
- `g6-hist-n054`: The Berlin Wall, NATO, the Cuban Missile Crisis, and the Cold War are in the later Core Knowledge unit and in Sonlight's fifth-grade modern U.S. course, not in the opened grade 6 courses.
- `g6-hist-n055`: Brown, voting rights, Little Rock, the Montgomery bus boycott, and King belong with modern U.S. history. Sonlight Level E is the fifth-grade course through the late twentieth century. The opened grade 6 courses stop before that.
- `g6-hist-n056`: Brown, voting rights, Little Rock, the Montgomery bus boycott, and King belong with modern U.S. history. Sonlight Level E is the fifth-grade course through the late twentieth century. The opened grade 6 courses stop before that.
- `g6-hist-n071`: Core Knowledge grade 5 describes U.S. regions, including the Midwest. That is not a grade 6 unit in the pages that were opened.
- `g6-hist-n072`: Core Knowledge grade 4 and Texas grade 5 teach the Bill of Rights, including speech and religion, due process, and a jury. The right to a lawyer is not in the First Amendment.
- `g6-hist-n073`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n074`: Texas grade 5, not grade 6, teaches the Missouri Compromise, Reconstruction, and the 13th, 14th, and 15th Amendments. Core Knowledge grade 5 also names those amendments.
- `g6-hist-n075`: Shays' Rebellion, the Great Compromise, the Federalist Papers, and the Articles of Confederation are in the Core Knowledge constitution unit after the grade 6 course. Texas grade 5 studies the Constitution of 1787.
- `g6-hist-n076`: Shays' Rebellion, the Great Compromise, the Federalist Papers, and the Articles of Confederation are in the Core Knowledge constitution unit after the grade 6 course. Texas grade 5 studies the Constitution of 1787.
- `g6-hist-n077`: Shays' Rebellion, the Great Compromise, the Federalist Papers, and the Articles of Confederation are in the Core Knowledge constitution unit after the grade 6 course. Texas grade 5 studies the Constitution of 1787.
- `g6-hist-n078`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n079`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n080`: No opened grade 6 page states the census rule. The count belongs with the Constitution unit, which Texas places in grade 5.
- `g6-hist-n081`: Core Knowledge grade 5 names impeachment during Reconstruction. The opened grade 6 courses do not.
- `g6-hist-n082`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n083`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n084`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n085`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n086`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n087`: Judicial review, Marbury, dissents, the Electoral College, the election of 1800, the 12th Amendment, and the Gerry-mander story are not in the opened grade 6 courses. Core Knowledge places the Electoral College and the early republic in the constitution unit after grade 6.
- `g6-hist-n088`: Judicial review, Marbury, dissents, the Electoral College, the election of 1800, the 12th Amendment, and the Gerry-mander story are not in the opened grade 6 courses. Core Knowledge places the Electoral College and the early republic in the constitution unit after grade 6.
- `g6-hist-n089`: Judicial review, Marbury, dissents, the Electoral College, the election of 1800, the 12th Amendment, and the Gerry-mander story are not in the opened grade 6 courses. Core Knowledge places the Electoral College and the early republic in the constitution unit after grade 6.
- `g6-hist-n090`: Judicial review, Marbury, dissents, the Electoral College, the election of 1800, the 12th Amendment, and the Gerry-mander story are not in the opened grade 6 courses. Core Knowledge places the Electoral College and the early republic in the constitution unit after grade 6.
- `g6-hist-n091`: Judicial review, Marbury, dissents, the Electoral College, the election of 1800, the 12th Amendment, and the Gerry-mander story are not in the opened grade 6 courses. Core Knowledge places the Electoral College and the early republic in the constitution unit after grade 6.
- `g6-hist-n092`: Judicial review, Marbury, dissents, the Electoral College, the election of 1800, the 12th Amendment, and the Gerry-mander story are not in the opened grade 6 courses. Core Knowledge places the Electoral College and the early republic in the constitution unit after grade 6.
- `g6-hist-n094`: BJU's early elementary scope names budgets. Loan interest and a family budget are not in the opened grade 6 economics lines, which cover resources, scarcity, and supply and demand.
- `g6-hist-n095`: BJU's early elementary scope names budgets. Loan interest and a family budget are not in the opened grade 6 economics lines, which cover resources, scarcity, and supply and demand.
- `g6-hist-n108`: No opened grade 6 page states cultural diffusion, B.C.E. and C.E., this definition of civic virtue, pilgrimage, why amendments are hard, or the word boycott.
- `g6-hist-n112`: No opened grade 6 page states cultural diffusion, B.C.E. and C.E., this definition of civic virtue, pilgrimage, why amendments are hard, or the word boycott.
- `g6-hist-n115`: Texas grade 5 teaches the colonies and colonial trade. Mercantilism belongs there, not in the opened grade 6 courses.
- `g6-hist-n116`: Texas grade 5 teaches the colonies and colonial trade. Mercantilism belongs there, not in the opened grade 6 courses.
- `g6-hist-n119`: No opened grade 6 page states cultural diffusion, B.C.E. and C.E., this definition of civic virtue, pilgrimage, why amendments are hard, or the word boycott.
- `g6-hist-n121`: Core Knowledge grade 4 and Texas grade 5 teach the Bill of Rights, including speech and religion, due process, and a jury. The right to a lawyer is not in the First Amendment.
- `g6-hist-n123`: Core Knowledge grade 4 defines a constitution, an amendment, and a republic as government by elected representatives.
- `g6-hist-n124`: Core Knowledge grade 4 defines a constitution, an amendment, and a republic as government by elected representatives.
- `g6-hist-n125`: Federalism, checks and balances, how a bill becomes a law, House and Senate seats, the Cabinet, treaties, the elastic clause, naturalization, and reserved and concurrent powers belong with the Constitution. Texas places that framework in grade 5. No opened grade 6 page states these claims.
- `g6-hist-n126`: Core Knowledge grade 4 names the Seneca Falls convention. Grade 6 names Susan B. Anthony and the Nineteenth Amendment, not the 1848 meeting.
- `g6-hist-n129`: Core Knowledge grade 5, not grade 6, teaches map projections and reading maps of an earlier time.
- `g6-hist-n134`: No opened grade 6 page states cultural diffusion, B.C.E. and C.E., this definition of civic virtue, pilgrimage, why amendments are hard, or the word boycott.
- `g6-hist-n140`: No opened grade 6 page states cultural diffusion, B.C.E. and C.E., this definition of civic virtue, pilgrimage, why amendments are hard, or the word boycott.
- `g6-hist-n141`: Core Knowledge grade 4 defines a constitution, an amendment, and a republic as government by elected representatives.
- `g6-hist-n142`: No opened grade 6 page states the census rule. The count belongs with the Constitution unit, which Texas places in grade 5.
- `g6-hist-n143`: No opened grade 6 page states cultural diffusion, B.C.E. and C.E., this definition of civic virtue, pilgrimage, why amendments are hard, or the word boycott.
- `g6-hist-n144`: Brown, voting rights, Little Rock, the Montgomery bus boycott, and King belong with modern U.S. history. Sonlight Level E is the fifth-grade course through the late twentieth century. The opened grade 6 courses stop before that.
- `g6-hist-n145`: Core Knowledge grade 5, not grade 6, teaches map projections and reading maps of an earlier time.
- `grade6-history-world-035`: Core Knowledge grade 5, not grade 6, teaches the Inca, the Andes cities, and Machu Picchu in Peru.
- `grade6-history-world-036`: Core Knowledge grade 5, not grade 6, teaches the Inca, the Andes cities, and Machu Picchu in Peru.
- `grade6-history-geography-021`: The area list says Alaska is the largest state and Rhode Island is the smallest. Core Knowledge places the fifty states in grade 5.
- `grade6-history-geography-022`: The area list says Alaska is the largest state and Rhode Island is the smallest. Core Knowledge places the fifty states in grade 5.
- `grade6-history-geography-023`: Core Knowledge grade 4 names Denali as the high mountain of North America.
- `grade6-history-geography-024`: The Lake Michigan page says it is the only Great Lake fully inside the United States. Core Knowledge lists the Great Lakes in grade 5.
- `grade6-history-geography-025`: Core Knowledge grade 5 names the five Great Lakes, the Appalachians, the Mississippi, and the Gulf of Mexico.
- `grade6-history-geography-026`: The longest-rivers list ranks the Missouri first in the United States. Core Knowledge names that river in grade 5 U.S. geography.
- `grade6-history-geography-027`: Core Knowledge grade 5 names the five Great Lakes, the Appalachians, the Mississippi, and the Gulf of Mexico.
- `grade6-history-geography-029`: Core Knowledge grade 5 names the five Great Lakes, the Appalachians, the Mississippi, and the Gulf of Mexico.
- `grade6-history-us-042`: The Wright brothers, Bell's patent year, Lewis and Clark, the Constitution of 1787, and Edison are not claims in the opened grade 6 history list. Texas grade 5 names Lewis and Clark and the Constitution of 1787. Core Knowledge grade 6 does mention new inventions, but it does not name these people or years.
- `grade6-history-us-043`: The Wright brothers, Bell's patent year, Lewis and Clark, the Constitution of 1787, and Edison are not claims in the opened grade 6 history list. Texas grade 5 names Lewis and Clark and the Constitution of 1787. Core Knowledge grade 6 does mention new inventions, but it does not name these people or years.
- `grade6-history-us-044`: Texas grade 5, not grade 6, teaches the Missouri Compromise, Reconstruction, and the 13th, 14th, and 15th Amendments. Core Knowledge grade 5 also names those amendments.
- `grade6-history-us-046`: The Wright brothers, Bell's patent year, Lewis and Clark, the Constitution of 1787, and Edison are not claims in the opened grade 6 history list. Texas grade 5 names Lewis and Clark and the Constitution of 1787. Core Knowledge grade 6 does mention new inventions, but it does not name these people or years.
- `grade6-history-us-047`: The Wright brothers, Bell's patent year, Lewis and Clark, the Constitution of 1787, and Edison are not claims in the opened grade 6 history list. Texas grade 5 names Lewis and Clark and the Constitution of 1787. Core Knowledge grade 6 does mention new inventions, but it does not name these people or years.
- `grade6-history-us-048`: Core Knowledge grade 4 and Texas grade 5 teach the Bill of Rights, including speech and religion, due process, and a jury. The right to a lawyer is not in the First Amendment.
- `grade6-history-us-050`: The Wright brothers, Bell's patent year, Lewis and Clark, the Constitution of 1787, and Edison are not claims in the opened grade 6 history list. Texas grade 5 names Lewis and Clark and the Constitution of 1787. Core Knowledge grade 6 does mention new inventions, but it does not name these people or years.
