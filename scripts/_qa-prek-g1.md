# Pre-K + Grade 1 quiz QA

Reviewed every item in `data/prek/` and `data/grade1/` (math, reading, english, science, history). Flagged only kid-facing problems: dual-true keys, leftover writer labels, joke distractors, wrong-topic/false facts, missing/wrong keys.

Math banks are mostly clean (keys check out). English / reading / history / science recycle the same leftover-label pool and joke pool. Grade 1 is largely a clone of Pre-K with the same defects.

---

## Blockers

### Two options that are both true

- `data/prek/english.json` / **prek-eng-039** / “Which sentence needs a capital letter at the start?” / All four choices (`we play outside.`, `the dog ran home.`, `my friend likes pizza.`, `we went to school yesterday.`) need a starting capital. Keying only the first is arbitrary.
- `data/grade1/english.json` / **g1-eng-005** / same stem / same four uncapitalized sentences. Clone of the prek item.
- `data/prek/english.json` / **prek-eng-038** / “Which should be capitalized?” / Keyed `Monday` is already capitalized; `monday is fine`, `the dog ran home.`, and `my friend likes pizza.` all also need capitals. A kid can fairly pick any of the three uncapitalized lines.
- `data/grade1/english.json` / **g1-eng-026** / same stem / `Monday` vs `the dog ran home.` / `my friend likes pizza.` (plus leftover `a period`). Same dual-true.
- `data/prek/history.json` / **prek-hist-041** / “Who helps students at school besides teachers?” / `nurses`, `librarians`, `Principals and helpers`, `custodians` are **all** true. The fact even names librarians.
- `data/grade1/history.json` / **g1-hist-065** / same stem / same four true jobs.
- `data/prek/history.json` / **prek-hist-039** / “Freedom of speech means…” / `People can share ideas respectfully` **and** `People may talk` are both true enough that a kid can fairly pick either.
- `data/grade1/history.json` / **g1-hist-043** / same stem / same dual-true pair.
- `data/grade1/history.json` / **g1-hist-013** / “What is a responsibility?” / `Something you do` and `Something you should do` are both defensible.
- `data/prek/science.json` / **prek-sci-011** / “Which is a solid?” / Correct is `Ice cube`, but distractor `a magnet` is also a solid.
- `data/grade1/science.json` / **g1-sci-050** / same stem / `Ice cube` + leftover `a magnet` (also a solid).
- `data/prek/science.json` / **prek-sci-009** / “What is the difference between weather and climate?” / `Weather changes` is also true (just incomplete).
- `data/grade1/science.json` / **g1-sci-027** / same stem / same dual-true `Weather changes`.
- `data/prek/reading.json` / **prek-read-022** / “How can you tell a book is nonfiction?” / `It has photos` is a taught classroom heuristic and is often true.
- `data/grade1/reading.json` / **g1-read-006** / same stem / same `It has photos` dual-true.

**15 items.**

### Leftover writer notes as choices

**`a noun` on items that are not asking noun vs. other part of speech**

(Do **not** count pronoun / verb / adverb items where `a noun` is a real near-miss: **prek-eng-059**, **g1-eng-042**, **g1-eng-048**, **g1-eng-065**.)

- `data/prek/english.json` / **prek-eng-025** / “Which mark shows strong feeling?” / `a noun`
- `data/prek/english.json` / **prek-eng-031** / “What do quotation marks often show?” / leftover `a` **and** `a noun`
- `data/prek/english.json` / **prek-eng-041** / “What do we put at the end of a question?” / `a noun`
- `data/prek/english.json` / **prek-eng-045** / “Choose the correct article: ___ apple” / `a noun`
- `data/prek/english.json` / **prek-eng-061** / “Which is an uppercase letter?” / `a noun`
- `data/grade1/english.json` / **g1-eng-049** / “What is a compound word?” / `a noun`
- `data/grade1/english.json` / **g1-eng-070** / “What do we put at the end of a question?” / `a noun`
- `data/grade1/english.json` / **g1-eng-072** / “What do quotation marks often show?” / `a noun` and leftover `Z`

**Other leftover fragments (single letter / recycled sentence / part-of-speech label)**

