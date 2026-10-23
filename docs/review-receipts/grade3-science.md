# Grade 3 science review

Reviewed all 150 questions in `data/grade3/science.json` on 23 October 2026.

App grade 3 is the 3rd Grade button. It maps to Abeka Grade 3. The science text on that page is Exploring God's World. Question count stays 150. No duplicate was dropped.

## Counts

These counts overlap. One question can be a curriculum change and a fun-fact rewrite.

- Questions reviewed: 150
- Accuracy fixes: 2
- Fun facts rewritten: 58
- wrongFact added: 0
- Reading-level rewrites: 4
- Curriculum-fit changes: 52

No keyed answer was factually false. Two items failed the single-answer or the wording test. On `g3-sci-008`, "Weight changes on any planet" was also defensible, so the mass-versus-weight item was replaced. On `g3-sci-096`, the old answer called recycling "reusing." The page lists recycle and reuse as separate words.

52 curriculum-fit changes replace a topic the Grade 3 science page does not list, or trim a fact that taught an extra claim. Replaced topics include refraction, fossils, chemical change, niche, inherited traits, learned behavior, extinction, a barometer, ozone, a graduated cylinder, the word biodiversity, ecosystem, adaptation, shadow, mirror reflection, chlorophyll, plasma, and the renewable-versus-coal frame. Insect legs and spider legs were replaced with the page's lines: three body parts, and spiders are not insects.

4 reading rewrites shortened a stem or a fact that was long for a reason other than the lesson word: `g3-sci-021`, `g3-sci-056`, `g3-sci-096`, and `g3-sci-106`. Water-cycle words, condensation, evaporation, sedimentary, metamorphosis, conductor, and thermometer stayed.

