# Grade 5 + Grade 6 QA — all items in `data/grade5/` and `data/grade6/`

Scanned: G5 math 200, reading 160, english 160, science 160, history 165. G6 math 200, reading 160, english 160, science 160, history 165. **Total 1690.**

Flagged only real problems: two-true/equivalent, leftover labels, joke distractors, wrong-topic or false facts, wrong keys. G5 vs G6 distinctness is already done — clones are not re-litigated unless an item is factually wrong.

**G6 fraction-division check:** `g6-math-044`–`051` all teach the reciprocal correctly (`1/2 ÷ 1/4 = 2`, `3/4 ÷ 1/2 = 3/2`, …). None teach `1÷2=2`. G5 unit-fraction ÷ whole (`g5-math-108`–`115`) is also correct (`1/2 ÷ 2 = 1/4`, with `2` sitting as the trap).

---

## Blockers

### Two options both true / equivalent

- **g5-read-029**, **g5-read-083** — “Compare means find similarities,” with `differences` as a distractor. Bank contradicts itself: **g5-read-137** keys “How they are alike **and** different.” Under that definition, `differences` is also true.
- **g5-sci-055** — “What is the difference between weather and climate?” Keyed the full contrast, but distractor `Weather changes` is also true (just incomplete).
- **g6-math-143** — “Which makes n ≠ 3 true?” Options `4` (keyed) **and** `0` both satisfy ≠ 3. (`3` and `3.00` are the same wrong twice.)
- **g5-hist-093** — Freedom of speech: `animals vote` and `animals may vote` are the same leftover pair (both wrong, so scoring is OK, but two slots are identical jokes).

### Writer-note leftover choices

Single-letter / dumped-label / recycled-sentence options that are not real grade-level answers:

| id | leftover option(s) | stem |
|---|---|---|
| g5-eng-027 | `a noun` | Restrictive clause (no extra commas) |
| g5-eng-030 | `A` | Statement ends with… |
| g5-eng-049 | `a noun` | Their shows… |
| g5-eng-058 | `a noun` | Thesis statement is… |
| g5-eng-071 | `the dog ran home.` | Subjunctive *I wish I were* |
| g5-eng-078 | `the dog ran home.` | Complex sentence has… |
| g5-eng-087 | `C` | Subordinating conjunction example |
| g5-eng-126 | `A title` | Choose correct capitalization |
| g5-eng-159 | `A title`, `A noun` | A run-on is… |
| g5-eng-160 | `a noun` | Appositive example idea |
| g5-hist-011 | `1`, `2` | Stars on flag mean… |

**11 items.** Pattern: generator letter-labels (`A`, `C`) and dumped POS tags (`a noun`) left in after filler-pool cleanup. Do **not** count **g5-eng-085** (`a noun` vs verb) or **g5-eng-101** (`a` in *Jada wrote a poem*) — those are real parse choices. **g5-eng-059** `I` is a real pronoun-case distractor.

### Wrong keyed answer / unanswerable

- **g5-sci-075** — “What do seeds need to start growing?” Keyed `Water and soil (and warmth)`. Germination needs water, warmth, and air — not soil (paper-towel sprout). The item’s own fact contradicts the key: “Most seeds need water, warmth, and air to sprout. Soil holds them and later feeds the seedling.”
- **g5-read-067** — “What is an effect in a cause-and-effect sentence?” Options (`The game stopped` / `The sun` / `It rained` / `The bleachers`) only make sense for the missing sentence “Because it rained, the game stopped” (that sentence lives on **g5-read-034**). Orphan stem: unanswerable from the question as shown.

### Fun fact wrong topic (teaches the wrong idea)

Clear topic mismatch — fact is about a different skill than the stem:

- **g5-eng-025** — rhetorical question; fact defines **literal language**.
- **g5-eng-073** — idiom; fact is again **literal language**.
- **g5-eng-086** — tone; fact is the **subject of a sentence**.
- **g5-eng-087** — subordinating conjunction; fact defines **coordinating** *and, but, or*.
- **g5-eng-097** — participle phrase; fact is the generic **noun** definition.
- **g5-eng-105**, **g5-eng-154** — subject-verb agreement; fact is “the subject tells who or what.”
- **g5-eng-128** — independent clause; fact is the same generic **subject** sentence.
- **g5-eng-135** — subordinating conjunction; fact is again **coordinating** *and, but, or*.
- **g5-eng-160** — appositive; fact defines a **noun**.
- **g5-read-018** — motif; fact is **theme**.
- **g5-read-020** — theme vs main idea; fact only defines **main idea**.
- **g5-read-044** — mood; fact is characters.
- **g5-read-096** — dramatic irony; fact is characters.