- `data/prek/english.json` / **prek-eng-010** / “Pick the correct spelling for the number 2.” / leftover `t`
- `data/prek/english.json` / **prek-eng-018** / “What is the last letter of the alphabet?” / leftover `An`
- `data/prek/english.json` / **prek-eng-028** / “What do we put at the end of a telling sentence?” / recycled sentence `the dog ran home.`
- `data/grade1/english.json` / **g1-eng-020** / “Which is a lowercase letter?” / recycled `the dog ran home.`
- `data/grade1/english.json` / **g1-eng-026** / “Which should be capitalized?” / leftover `a period`
- `data/grade1/english.json` / **g1-eng-033** / telling-sentence end mark / recycled `the dog ran home.`
- `data/grade1/english.json` / **g1-eng-039** / spelling of 2 / leftover `t`
- `data/grade1/english.json` / **g1-eng-051** / “___ apple” / leftover `t`
- `data/grade1/english.json` / **g1-eng-071** / last letter of the alphabet / leftover `An`
- `data/grade1/english.json` / **g1-eng-080** / capital letters correctly / leftover `a period`

**Lone digits on non-count history / math items**

- `data/prek/history.json` / **prek-hist-008** / “Stars on the flag stand for…” / leftover `1` and `5`
- `data/grade1/history.json` / **g1-hist-018** / same stem / leftover `2` and `3`
- `data/prek/math.json` / **prek-math-056** / “Which is true about 5 and 5?” / leftover `5` sitting next to “5 is bigger / Cannot tell / They are equal”
- `data/prek/math.json` / **prek-math-065** / “Which is true about 7 and 7?” / leftover `5`

**`the page number` leftover**

- `data/prek/reading.json` / **prek-read-019** / “What does an index help you find?” / `the page number` (index *does* use page numbers — also muddy)
- `data/prek/reading.json` / **prek-read-026** / “What is a table of contents for?” / `the page number`
- `data/grade1/reading.json` / **g1-read-010** / index / `the page number`
- `data/grade1/reading.json` / **g1-read-023** / table of contents / `the page number`

**Recycled reading-label pool on unrelated stems** (`the cover color`, `the book's weight`, `the printer's name` / `the printer`, `the barcode`, `the title`, `the font`)

**Pre-K reading — 29 items:** prek-read-004, 011, 015, 019, 024, 026, 029, 030, 031, 033, 036, 037, 039, 040, 042, 043, 044, 046, 055, 056, 058, 059, 064, 065, 069, 070, 071, 072, 073.

Examples:

- **prek-read-004** / letters vs words / `the cover color`, `the book's weight`
- **prek-read-015** / happy ending / `the cover color`, `the book's weight`
- **prek-read-033** / mood / `the book's weight`, `the printer's name`
- **prek-read-036** / main character / `the barcode`, `the page corner`
- **prek-read-069** / “Which book is make-believe?” / leftover `the title`

**Grade 1 reading — 30 items:** g1-read-001, 003, 009, 010, 013, 018, 023, 024, 030, 032, 033, 036, 037, 039, 040, 041, 042, 046, 048, 052, 057, 061, 063, 064, 070, 071, 074, 075, 078, 079.

Examples:

- **g1-read-001** / letters vs words / `the cover color`, `the book's weight`
- **g1-read-009** / main character / `the barcode`
- **g1-read-032** / illustrator / `the book's weight`
- **g1-read-033** / make-believe book / leftover `the title`
- **g1-read-048** / mood / `the book's weight`, `the printer's name`

**Recycled science-label pool (`a magnet`, `dry sand`) on unrelated stems**

- `data/prek/science.json` / **prek-sci-006** / inner-ear balance / `a magnet`, `dry sand`
- `data/prek/science.json` / **prek-sci-043** / scientist’s job / `a magnet`
- `data/prek/science.json` / **prek-sci-044** / “Is ice hot or cold?” / `a magnet`, `dry sand`
- `data/prek/science.json` / **prek-sci-049** / nocturnal animals / `a magnet`, `dry sand`, `water`
- `data/prek/science.json` / **prek-sci-054** / “Is a rock a living thing?” / `a magnet`, `dry sand`
- `data/prek/science.json` / **prek-sci-072** / plants need / `a magnet`
- `data/grade1/science.json` / **g1-sci-012** / rock living? / `a magnet`, `dry sand`
- `data/grade1/science.json` / **g1-sci-023** / scientist’s job / `a magnet`
- `data/grade1/science.json` / **g1-sci-024** / nocturnal / `a magnet`, `dry sand`, `water`
- `data/grade1/science.json` / **g1-sci-029** / ice hot or cold / `a magnet`, `dry sand`
- `data/grade1/science.json` / **g1-sci-044** / plants need / `a magnet`
- `data/grade1/science.json` / **g1-sci-048** / inner-ear balance / `a magnet`, `dry sand`

