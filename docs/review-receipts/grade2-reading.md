# Grade 2 reading review

Reviewed all 100 questions in `data/grade2/reading.json` on 23 October 2026.

## Counts

These counts overlap. One question can be an accuracy fix and a curriculum change.

- Questions reviewed: 100
- Accuracy fixes: 16
- Fun facts rewritten: 36
- wrongFact added: 0
- Reading-level rewrites: 24
- Curriculum-fit changes: 25

64 questions were left as they were. Each of those facts already says why the answer is right, so no `wrongFact` was added.

The 16 accuracy fixes are facts that named the wrong skill, a template line that did not give a reason, the happy-ending fact that said characters always solve the problem (`037`), and the character fact that called the main character a protagonist (`039`).

The 25 curriculum-fit changes left a skill the grade 2 reading pages do not name. Point of view, metaphor, simile, personification, hyperbole, mood, theme, biography, summary, text evidence, an index, and a table of contents moved to a grade 2 skill: cause and effect, problem and solution, predict, compare and contrast, main idea, moral, fact and opinion, real versus make-believe, or a chart, map, recipe, or sign.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g2-read-003 | Third-person POV uses… | The rain fell. Then the game stopped. What is the effect? |
| g2-read-004 | What is a table of contents for? | The recipe says add milk, then stir. What do you do first? |
| g2-read-008 | Compare means find… | Fact: To compare is to find how things are alike. |
| g2-read-009 | Conflict is… | Fact: The conflict is the challenge the characters face. |
| g2-read-012 | Resolution is… | The dog is lost. Then the girl finds him. What is the solution? |
| g2-read-013 | A biography is… | Which could happen in real life? |
| g2-read-014 | A table of contents helps you… | A map key shows a tree means a park. What does the tree mean? |
| g2-read-017 | A summary should be… | The page is all about frogs in a pond. What is the main idea? |
| g2-read-018 | Who is the main character? | Fact: The main character is the most important character in the story. |
| g2-read-019 | What is a problem in a story? | Fact: The problem is what goes wrong for the characters. |
| g2-read-022 | Biography is… | A story says, "Be kind to a friend." What is the moral? |
| g2-read-024 | Personification… | The wind blew. The hat came off. What is the cause? |
| g2-read-026 | First-person uses… | Sam lost his shoe. He looked under the bed. What might happen next? |
| g2-read-028 | Third-person uses… | One cookie is big. One cookie is small. How are they different? |
| g2-read-032 | A metaphor… | The story happens in a barn at night. What is the setting? |
| g2-read-035 | Heading helps… | The graph shows more rainy days than sunny days. What does it show? |
| g2-read-037 | If a story ends happily, the ending is… | First the class lined up. Then they walked in. What happened last? |
| g2-read-039 | What is a character? | Fact: A character is a person or animal in a story. |
| g2-read-040 | If a character feels scared, the mood might be… | Which is a fact? |
| g2-read-041 | A heading in nonfiction… | The sign says, "Walk in the hall." What should you do? |
| g2-read-042 | Hyperbole… | Which is an opinion? |
| g2-read-052 | An author is… | Fact: The author is the person who writes the text. |
| g2-read-056 | Contrast means find… | Fact: To contrast is to find how things are different. |
| g2-read-058 | A fable often includes… | Fact: A fable often has a moral and animal characters. |
| g2-read-059 | What are speech bubbles in some books? | First they plant. Next they water. What happens first? |
| g2-read-065 | A simile… | Which is make-believe? |
| g2-read-066 | First-person POV uses… | The text is mostly about how to feed a dog. What is the main idea? |
| g2-read-067 | What is the theme of a story (simple idea)? | Which sentence is an opinion? |
| g2-read-068 | A heading helps you… | A recipe says bake for 10 minutes. How long do you bake? |
| g2-read-076 | Author is… | Fact: The author is the writer of the book. |
| g2-read-077 | Fantasy often includes… | Fact: Fantasy often has magic or events that could not happen. |
| g2-read-081 | Text evidence is… | A chart shows 3 dogs and 1 cat. How many dogs does it show? |
| g2-read-084 | An index helps you… | The sign says "Stop." What should you do? |
| g2-read-092 | What does a fairy tale often have? | A fable ends with "Tell the truth." What is the moral? |
| g2-read-095 | A good summary is… | A red hat and a blue hat are both hats. How are they alike? |
| g2-read-097 | Problem/solution structure… | Fact: Problem and solution means a story shows a problem and how it is fixed. |
## Abeka scope

- Homeschool grade 2 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g2-ScopeandSequence2025.pdf
- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx

Checked lines from the grade 2 reading section: oral and silent reading, vocabulary, fluency, and comprehension; maps, charts, graphs, recipes, and posted signs; literary terms main character, plot, setting, moral, title, author, main idea, and author's intent; character feelings; cause and effect and problem and solution; predict; compare; fanciful versus realistic events; fact and opinion in the comprehension reader.

Grade 3 marks a red first introduction on simile, summary, fiction and nonfiction as types, biography, and text evidence. Grade 4 introduces metaphor and first and third person. Grade 5 introduces personification, theme, and mood. Those left this bank.

Unverified:

- The page says illustration analysis. It does not say illustrator or caption. Those items stayed.
- The page says author's intent. It does not list inform, entertain, and persuade as three names. Those items stayed.
- The page says definitions for new words. It does not say context clues. Those items stayed.
- The page says a glossary in language and a glossary in one reader. The glossary items stayed.
- The page says sequence. It does not say chronological. `062` stayed.
- Headings are not named. The heading items were changed. Captions were not.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade2/reading.json`

- Printed digits: mean 5.66, median 6.27, min -1.55, max 14.55
- Spoken numerals: mean 5.67, median 6.27, min -1.55, max 14.55
- Alphabetic tokens: 3250
- Dolch pre-primer and primer: 36.7%
- Dolch 220 service words: 48.1%
- Dolch 220 plus the noun list: 51.0%

The max of 14.55 is `g2-read-094` ("Nonfiction is…"). The line is short, and nonfiction, information, textbooks, and biographies carry the syllables. The median is high for the same reason: many stems are a few words plus a grade 2 topic word. The topic words may sit outside Dolch.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade2/reading.json` reported 100 questions and 89 whose fact text does not contain the option string. Those facts already say why in other words. `wrongFact` was left off.

## For Logan

- The median grade level is about 6 because the topic words are long and the stems are short. Say if those definitions should become short passages.
- Point of view, metaphor, simile, theme, mood, and biography left grade 2. Say if any should come back.
- Inform, entertain, persuade, caption, context clues, and chronological are called out under Unverified.

## Passage pass, 24 October 2026

73 definition stems in `data/grade2/reading.json` became short passages. 27 questions that were already passages, or that start with Which, stayed. Ids stayed the same. Metaphor, simile, and the other skills removed on 23 October were not restored.

The 2025 grade 2 scope does not name literary theme, mood, or point of view. Those three stay out. `g2-read-098` was still a theme definition and is now a moral passage. No grade 2 question uses those three terms.

Flesch-Kincaid printed digits: mean 1.73, median 1.72 (was median 6.27). Spoken numerals: mean 1.77, median 1.76. Dolch pre-primer plus primer 41.9%, Dolch 220 53.2%, Dolch 220 plus nouns 57.7%. `flags.mjs` reported 58 facts that do not quote the option. Those facts still say why. No `wrongFact` was added.
