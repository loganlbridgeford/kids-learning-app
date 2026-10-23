# Grade 2 science review

Reviewed all 100 questions in `data/grade2/science.json` on 23 October 2026.

App grade 2 is the 2nd Grade button. It maps to Abeka Grade 2. The science text on that page is Enjoying God's World. Question count stays 100. No duplicate was dropped.

## Counts

These counts overlap. One question can be a curriculum change and a fun-fact rewrite.

- Questions reviewed: 100
- Accuracy fixes: 0
- Fun facts rewritten: 53
- wrongFact added: 0
- Reading-level rewrites: 11
- Curriculum-fit changes: 42

No keyed answer was factually wrong. 40 questions were replaced because the topic is not on the Grade 2 science page (refraction, fossils, rock types, electric circuits, renewable and nonrenewable fuels, and the words omnivore, herbivore, carnivore, mammal, producer, consumer, and ecosystem). Two kept facts were trimmed for the same reason: the states-of-matter fact no longer teaches plasma, and the weather fact no longer defines climate.

11 reading rewrites shortened a fact or a stem that scored far above grade 2. The water-cycle words, evaporation, and thermometer stayed. Those are the lesson words.

Every new or kept fact already says why the keyed answer is right, so no `wrongFact` was added. The flag script still lists 61 questions, because those facts do not quote the option text. A fact can explain the answer without quoting it.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g2-sci-001 | Which animal hops and has long ears? Correct: Rabbit | Which animal lives in the ocean? Correct: A whale |
| g2-sci-002 | Producers are usually plants. | What do green leaves make? Correct: Sugar |
| g2-sci-003 | Refraction is light bending. | Which one is a part of the eye? Correct: The lens |
| g2-sci-005 | Which animal says moo? Correct: Cow | Which ocean animal is a shark? Correct: A shark |
| g2-sci-009 | What do birds use to fly? Correct: Wings | What grows in an ocean habitat? Correct: Kelp |
| g2-sci-012 | In a fair test, change one variable. | Which science word means a careful guess? Correct: A prediction |
| g2-sci-013 | Omnivores eat plants and meat. | What do we call an animal that hunts another animal? Correct: A predator |
| g2-sci-016 | Herbivores eat plants. | What do we call an animal that a predator hunts? Correct: Prey |
| g2-sci-020 | Fossils are remains of ancient life. | What is it called when animals move to another place? Correct: Migration |
| g2-sci-021 | An insulator example is rubber. | Which one do you wear for science safety? Correct: Goggles |
| g2-sci-024 | Where does milk come from? Correct: Cows | Which pond animal builds a dam? Correct: A beaver |
| g2-sci-027 | Carnivores mainly eat meat. | Which savanna animal is a giraffe? Correct: A giraffe |
| g2-sci-028 | What do we call a baby dog? Correct: Puppy | Which savanna animal is a lion? Correct: A lion |
| g2-sci-031 | Seeds need water, warmth, and air. | Which one can carry a seed to a new place? Correct: The wind |
| g2-sci-033 | Decomposers break down dead material. | What do some forest animals do in winter? Correct: Hibernate |
| g2-sci-035 | Boiling water can produce steam. | What is it called when a solid turns into a liquid? Correct: Melting |
| g2-sci-036 | A habitat is where an organism lives. | A habitat is where a living thing does what? Correct: Lives and gets what it needs |
| g2-sci-037 | A conductor example is copper. | Which one is a science tool? Correct: A microscope |
| g2-sci-039 | Caterpillars turn into butterflies or moths. | What is the resting stage of a butterfly called? Correct: A chrysalis |
| g2-sci-040 | An ecosystem includes living and nonliving things. | Which set does every habitat need? Correct: Water, space, food, and shelter |
| g2-sci-042 | Apples grow on trees. | What do flowers have? Correct: Pollen |
| g2-sci-043 | Is a rock a living thing? Correct: No | What do living things make? Correct: More of their own kind |
| g2-sci-045 | Which is renewable? Correct: Sunlight | What do we call taking care of what God has given us? Correct: Stewardship |
| g2-sci-047 | Do living things need food? The fact did not say yes. | Which tiny animal lives in the ocean? Correct: Krill |
| g2-sci-050 | What do bees make? Correct: Honey | What do honeybees get from flowers? Correct: Nectar |
| g2-sci-057 | Carnivores eat meat. | Which savanna animal is a zebra? Correct: A zebra |
| g2-sci-060 | Which animal swims and has fins? Correct: Fish | Which habitat has salt water? Correct: The ocean |
| g2-sci-065 | Herbivores mainly eat plants. | What do grazers eat? Correct: Plants |
| g2-sci-067 | A shadow forms when light is blocked. | Which one is a constellation? Correct: The Big Dipper |
| g2-sci-069 | Igneous rocks form from cooled magma. | What is a shooting star called? Correct: A meteor |
| g2-sci-071 | What do fish live in? Correct: Water | Which forest animal is a chipmunk? Correct: A chipmunk |
| g2-sci-074 | Reflection is light bouncing off a surface. | Why does the moon look bright? Correct: It reflects the sun's light |
| g2-sci-078 | A hypothesis is a testable idea. | What do scientists study after an experiment? Correct: Data |
| g2-sci-081 | Moon phases, in one long clause. | Why does the moon seem to change shape? Correct: We see different parts of its lit side |
| g2-sci-086 | Which animal is a mammal? Correct: Dog | Which forest animal is an owl? Correct: An owl |
| g2-sci-087 | Which is nonrenewable? Correct: Coal | What do we do when we use something again? Correct: Reuse it |
| g2-sci-089 | Consumers get energy by eating. | Which rainforest layer is the canopy? Correct: The canopy |
| g2-sci-090 | Adaptation helps organisms survive in their environment. | An adaptation helps a living thing do what? Correct: Survive where it lives |
| g2-sci-094 | Why do we see a shadow? | Which constellation is Orion? Correct: Orion |
| g2-sci-096 | Light in empty space travels in straight lines. | What does the moon help cause in the ocean? Correct: High and low tides |
| g2-sci-097 | Plants need water and sunlight. | What helps a green leaf make food? Correct: Chlorophyll |
| g2-sci-098 | Electric current needs a closed circuit. | Which one is a machine? Correct: A lever |
| g2-sci-100 | Sedimentary rocks form from layers of sediment. | Which one is also a machine? Correct: A pulley |