Every new or kept fact already says why the keyed answer is right, so no `wrongFact` was added. The flag script still lists 98 questions, because those facts do not quote the option text. A fact can explain the answer without quoting it.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| g3-sci-001 | Refraction is light bending. | What is matter made of? Correct: Molecules |
| g3-sci-002 | Refraction is when light bends. | What is the hot center of Earth called? Correct: The core |
| g3-sci-004 | A hypothesis is a testable idea. | A prediction is… Correct: A testable guess |
| g3-sci-008 | Mass versus weight. Two options could be right. | What is Earth's outer layer called? Correct: The crust |
| g3-sci-012 | Nonrenewable resource? Correct: Coal | Which one is solar energy? Correct: Sunlight |
| g3-sci-013 | Chemical change: baking soda and vinegar. | What can heat do to liquid water? Correct: Make it boil into a gas |
| g3-sci-018 | Physical change example? Correct: Ice melting | Which one is a simple machine? Correct: A lever |
| g3-sci-019 | Mass is the amount of matter. | Which Earth layer is rock and magma? Correct: The mantle |
| g3-sci-020 | A niche is a role in an ecosystem. | What do we call it when pollen moves to a flower? Correct: Pollination |
| g3-sci-021 | Winter, in one long clause about angle and day length. | Winter is colder because that part of Earth leans… Correct: Away from the sun |
| g3-sci-025 | Seeds need water, warmth, and air. | What do seeds need to sprout? Correct: Water, the right temperature, air, and light |
| g3-sci-027 | Spring leaves because days get longer. | Why do some tree leaves change color in autumn? Correct: Decay, and the tree is dormant |
| g3-sci-032 | Which is renewable? Correct: Sunlight | Which one is an energy source from the sun? Correct: Sunlight |
| g3-sci-035 | Renewable resource? Correct: Sunlight | Which one do houses use for energy? Correct: Electricity |
| g3-sci-038 | Best example of a physical change? | Which one is also a simple machine? Correct: A pulley |
| g3-sci-040 | A shadow forms when light is blocked. | What causes weathering? Correct: Water or wind |
| g3-sci-041 | An ecosystem includes living and nonliving things. | What shape is Earth? Correct: A sphere |
| g3-sci-042 | Volume of sound. The old fact pasted the answer onto an unrelated sentence. | What carries sound to your ear? Correct: Sound waves |
| g3-sci-045 | An adaptation is a trait that helps survival. | Which animal has a backbone? Correct: A vertebrate |
| g3-sci-051 | Which is nonrenewable? Correct: Coal | Which one is an energy source from moving air? Correct: Wind |
| g3-sci-052 | About energy, which is best? Correct: Energy can change forms | What is energy? Correct: The ability to do work |
| g3-sci-056 | Digestion breaks down food for energy and nutrients. | Digestion mainly… Correct: Breaks food down |
| g3-sci-057 | Inherited trait example? Correct: Eye color | Which animal group is known for instincts? Correct: Amphibians |
| g3-sci-059 | A barometer measures air pressure. | What helps make the wind? Correct: Air pressure |
| g3-sci-061 | Reflection is light bouncing off a mirror. | Which one is an inclined plane? Correct: A ramp |
| g3-sci-062 | An inherited trait is passed from parents. | What hard covering protects a tooth? Correct: Enamel |
| g3-sci-063 | Pitch is how high or low a sound is. | Which part of the ear is the eardrum? Correct: The eardrum |
| g3-sci-069 | Best tool for liquid volume? Correct: Graduated cylinder | Which one is a science tool? Correct: A beaker |
| g3-sci-071 | Ozone blocks harmful UV rays. | Which gas is part of the air? Correct: Nitrogen |
| g3-sci-076 | Biodiversity means variety of living things. | What is a variety of species? Correct: Many kinds of living things |
| g3-sci-078 | Chemical change: vinegar and baking soda. | What do we call matter that is mixed together? Correct: A mixture |
| g3-sci-088 | A learned behavior is gained by experience. | Which one helps you breathe? Correct: The diaphragm |
| g3-sci-096 | Recycling helps by reusing materials. | Recycling helps by… Correct: Turning old things into new things |
| g3-sci-097 | Extinction means a species dies out. | Which animal lives on the prairie? Correct: A bison |
| g3-sci-100 | Fossils are remains of ancient life. | Earthquakes happen along a what? Correct: A fault |
| g3-sci-101 | Adaptation helps organisms survive. | Which animal has no backbone? Correct: An invertebrate |
| g3-sci-103 | Decomposers recycle nutrients into ecosystems. | Why are decomposers important? Correct: They break down dead material |
| g3-sci-106 | Classify living things to organize and understand relationships. | We classify living things to… Correct: Organize them |
| g3-sci-107 | Reflection is light bouncing off a surface. | Which one is a constellation? Correct: The Big Dipper |
| g3-sci-fill007 | Which is a renewable energy source? Correct: Wind | Which one is an energy source from moving water? Correct: Moving water |
| grade3-science-living-041 | How many legs does an insect have? Correct: 6 | Which three parts does an insect body have? Correct: Head, thorax, and abdomen |
| grade3-science-living-042 | How many legs does a spider have? Correct: 8 | Are spiders insects? Correct: No |
| grade3-science-living-046 | What green substance captures sunlight? Correct: Chlorophyll | Which ones are decomposers? Correct: Fungi and bacteria |
| grade3-science-earth-050 | A trace of an ancient living thing in rock. | What comes out when a volcano erupts? Correct: Lava |

Fact-only trims: `g3-sci-006` no longer says Earth gets closer or farther. `g3-sci-017` and `g3-sci-091` no longer paste the answer onto the fact. `g3-sci-029` drops the boiling degrees and the words "physical change." `g3-sci-047` no longer defines climate. `g3-sci-054` no longer says animals must adapt. `g3-sci-060` no longer says food web or ecosystem. `g3-sci-070` no longer says plasma, H2O, or physical change. `g3-sci-072` and `g3-sci-fill001` no longer say chlorophyll. `g3-sci-080` no longer says plasma. `g3-sci-082` no longer says extra gases overheat the climate. `g3-sci-094` no longer says rain comes from plants. `g3-sci-108` no longer adds "collection" to the water cycle.

