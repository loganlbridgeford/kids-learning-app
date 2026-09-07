# Grade 2 + Grade 3 quiz QA

Reviewed every item in `data/grade2/` and `data/grade3/` (math, reading, english, science, history, plus G3 `*-fill*` banks). Flagged only real kid-facing problems: two-true/equivalent keys, leftover writer labels, joke/too-dumb distractors, wrong-topic or false facts, wrong keys.

Math banks are clean (keys check out). English / reading / history / science recycle the same leftover-label pool and joke pool seen in prek–G1 and G4.

---

## Blockers (must fix)

### Two options that are both true

- `data/grade2/english.json` / **g2-eng-012** / “Which sentence needs a capital letter at the start?” / All four (`we play outside.`, `the dog ran home.`, `my friend likes pizza.`, `we went to school yesterday.`) need a starting capital. Keying only the first is arbitrary.
- `data/grade3/english.json` / **g3-eng-064** / same stem / same four uncapitalized sentences.
- `data/grade2/english.json` / **g2-eng-067** / “Which needs a capital?” / Keyed `October` is a proper noun, but leftover `the dog ran home.` also needs a starting capital.
- `data/grade3/english.json` / **g3-eng-096** / “Which needs a capital?” / Options include both `october` and `October`. Under “which word needs a capital,” both are the same proper noun; under “which is missing a capital,” `october` is the only defensible pick — keyed `October` is already capitalized. **Also a wrong key.**
- `data/grade2/english.json` / **g2-eng-094** / “A complete sentence needs…” / Keyed `A subject, a verb, and a complete thought` **and** `A capital letter` are both true.
- `data/grade2/history.json` / **g2-hist-038** / “Who helps students at school besides teachers?” / `Principals and helpers`, `nurses`, `librarians`, `custodians` are **all** true. The fact even names librarians.
- `data/grade2/reading.json` / **g2-read-008**, **g2-read-048** / “Compare means find… Similarities” with `differences` as a distractor. Bank contradicts itself: **g2-read-075** keys “How things are alike and how they are different.”
- `data/grade3/reading.json` / **g3-read-032**, **g3-read-118** / same compare = similarities / `differences` leftover. Bank contradicts itself: **g3-read-081** keys “How things are alike and different.”
- `data/grade2/reading.json` / **g2-read-043** / “How can you tell a book is nonfiction?” / Keyed `It teaches true facts about real things`, but distractor `It has photos` is a taught classroom heuristic and is often true.
- `data/grade2/science.json` / **g2-sci-047** / “Do living things need food?” / `No` and `Not at all` are the same leftover pair (both wrong, so scoring is OK, but two slots are identical).

### Leftover writer notes as choices

Single-letter / dumped-label options that are not real G2/G3 answers.

**`a noun` / `an adjective` / `a noun type` on items that are not asking noun vs. other POS**

- **g2-eng-011** / spelling of 2 / `a noun`
- **g2-eng-049** / “A verb is…” / `a noun`
- **g2-eng-068** / quotation marks / `a noun` **and** `an adjective`
- **g2-eng-070** / uppercase letter / `a noun` (plus leftover `t` / `s`)
- **g2-eng-095** / idiom / `a noun type`
- **g3-eng-028** / idiom / `a noun type`
- **g3-eng-074** / “Their shows…” / `a noun`
- **g3-eng-090** / “A verb is…” / `a noun`

**Lone letters on non-letter stems**

- **g2-eng-009** / statement ends with… / leftover `A`
- **g2-eng-045** / last letter of the alphabet / leftover `An` (Z is the key)
- **g2-eng-059** / complete sentence / leftover `I` (plus joke `pizza` / `like pizza`)
- **g2-eng-060** / “Their shows…” / leftover `I`
- **g2-eng-075** / run-on / leftover `I`
- **g3-eng-020** / run-on / leftover `I`
- **g3-eng-042** / complete sentence / leftover `I`
- **g3-eng-054** / uppercase letter / leftover `t` / `s`
- **g3-eng-069** / last letter of the alphabet / leftover `An`
- **g3-eng-077** / spelling of 2 / leftover `t`
- **g3-eng-081** / statement ends with… / leftover `A`

**Recycled sentence `the dog ran home.` as a dumped option (not a real near-miss)**