(`a magnet` vs gravity on **prek-sci-048** / **g1-sci-005** is the same leftover string dumped next to `Colors` / `Music` — not a real Pre-K/G1 near-miss.)

**Other leftover science fragments**

- `data/prek/science.json` / **prek-sci-012** / why coats help / leftover `for swimming races`
- `data/grade1/science.json` / **g1-sci-001** / same / `for swimming races`
- `data/prek/science.json` / **prek-sci-023** / what falls when it rains / leftover `a lightning bolt`
- `data/grade1/science.json` / **g1-sci-070** / same / `a lightning bolt`
- `data/prek/science.json` / **prek-sci-053** / frog life cycle / leftover `gravity`
- `data/grade1/science.json` / **g1-sci-079** / same / `gravity`
- `data/grade1/science.json` / **g1-sci-076** / “Do living things need food?” / leftover `Toys do not eat food` (plus equivalent pair `No` / `Not at all`)
- `data/prek/science.json` / **prek-sci-032** / same stem / equivalent pair `No` / `Not at all` plus joke `Video games`

(Do **not** count **prek-sci-071** / **g1-sci-069** `carbon dioxide gas` — that is a real oxygen-vs-CO2 near-miss.)

### Fun fact teaches the wrong topic (or false science)

- `data/prek/science.json` / **prek-sci-059** / “What do we call frozen rain that is white and soft?” / Keyed `Snow`. Snow is **not** frozen rain (that’s sleet). False science in the stem. The fact itself (“ice crystals that grew in clouds”) is actually the right science — it contradicts the stem.
- `data/grade1/science.json` / **g1-sci-075** / same stem / same false “snow = frozen rain.”
- `data/prek/english.json` / **prek-eng-009** / plural of “box” / fact teaches *cats → cat*, not *boxes*.
- `data/prek/english.json` / **prek-eng-049** / “Which word is a color word?” / fact: “The predicate tells what the subject does or is.” Wrong topic.
- `data/grade1/english.json` / **g1-eng-059** / same stem / same predicate fact.
- `data/prek/english.json` / **prek-eng-061** / uppercase letter / fact teaches common nouns (`city`, `teacher`).
- `data/grade1/english.json` / **g1-eng-074** / same / same common-noun fact.
- `data/prek/english.json` / **prek-eng-063** / plural of baby / fact again teaches *cats*.
- `data/prek/english.json` / **prek-eng-050** and `data/grade1/english.json` / **g1-eng-043** / homophones *two/too* / fact teaches *their/there/they're*.
- `data/prek/english.json` / **prek-eng-056** and `data/grade1/english.json` / **g1-eng-012** / “Pick the past-tense verb.” / fact only defines a verb (`run`, `is`, `think`) — never past tense.
- `data/grade1/english.json` / **g1-eng-053** / proper-noun item (`Florida`) / fact only says “Florida is a noun.”
- `data/prek/reading.json` / **prek-read-009**, **prek-read-033**, **prek-read-050**, **prek-read-055**, **prek-read-061** / infer / mood / character change / problem / conflict / fact is the generic “Characters are the people or animals who act in a story.”
- `data/grade1/reading.json` / **g1-read-021**, **g1-read-068**, **g1-read-073** / same recycled character-definition fact on infer / conflict / character-change.
- `data/prek/reading.json` / **prek-read-045** and `data/grade1/reading.json` / **g1-read-011** / asking questions while reading / fact teaches supporting details.
- `data/prek/reading.json` / **prek-read-064** and `data/grade1/reading.json` / **g1-read-040** / text features / fact is the generic nonfiction definition.
- `data/prek/reading.json` / **prek-read-031** and `data/grade1/reading.json` / **g1-read-075** / summary item / fact defines *retell*.
- `data/grade1/reading.json` / **g1-read-035** / sequence words / fact: “Letters build words; words build sentences — First, next, then, last.”
- `data/grade1/history.json` / **g1-hist-018** / stars on the flag / fact defines a *state*, never says stars stand for states.
- `data/grade1/history.json` / **g1-hist-057** / who makes classroom rules / fact is a pasted laws/safety sentence ending in “Teachers and students together often.”
- `data/grade1/science.json` / **g1-sci-004** / “What do you wear to stay dry in the rain?” / fact: “Rain is water falling from clouds — Raincoat or umbrella.”
- `data/grade1/science.json` / **g1-sci-046** / “Clouds are mostly made of…” / fact starts “Rain is water falling from clouds.”