## Abeka scope

Checked lines from the Grade 3 Science section in the homeschool file below. The science text is Exploring God's World.

- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Homeschool Grade 3 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/g3-ScopeandSequence2025.pdf

Checked groups: what science is (prediction, data, tools, fair tests), energy and forces, simple machines, matter (molecules, states, melting, freezing, boiling, mixtures), the atmosphere (oxygen, nitrogen, carbon dioxide, weather, greenhouse effect, water cycle, climates), Earth's sphere, crust, mantle, and core, soil, weathering, volcanoes, earthquakes, rocks made by heat, sediment, and pressure, plants and photosynthesis, seeds, pollination, decomposers, the sun, eight planets, moon, animals (vertebrates, five classes, insects, spiders), habitats, and the human body.

The Christian school scope file was not opened for this grade. Health, Safety, and Manners 3 was not used. The science page already includes the body systems used here.

Unverified:

- The page lists Mars. It does not say Mars is red. `g3-sci-074` stays.
- The page lists a year as the days it takes Earth to orbit the sun. It does not say 365. `grade3-science-earth-039` stays.
- The page lists day and night from Earth's spin. It does not say 24 hours. Those facts stay.
- The page lists eight planets. It does not mention Pluto. `g3-sci-098` and `grade3-science-earth-043` still say Pluto is a dwarf planet.
- The page says magnets attract or repel. It does not name iron. `g3-sci-046`, `g3-sci-068`, and `grade3-science-matter-050` stay.
- The page says conductors and insulators. It does not name copper or rubber. Those examples stay.
- The page says birds have characteristics. It does not say feathers. `grade3-science-living-039` stays.
- The page says mammals have characteristics. It does not list hair or milk. `g3-sci-fill008` stays.
- The page says amphibians and reptiles have characteristics. It does not describe a frog's life in water or a snake's dry scales. `grade3-science-living-043` and `grade3-science-living-044` stay.
- The page lists a thermometer. It does not name Fahrenheit or Celsius. `g3-sci-118` stays.
- The page says rocks are made by heat, sediment, and pressure, with lava and marble as examples. It does not use the words igneous, sedimentary, or metamorphic. Those three questions stay.

Listed, and not a separate question here: named bones, most eye and ear parts, hurricane and tornado names, soil types, and the named moon phases beyond the phase question already in the bank.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/grade3/science.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count.

- Printed digits: mean 5.83, median 5.68, min -1.58, max 15.93
- Spoken numerals: mean 5.87, median 5.68, min -1.58, max 15.93
- Alphabetic tokens: 4275
- Dolch pre-primer and primer: 29.5%
- Dolch 220 service words: 41.9%
- Dolch 220 plus the noun list: 46.8%

The max of 15.93 is `g3-sci-108` (evaporation, condensation, precipitation). Those are the water-cycle words. They were not swapped out to raise the Dolch percentage. `g3-sci-015`, `g3-sci-050`, `g3-sci-fill003`, and `grade3-science-earth-045` stay high for the same kind of lesson word.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/grade3/science.json` reported 150 questions and 98 missing an explanation. Those 98 facts already say why.

## For Logan

- The bank stays at 150 questions. The scope page calls the science text a 120-lesson course followed by health. No true duplicate was dropped, so the count was not cut to 120.
- Say if igneous, sedimentary, and metamorphic should leave. The page teaches heat, sediment, pressure, lava, and marble.
- Say if the unverified examples above should leave: Mars is red, 365 days, 24 hours, Pluto, iron, copper, rubber, feathers, mammal hair and milk, and the frog and snake details.
- `g3-sci-027` uses the page's own words, decay and dormant, for autumn leaves.