- **g2-eng-004** / statement ends with… / `the dog ran home.`
- **g2-eng-080** / complex sentence / `the dog ran home.`
- **g3-eng-108** / complex sentence / `the dog ran home.`
- **g2-eng-067** already listed under two-true (same leftover string).

**23 leftover-label items** (g2-eng-067 already in two-true). Pattern: generator letter-labels (`t`, `s`, `A`, `An`, `I`) and POS tags (`a noun`) left in after filler-pool cleanup. Do **not** count **g3-eng-063** (`Give it to I` vs `me`) — that `I` is a real object-pronoun near-miss.

### Wrong keyed answer / false stem

- **g2-sci-031**, **g3-sci-025** — “What do seeds need to start growing?” Keyed `Water and soil (and warmth)`. Germination needs water, warmth, and air — not soil (paper-towel sprout). Each item’s own fact contradicts the key: “Most seeds need water, warmth, and air to sprout. Soil holds them and later feeds the seedling.”
- **g2-sci-064** — “What do we call frozen rain that is white and soft?” Keyed `Snow`. Snow is **not** frozen rain (that’s sleet). False science in the stem.
- **g3-eng-096** — see two-true above. If the stem means “which is missing a capital,” the key is wrong.

### Fun fact teaches the wrong topic (or false science)

Clear topic mismatch — fact is about a different skill than the stem:

- **g2-eng-031** / **g3-eng-062** — “A sentence needs…”; fact is the **predicate** definition.
- **g2-eng-046** — “Which word is a color word?”; fact is the **predicate**.
- **g2-eng-070** / **g3-eng-054** — uppercase letter; fact is **common nouns**.
- **g2-eng-075** / **g3-eng-020** — run-on; fact is a **complete sentence**.
- **g3-eng-028** — idiom; fact defines **literal language**.
- **g3-eng-063** — object pronoun; fact defines a **fragment**.
- **g2-hist-019** — Pilgrims; fact is a generic “Freedom means having rights…” sentence.
- **g2-hist-031** — amendment; fact is the generic **Constitution** definition (never says what an amendment is).
- **g2-hist-072** / **g3-hist-097** — “What is patriotism?”; fact is Revolutionary-War **Patriots**, not the civic definition keyed.
- **g3-hist-119** — 19th Amendment / women’s vote; fact is the generic “an amendment is a change… 27 amendments” (never mentions suffrage).
- **g3-read-030** — scanning; fact is **fact vs opinion**.
- **g2-read-009** / **g2-read-019** / **g2-read-040** / **g2-read-058** — conflict / problem / mood / fable; fact is the generic character definition.
- **g3-read-058** / **g3-read-070** / **g3-read-074** / **g3-read-096** / **g3-read-102** — same recycled “Characters are the people…” sentence on mood / conflict / dramatic irony / fable / problem.

**~22 items.** Related recycle (same generic character sentence on a character-adjacent stem — not a different unit): **g2-read-039, 046** actually match. **g3-read-003** matches.

---

## Near-miss / think-quality

Joke / too-dumb distractors a kid would never take seriously, plus leftover-pool strings that are not writer-notes but do not test the skill.

### Reading — leftover book-meta pool (`the title`, `the cover color`, `the book's weight`, `the printer's name` / `the printer`, `the barcode`)

**G2: 37 items.** Examples: **g2-read-003** (third-person = cover/weight/printer), **026** / **066** (first-person same pool), **018** barcode on main character, **031** author = book’s weight / printer’s name, **037** happy ending = cover color, **092** fairy tale = `tax forms` + leftover `the title`.

**G3: 35 items.** Examples: **g3-read-023** / **051** (three of four choices are the pool), **025** play/drama = cover/weight, **038** first-person = cover/weight/title, **058** mood = book’s weight / printer, **105** happy ending = cover/weight.

Worst: any POV / theme / fact item whose three wrong answers are only this pool.

### Reading — joke / punchline distractors

- **g2-read-002**, **036** — predict / `Erase the ending`, `Stop reading`
- **g2-read-005** — unknown word / `Rip the page`, `Skip the whole library`
- **g2-read-055** — real information / `A tale of magic socks ruling Earth`, `A dragon dentist comedy`
- **g2-read-063** — why people read / `To make books angry`, `To hide from letters`
- **g2-read-074** — retell / `Throw the book`
- **g2-read-082** — caption / `A type of shoe`, `The author’s phone number`, `A library fine`
- **g2-read-092** — fairy tale / `tax forms`, `weather charts`