### Correct answer not in options / wrong key

- `data/prek/science.json` / **prek-sci-074** / “What do seeds need to start growing?” / Keyed `Water and soil (and warmth)`. The item’s own fact contradicts the key: “Most seeds need water, warmth, and air to sprout. Soil holds them and later feeds the seedling.” Germination does not require soil (paper-towel sprout).
- `data/grade1/science.json` / **g1-sci-063** / same stem / same soil-in-the-key vs air-in-the-fact contradiction.

No missing keys. Arithmetic keys in both math banks match the stem (spot-checked every Pre-K item; Grade 1 additions including 7+8=15, 6+9=15, 5+9=14, 7+9=16, 6+8=14, 6+7=13, 5+10=15, 4+10=14). Shape / before-after / equal items check out.

---

## Near-miss / think-quality

Joke / too-dumb distractors a kid would never take seriously. History is the worst; reading and science share the same gag pool.

### History — class-pets / wizard / juice-rivers class

- `data/prek/history.json` / **prek-hist-003** / Veterans Day / `class pets` (and leftover `presidents` as a third option)
- `data/grade1/history.json` / **g1-hist-030** / same / `class pets`
- `data/prek/history.json` / **prek-hist-002** / who is on the quarter / `A wizard`, `A dinosaur`
- `data/grade1/history.json` / **g1-hist-050** / same
- `data/prek/history.json` / **prek-hist-025** / who is on the penny / `A pirate`, `A robot`, `A dragon`
- `data/grade1/history.json` / **g1-hist-044** / same
- `data/prek/history.json` / **prek-hist-023** / July 4 / `Tooth fairy day`
- `data/grade1/history.json` / **g1-hist-054** / same
- `data/prek/history.json` / **prek-hist-027** / oceans / `Juice rivers`
- `data/grade1/history.json` / **g1-hist-052** / same
- `data/prek/history.json` / **prek-hist-022** / why study maps / `To replace books with socks`
- `data/grade1/history.json` / **g1-hist-027** / same
- `data/prek/history.json` / **prek-hist-018** / Congress / `bake pies`, `fly kites`
- `data/grade1/history.json` / **g1-hist-053** / same
- `data/prek/history.json` / **prek-hist-050** / a map helps you / `Cook food`, `Sleep better`, `Brush teeth`
- `data/grade1/history.json` / **g1-hist-042** / same
- `data/prek/history.json` / **prek-hist-054** / mayor / `Whole galaxy alone`, `one kite`
- `data/grade1/history.json` / **g1-hist-020** / same
- `data/prek/history.json` / **prek-hist-039** / freedom of speech / `animals may vote`, `robots may talk`
- `data/grade1/history.json` / **g1-hist-043** / same (+ **g1-hist-040** `robots voting`)
- `data/prek/history.json` / **prek-hist-026** / Indigenous peoples / `Live on Mars`
- `data/grade1/history.json` / **g1-hist-051** / same
- `data/prek/history.json` / **prek-hist-030** / recycling / `Toys disappear into space`, `Recycling erases maps`
- `data/grade1/history.json` / **g1-hist-058** / same
- `data/prek/history.json` / **prek-hist-048** / who wears a badge / `A mountain`
- `data/prek/history.json` / **prek-hist-042** / who helps kids learn / `bus seats`
- `data/grade1/history.json` / **g1-hist-061** / same / `bus seats`
- `data/prek/history.json` / **prek-hist-001** / a holiday is / `A raindrop`, `A shoe type`, `A worksheet`
- `data/grade1/history.json` / **g1-hist-048** / same

**~40 more like this** in the two history files (lighthouse for White House, candy for Liberty Bell, fruit types for N/S/E/W, musical instrument for globe, colorful stickers for timeline, dessert for citizen, watch TV for the Pledge, one bakery for the President, scissors/trash for flag respect, sandwich/toy car for capital city, cook dinner for a map key). Want near-misses: other holidays, other monuments, other helpers, other cities.