**14 items.** Related recycle (same generic “Characters are the people…” sentence pasted onto character-adjacent stems — not a different unit): **g5-read-006, 025, 035, 065, 066, 071, 085, 111** (8 more). **g5-read-028** and **g5-read-114** are the ones of this sentence that actually match.

---

## Near-miss / think-quality

### Recycled leftover-pool distractors (joke / not grade-level near-misses)

Cleanup filler lists were left in as kid-facing choices. Not writer-notes, but they do not test the skill.

**G5 reading — book-meta pool** (`the title`, `the book's weight`, `the cover color`, `the printer's name`, `the printer`, `the font`, `the barcode`, `the page number`): **~50 items.**

Worst: **g5-read-028 / 044 / 137 / 138** — three of four choices are this pool.

A thinner leftover of the same pool survives in G6 reading: **g6-read-n064** (`See the cover color` / `Name the printer`); **g6-read-n088** (`The printer’s name`); **g6-read-n125** (`The printer forgot the last page`).

**G5 science — `a magnet` / `dry sand` / `Candy and toys` / homework:** **~14 items** where those strings are unrelated to the stem.

Examples: g5-sci-037, 062, 068, 075, 144, 158.  
Do **not** count **g5-sci-048** / **g5-sci-104** (`a magnet` / `Magnetism` vs gravity) — those are real G5 near-misses.

**G5 history — `a sports team` / `a weather report` / `a grocery list`:** **17 items.**

g5-hist-012, 023, 024, 038, 041, 053, 065, 070, 111, 126, 138, 141, 143, 144, 154, 158, 165.  
Worst: **g5-hist-023** cardinal directions = `a sports team` / `a weather report` / `Fruits`; **g5-hist-065** timeline = sports / weather / grocery; **g5-hist-111** Senate seats = `Mountains` / `a sports team` / `a weather report` (keyed `2` is actually right).

### Joke / too-dumb distractors (not near-misses)

These are punchlines, not grade-level errors:

- **g5-read-015** `A library late fee` / `A type of fiction dragon` / `A character’s shoe`; **g5-read-017** `A type of dragon` / `A lunch menu` / `A bus route`; **g5-read-065** `Because books melt` / `Because covers get dusty` / `Because page numbers change`.
- **g5-sci-002** `Cotton candy` as a cloud; **g5-sci-047** homework / soccer / cookies as hibernation reasons; **g5-sci-069** `Stops time` / `Creates planets instantly`; **g5-sci-070** `Eating rocks`; **g5-sci-154** `Fluffy pillows`.
- **g5-hist-015** `fly kites` / `bake pies`; **g5-hist-020, 030** `Tooth fairy day`; **g5-hist-093** animals vote; **g5-hist-118** `A spaceship` as a citizen.

**~16 items** in this joke bucket (plus the pool recycles above).

G6 non-math is mostly clean of punchlines. **g6-read-n005 / n099** `Must include dragons` is a real genre mix-up (theme vs fantasy furniture), not a leftover.

### Weak / wrapper facts (same topic, no teaching)

- Reading wrapper ×8: “Readers use that skill to understand a text — not just say the words…” on **g5-read-042, 074, 083, 097, 104, 112, 132, 159**.
- Reading tautology facts: **g5-read-049, 098** “is who the question describes in this reading skill.”
- English word-part wrapper ×3: **g5-eng-054, 096, 133** (“fits the word-part rule”).
- English tautology wrappers: **g5-eng-028, 029, 061, 094** (“That spelling, grammar, or word-meaning rule is what this sentence is testing”).
- Recycled generic pronoun fact on case/relative stems: **g5-eng-006, 041, 059, 079, 127**.
- Math pad line “Check the numbers in the question and work one step at a time” is appended to many otherwise-correct facts (not false; just thin). No arithmetic in a fact contradicted a keyed product/sum.

### Think-quality (not blockers)