G3 reading dropped most of the punchline pool (no tax-forms / books-melt / magic-socks hits). Think-quality issue there is the leftover pool, not new gags.

### Science — leftover `a magnet` / `dry sand` / `Candy and toys` / homework

**G2: 17 items** where those strings (or the same cartoon class) are unrelated to the stem.

- Leftover labels: **g2-sci-043**, **049**, **052**, **071**, **080**, **095**, **097** (`a magnet` / `dry sand` on rock-living / water cycle / moon / fish / sound / ice / plants).
- Joke: **g2-sci-006** `Ice cubes for lunch`; **013** `Rocks` / `Nothing` as omnivore diets; **031** / **097** `Candy and toys`; **040** / **047** `Video games`; **061** `Fluffy pillows`; **063** `Homework`; **081** moon “turns off like a lamp”; **090** homework / cakes / roads; **093** `Lunch boxes`; **014** leftover `a lightning bolt`.

**G3: 11 items.** **g3-sci-005**, **007**, **014**, **019**, **025**, **041**, **047**, **084**, **094**, **101**, **108**. Same magnet / candy / homework / fluffy-pillows / lightning-bolt strings.

Do **not** count **g2-sci-018** / **g3-sci-*** magnet-vs-gravity items where `Magnetism` is a real force near-miss.

### History — leftover civic pool (`a sports team` / `a weather report` / `a grocery list`) + joke class

**G2: ~21 items.** Examples: **g2-hist-006** map = cook / sleep / brush teeth; **008** First Amendment = lunch menu / weather app / sports rulebook; **018** / **079** / **089** Statue / White House / eagle = sports team / weather / grocery; **035** Veterans Day = `class pets`; **086** July 4 = `Tooth fairy day`; **087** holiday = raindrop / shoe / worksheet; **025** Pledge = watch TV / cook dinner.

**G3: ~22 items.** Same pool: **g3-hist-016** Electoral College = `Choosing class pets`; **042** / **066** tooth-fairy / class-pets; **065** First Amendment = lunch menu; **081** senators = sports team / weather report / `2` (the `2` is the key — the other two are leftover); **041** WWI year = `A mountain` / `A factory machine` / `Cartoon characters`; **094** voting age = `a sports team`.

Want near-misses: other holidays, other monuments, other branches, other years.

### Weak / wrapper facts (same topic, no teaching)

- Reading wrapper “Readers use that skill to understand a text — not just say the words…” on **g2-read-008, 042, 056, 077, 097** and **g3-read-025, 042, 045, 047, 052, 055, 059, 065, 067, 071, 116, 118**.
- Tautology: **g2-read-037** / **g3-read-105** — “If a story ends happily, the ending is… Happy.”
- English word-part wrapper (“fits the word-part rule — prefixes, suffixes, and roots change word meanings”) on several suffix/prefix items (not false; just thin).
- Math facts that restate `A + B = C` plus a one-line definition are accurate. No arithmetic in a fact contradicted a keyed product/sum.

### Think-quality (not blockers)

- **g2-read-038**, **069** / **g3-read-013**, **014** — “Opinion is…” with `allowed in writing` as a distractor. Opinions *are* allowed in writing. Soft two-true.
- **g3-read-021** — “Realistic fiction is a story” is also true; keep only if you make it clearly wrong (e.g. “realistic fiction must be a true biography”).
- **g2-sci-049** / **g3-sci-108** — `melting and freezing` is also part of the water cycle; keyed list is the usual trio.
- **g2-sci-069** — `wind dust` and `wind-blown dust` are the same wrong option twice.
- **g2-hist-008** / **g3-hist-065** — fact says speech must be “respectful.” Classroom-safe, but not the First Amendment (speech need not be respectful).
- **g2-read-004** — leftover `the page number` on a TOC item; a table of contents *does* use page numbers (muddy).

Math think-quality is fine for the grade (near-miss numbers: off-by-one, add-instead-of-identity). No joke math distractors. No `n/0` leftovers.