### Reading — books-get-angry / tax-forms / magic-socks class

- `data/prek/reading.json` / **prek-read-003** / why people read / `To make books angry`, `To hide from letters`
- `data/grade1/reading.json` / **g1-read-027** / same
- `data/prek/reading.json` / **prek-read-005** / real information / `A tale of magic socks ruling Earth`, `A dragon dentist comedy`
- `data/grade1/reading.json` / **g1-read-002** / same
- `data/prek/reading.json` / **prek-read-009** / infer from crossed arms / `Definitely invisible`, `Definitely a tree`, `Definitely swimming`
- `data/grade1/reading.json` / **g1-read-021** / same
- `data/prek/reading.json` / **prek-read-030** / fairy tale / `tax forms`, `weather charts`
- `data/grade1/reading.json` / **g1-read-064** / same
- `data/prek/reading.json` / **prek-read-023** / glossary / `A type of dragon`, `A lunch menu`, `A bus route`
- `data/grade1/reading.json` / **g1-read-045** / same
- `data/prek/reading.json` / **prek-read-007** / heading / `A type of fiction dragon`, `A library late fee`, `A character’s shoe`
- `data/grade1/reading.json` / **g1-read-065** / same
- `data/prek/reading.json` / **prek-read-067** / caption / `The author’s phone number`, `A type of shoe`
- `data/grade1/reading.json` / **g1-read-017** / same
- `data/prek/reading.json` / **prek-read-060** / library / `buying candy`, `flying kites`
- `data/grade1/reading.json` / **g1-read-062** / same
- `data/prek/reading.json` / **prek-read-006** / don’t know a word / `Rip the page`, `Skip the whole library`
- `data/grade1/reading.json` / **g1-read-007** / same
- `data/prek/reading.json` / **prek-read-050** / character change / `Because books melt`, `Because covers get dusty`, `Because page numbers change`
- `data/grade1/reading.json` / **g1-read-073** / same

**~25 more like this** in the two reading files (hide the title, erase the ending, author’s birthday as setting, throw the book, rip pages).

### Science — cotton-candy / bake-cookies / candy-and-toys class

- `data/prek/science.json` / **prek-sci-002** / spring trees / `They become rocks`, `They turn into fish`
- `data/prek/science.json` / **prek-sci-005** / sun gives us / `Ice cubes for lunch`
- `data/prek/science.json` / **prek-sci-021** / hibernate / `To bake cookies`, `To do homework`, `To practice soccer`
- `data/prek/science.json` / **prek-sci-024** / clouds / `Cotton candy`, `Plastic bags`
- `data/prek/science.json` / **prek-sci-027** / recycling / `Eating rocks`, `Burning books`
- `data/prek/science.json` / **prek-sci-072** + **prek-sci-074** / plants / seeds / `Candy and toys`
- `data/prek/science.json` / **prek-sci-041** / camouflage / `To do homework`, `To make music`, `To build roads`
- `data/prek/science.json` / **prek-sci-025** / push or pull / `A silent color`, `A still number`, `A sleeping rock moved`
- `data/prek/science.json` / **prek-sci-008** / night sky / `Lunch boxes`
- `data/prek/science.json` / **prek-sci-073** / bees / `Umbrellas`, `Homework help`, `Shoes`
- `data/prek/science.json` / **prek-sci-068** / wash hands / `To remove gravity`
- `data/grade1/science.json` clones of the above: **g1-sci-011**, **041**, **055**, **046**, **074**, **044**, **063**, **022**, **059**, **065**, **039**, **060**

**~20 more like this** (video games for needing food, homework/backpack for weather, fly to space for desert color).

### Choices too easy or off (not leftover, just no think)