- **g5-read-115** — `Narrators matter` is also a true reason POV changes a story. Soft two-true.
- **g5-hist-093** — keyed `Share ideas respectfully`. Classroom-safe, but not the First Amendment (speech need not be “respectful”). Fact is better than the key.
- **g5-math-195** — `27/3` and `9` are the same wrong (both 9). Scoring OK.
- **g6-math-001, 002** — leftover filler `0` on already-simplified ratios (`2:3`, `3:5`). Not a writer-note letter, but it is generator padding, not a ratio error.
- **g6-math-045** — distractor `4/2` is unsimplified 2, not equal to the key `3/2`. Fine.

### Math keys and facts

All 200 G5 + 200 G6 math keys checked against the stems.

G5: unlike-denominator +/−, fraction × whole, decimals +/×, volume, ×10/×100, place value, order of operations, mixed numbers, unit-fraction ÷ whole, whole ÷ unit fraction, conversions. Keys match. No `n/0` leftovers.

G6: ratios, percent, integers, fraction ÷ fraction (keep-change-flip facts are numerically correct), unit rate, equations, GCF/LCM, area/volume, stats, coordinates. Keys match except the **g6-math-143** dual-true above. No false `1÷2=2` fact.

---

## Counts

| Bank | Items | Blocker items | Notes |
|---|---:|---:|---|
| g5 math | 200 | 0 | **0 wrong keys**; fraction÷whole is correct |
| g5 reading | 160 | 7 | 2 two-true compare + 1 orphan + 4 wrong-topic facts |
| g5 english | 160 | 18 | 11 leftover labels + 9 hard wrong-topic (2 overlap) |
| g5 science | 160 | 2 | weather dual-true + seed/soil wrong key |
| g5 history | 165 | 2 | 1 leftover-digit pair + 1 duplicate joke pair |
| g6 math | 200 | 1 | **g6-math-143** two-true ≠; **0 wrong arith keys**; fraction÷fraction clean |
| g6 reading | 160 | 0 | thin leftover printer/cover on ~4 items (near-miss) |
| g6 english | 160 | 0 | `I`/`a`/`an` are real pronoun/article keys |
| g6 science | 160 | 0 | mitosis/meiosis/osmosis/photosynthesis facts check out |
| g6 history | 165 | 0 | First Amendment EXCEPT / Brown / VRA facts check out |
| **Total** | **1690** | **30 unique blocker items** | |

*(Some items appear in more than one blocker bullet; unique-id count is 30.)*

### Repeat patterns (examples + count)

| Pattern | Count | Examples |
|---|---:|---|
| Writer-note single letter / lone digit / dumped `a noun` | 11 | g5-eng-030 `A`; g5-eng-087 `C`; g5-hist-011 `1`/`2` |
| Two-true / equivalent options | 5 | g5-read-029/083; g6-math-143; g5-sci-055; g5-hist-093 |
| Wrong-topic fact (hard mismatch) | 14 | g5-eng-086 subject-on-tone; g5-read-018 theme-on-motif |
| Recycled “Characters are the people…” fact | 10 | matches on g5-read-028/114; pasted on 006, 044, 096, … |
| G5 reading leftover pool (title/weight/cover/printer/font) | ~50 | g5-read-028, 044, 138 |
| G5 science leftover pool (magnet/sand/candy/homework) | ~14 | g5-sci-068, 144, 158 |
| G5 history leftover pool (sports team / weather / grocery) | 17 | g5-hist-023, 065, 111 |
| Joke / cartoon distractors | ~16 | g5-read-065 books melt; g5-sci-069 stops time; g5-hist-020 tooth fairy |
| Reading wrapper fact (“Readers use that skill…”) | 8 | g5-read-083, 097, 112 |
| Wrong key | 1 | g5-sci-075 |
| Unanswerable orphan stem | 1 | g5-read-067 |
| False `1÷2=2` fraction-division fact | **0** | g6-math-044–051 and g5-math-108–115 are correct |

### Clean enough (no blocker of the five types)

G5/G6 math content keys are solid (one dual-true inequality item). G6 non-math banks (new `n*` items plus retained civics/science) are the cleanest of the two grades: no leftover letters, no writer-notes, no false fraction-division facts. Science/history civic facts that were checked (Brown 1954, 22nd Amendment two terms, First vs Sixth Amendment, mitosis ≠ meiosis, osmosis direction, photosynthesis word equation) are accurate. Fill banks (`g5-*-fill*`, `g6-eng-fill*`) are generally the cleanest items in each subject.