### Math keys and facts

All 120 G2 math keys and all 165 G3 math keys checked. Whole-number +/−/×/÷, rounding, area/perimeter, time, money, place value, and fraction-of-a-set items match. Fill bank (**g3-math-fill001–022**) matches too. **0 wrong arithmetic.**

Civic/science facts that were checked (8 planets, tilt → seasons, 1787 Constitution, 13th/19th Amendments, 1861–1865 Civil War, 1914 WWI start, Pearl Harbor → WWII, 22nd Amendment two terms, voting age 18) are accurate. The misses are the swapped/generic facts listed under blockers, not these dates.

---

## Counts

| Bank | Items | Blocker items | Notes |
|---|---:|---:|---|
| `data/grade2/math.json` | 120 | 0 | **0 wrong keys** |
| `data/grade2/reading.json` | 100 | 8 | 3 two-true compare/photos + 5 wrong-topic character facts |
| `data/grade2/english.json` | 100 | 18 | 3 two-true caps + 13 leftover-label + wrong-topic facts |
| `data/grade2/science.json` | 100 | 3 | seed/soil key + snow=frozen rain + No/Not-at-all pair |
| `data/grade2/history.json` | 90 | 4 | 1 all-true helpers + 3 wrong-topic facts |
| `data/grade3/math.json` | 165 | 0 | includes 22 fill items; **0 wrong keys** |
| `data/grade3/reading.json` | 120 | 8 | 2 two-true compare + 1 scanning fact + 5 character-fact paste |
| `data/grade3/english.json` | 120 | 14 | 2 two-true caps (incl. wrong-key october) + leftover letters |
| `data/grade3/science.json` | 120 | 1 | seed/soil wrong key (fact contradicts) |
| `data/grade3/history.json` | 135 | 2 | patriotism + 19th-Amendment facts |
| **Total** | **1170** | **~51 unique blocker items** | |

*(Some items appear in more than one blocker bullet; unique-id count is ~51.)*

### Repeat patterns (examples + count)

| Pattern | Count | Examples |
|---|---:|---|
| Writer-note single letter / POS label | 23 | g2-eng-011 `a noun`; g2-eng-009 `A`; g3-eng-077 `t`; g3-eng-069 `An` |
| Two-true / equivalent options | 12 | g2-eng-012 (all 4 true); g2-hist-038; g2-read-008/048; g3-eng-096 |
| Wrong-topic fact (hard mismatch) | ~22 | g2-eng-046 predicate-on-color; g3-read-030 opinion-on-scanning; g3-hist-119 amendment-on-19th |
| Recycled “Characters are the people…” fact | 9 | matches on character stems; pasted on g2-read-009, 040; g3-read-058, 074, 102 |
| Reading leftover pool (title/weight/cover/printer/barcode) | 72 | g2-read-003, 026, 031; g3-read-023, 051, 105 |
| Science leftover pool (magnet/sand/candy/homework) | 28 | g2-sci-043, 095, 097; g3-sci-007, 025, 108 |
| History leftover pool (sports team / weather / grocery / class pets) | ~43 | g2-hist-008, 035, 086; g3-hist-016, 065, 081 |
| Joke / cartoon distractors | ~25 | g2-read-063 books angry; g2-sci-061 fluffy pillows; g3-hist-042 tooth fairy |
| Reading wrapper fact (“Readers use that skill…”) | ~17 | g2-read-008, 077; g3-read-047, 118 |
| Wrong key | 3 | g2-sci-031; g3-sci-025; g3-eng-096 |
| False-science stem | 1 | g2-sci-064 snow = frozen rain |

### Clean enough (no blocker of the five types)

Both math files. G3 fill banks (`g3-*-fill*`) are the cleanest non-math items — real near-misses, matching facts. G3 reading dropped the magic-socks / tax-forms punchline class (still has the leftover book-meta pool). Civic dates and science core facts that were checked are accurate.

Highest-leverage fix: replace the shared leftover pools (`a noun`, `the title`, `the cover color`, `the book's weight`, `the printer's name`, `a magnet`, `dry sand`, `a sports team`, `a weather report`) and the shared joke pool (`class pets`, tooth fairy, candy and toys, fluffy pillows) with subject-near misses. Same ~15 strings account for most of the mess.