Fact-only trims: `g2-sci-017` dropped plasma. `g2-sci-019`, `g2-sci-030`, `g2-sci-032`, `g2-sci-049`, `g2-sci-054`, `g2-sci-055`, `g2-sci-066`, and `g2-sci-088` were shortened. `g2-sci-063` no longer defines climate.

## Abeka scope

Checked lines from the Grade 2 Science section in the homeschool file below. The science text is Enjoying God's World.

- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Homeschool Grade 2 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g2-ScopeandSequence2025.pdf

Checked groups: human body (senses, bones, heart, lungs, muscles), plants (leaves make sugar with chlorophyll, sunlight, water, and carbon dioxide; flowers and pollen; seeds travel), animals and habitats (ocean, pond, forest, savanna, rainforest), insects and the butterfly life cycle, science tools and safety, forces and machines, states of matter, the water cycle and storms, sun, moon, stars, the eight planets, and stewardship (reuse, recycling).

The Christian school scope file was not opened for this grade. The Health, Safety, and Manners reader was not used. Waterproof clothing on the science weather list is why the raincoat question stays.

Unverified:

- The page lists elephants. It does not describe a trunk. `g2-sci-026` stays.
- The page lists Mars. It does not say Mars is red. `g2-sci-091` stays.
- The page lists eight planets by name. It does not mention Pluto. The fact on `g2-sci-082` still says Pluto is a dwarf planet.
- The page says magnets attract or repel. It does not name iron. `g2-sci-023` and `g2-sci-068` stay.
- The page says leaves make food. It does not use the word photosynthesis. `g2-sci-030` keeps that word.
- The page lists the butterfly stages and a chrysalis. It does not use the word metamorphosis. `g2-sci-055` keeps that word.
- The page lists animal protection. It does not use the word adaptation. `g2-sci-090` keeps that word.
- The page lists the sun and the planets. It does not say "center of the solar system." `g2-sci-010` stays.
- `g2-sci-048` still says water freezes at 0°C. The page says freezing. It does not give the degree.

Listed, and not a separate question here: named bones, the grasshopper life cycle, skunks and porcupines, hurricane and tornado names, and most eye and ear parts. The lens question is the eye sample.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade2/science.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count. This bank has no numerals left in the scored text, so the two scores nearly match.

- Printed digits: mean 4.81, median 4.45, min -0.67, max 16.13
- Spoken numerals: mean 4.82, median 4.49, min -0.67, max 16.13
- Alphabetic tokens: 2655
- Dolch pre-primer and primer: 32.0%
- Dolch 220 service words: 44.0%
- Dolch 220 plus the noun list: 48.7%

The max of 16.13 is `g2-sci-049` (evaporation, condensation, precipitation). Those are the water-cycle words. They were not swapped out to raise the Dolch percentage. `g2-sci-054` stays high because evaporation is the lesson word.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade2/science.json` reported 100 questions and 61 missing an explanation. Those 61 facts already say why.

## Second pass

23 October 2026. Rechecked the 53 questions that differ from `question-bank/wrong-fact-pilot`.

`g2-sci-066` called recycling "Reusing materials." The Grade 2 page lists repurposing, reusing, and recycling as separate words. The answer is now "Turning used materials into new things," which matches the fun fact.

## For Logan

- Say if photosynthesis, metamorphosis, and adaptation should leave. The page teaches those ideas with other words.
- Say if the Mars color, Pluto, elephant trunks, and magnet iron should leave. They are true, and this page does not print them.
- Rock types, electric circuits, and refraction wait. This page does not name them.