- `data/prek/reading.json` / **prek-read-010** and `data/grade1/reading.json` / **g1-read-051** / fluency / `reading aloud` is a sloppy near-cousin of the keyed “Reading smoothly with expression” — keep it only if you make it clearly *not* fluent (e.g. “reading aloud one word at a time”).
- `data/prek/reading.json` / **prek-read-002** and `data/grade1/reading.json` / **g1-read-025** / fiction vs realistic fiction / `Realistic fiction is a story` is also true; replace with a real contrast (e.g. “realistic fiction must be a true biography”).
- `data/prek/english.json` / **prek-eng-013** and `data/grade1/english.json` / **g1-eng-018** / “What is a story’s beginning often called?” / keyed `The beginning / start` — tautology, no think.
- `data/prek/science.json` / **prek-sci-006** and `data/grade1/science.json` / **g1-sci-048** / inner-ear balance / correct option restates the stem (`Inner ears help balance`) while distractors are leftover labels.
- `data/prek/history.json` / **prek-hist-007**, **011**, **033**, **038**, **051** (and g1 clones **g1-hist-010**, **033**, **034**, **014**, **064**) / laws / rules / monuments / voting / every wrong choice is cartoon evil (`Make chaos`, `Stop learning`, `Erase history`, `Build rain`). Swap for other real civic jobs (courts vs Congress vs mayor).
- `data/prek/reading.json` / **prek-read-036**, **prek-read-042** and `data/grade1/reading.json` / **g1-read-020** / wrapper fact “is who the question describes in this reading skill.” Same topic, no teaching.
- `data/prek/history.json` / **prek-hist-039** and `data/grade1/history.json` / **g1-hist-043** / keyed `Share ideas respectfully`. Classroom-safe, but not the First Amendment (speech need not be “respectful”).

Math think-quality is fine for the grade (near-miss numbers: off-by-one, add-instead-of-identity). No joke math distractors.

---

## Counts

| Bank | Items |
|---|---|
| `data/prek/math.json` | 75 |
| `data/prek/reading.json` | 75 |
| `data/prek/english.json` | 75 |
| `data/prek/science.json` | 75 |
| `data/prek/history.json` | 55 |
| `data/grade1/math.json` | 90 |
| `data/grade1/reading.json` | 80 |
| `data/grade1/english.json` | 80 |
| `data/grade1/science.json` | 80 |
| `data/grade1/history.json` | 65 |
| **Items reviewed** | **750** |

### Repeat patterns (examples + count)

| Pattern | Count | Examples |
|---|---:|---|
| Two-true / equivalent options | 15 | prek-eng-039 (all 4 true); prek-hist-041 (all 4 helpers); prek-sci-011 ice + magnet |
| Writer-note `a noun` / lone letter / recycled sentence | 18 | prek-eng-025 `a noun`; prek-eng-010 `t`; g1-eng-072 `Z`/`a noun`; g1-eng-020 `the dog ran home.` |
| Lone digit leftover | 4 | prek-hist-008 `1`/`5`; g1-hist-018 `2`/`3`; prek-math-056/`065` `5` |
| Reading leftover pool (title/weight/cover/printer/barcode/font/page number) | 59 | prek-read-004, 033, 069; g1-read-001, 048, 033 |
| Science leftover pool (magnet/sand/swimming races/lightning/gravity/toys) | 22 | prek-sci-044, 049; g1-sci-024, 076 |
| Wrong-topic or false fact | 34 | prek-sci-059 snow≠frozen rain; prek-eng-049 predicate-on-color; g1-hist-018 state-def on stars |
| Wrong key (fact contradicts) | 2 | prek-sci-074 / g1-sci-063 seed/soil |
| Joke / cartoon distractors | ~125 | prek-hist-027 juice rivers; prek-read-050 books melt; prek-sci-024 cotton candy |

- **Blockers:** 15 dual-true + 18 English leftover-label + 4 lone-digit + 59 reading leftover-pool + 22 science leftover-pool + 34 wrong-topic/false facts + 2 wrong keys. Many items carry more than one defect. Unique item IDs to touch: **~140**.
- **Think-quality:** ~40 listed + ~85 more of the same joke-pool pattern in history/reading/science. Unique item IDs: **~125**.
- **Cleanest bank:** both math files (2 leftover-digit blockers in Pre-K only; Grade 1 math has **0** leftovers and **0** wrong keys).
- **No missing keys / no wrong arithmetic.**

Highest-leverage fix: replace the shared leftover pools (`a noun`, `the page number`, `the title`, `the cover color`, `the book's weight`, `the printer's name`, `the barcode`, `a magnet`, `dry sand`) and the shared joke pool (`class pets`, wizard/dragon/robot, juice rivers, cotton candy, bake cookies) with subject-near misses. Same 15 strings account for most of the mess. Grade 1 clones Pre-K, so one rewrite often fixes two IDs.
