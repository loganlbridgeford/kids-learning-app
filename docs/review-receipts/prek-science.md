# Kindergarten science review

Reviewed all 75 questions in `data/prek/science.json` on 23 October 2026.

The app button is Kindergarten. The bank file is still `data/prek/science.json`. This pass checks Abeka Kindergarten 5-year-olds (K5), not K4. The science text on that page is God's World K5. An earlier pass had aligned this bank to the K4 language list. Question count stays 75. No duplicate was dropped.

## Counts

These counts overlap. One question can be a curriculum change and a fun-fact rewrite.

- Questions reviewed: 75
- Accuracy fixes: 0
- Fun facts rewritten: 43
- wrongFact added: 0
- Reading-level rewrites: 0
- Curriculum-fit changes: 43

No keyed answer was factually wrong. The 43 curriculum changes replace a topic the K5 science page does not list, or they use the page's own line where the K4 wording was narrower.

`prek-sci-001` already had a `wrongFact`. The sentence was rewritten for the thunder item. The fun fact says a storm can have thunder. It does not say why the answer is to stay inside, so the Why line does. No question gained a new `wrongFact` key. 28 old Why lines were removed because the new fun fact already says why. 14 questions still have `wrongFact`. On the other 61, the fun fact already says why.

The flag script lists 43 questions whose fact does not quote the option text. Those facts still say why. `wrongFact` was left off.

## Before and after

| Id | Before | After |
| --- | --- | --- |
| prek-sci-001 | What is the sky like at night? Correct: Dark | What should you do when you hear thunder? Correct: Stay inside |
| prek-sci-002 | What happens in spring to many trees? Correct: New leaves and flowers grow | What is spring a good time for? Correct: Planting |
| prek-sci-003 | Which animal barks? Correct: Dog | Which one needs proper care? Correct: A pet |
| prek-sci-004 | What is a habitat? Correct: A place where an animal lives | Where can some animals make a home? Correct: In a hole |
| prek-sci-008 | What comes out at night and looks bright? Correct: The moon and stars | Which kind of weather is cloudy? Correct: Cloudy |
| prek-sci-010 | Where can flowers grow? Correct: In a garden | What does a seed grow into? Correct: The plant it came from |
| prek-sci-011 | Which one is water? Correct: Water | Which one can move a seed to plant it? Correct: The wind |
| prek-sci-013 | Which bird can hover by a flower? Correct: Hummingbird | How many legs does a spider have? Correct: Eight |
| prek-sci-015 | Which food grows under the ground? Correct: Peanuts | Which seed can we eat? Correct: Corn |
| prek-sci-018 | What can you see in the sky after rain when the sun comes out? Correct: A rainbow | Which kind of weather is sunny? Correct: Sunny |
| prek-sci-026 | Which one is a vegetable? Correct: A carrot | Which of these can we eat? Correct: Strawberries |
| prek-sci-027 | Which place is warm and full of plants? Correct: A jungle | Which zoo animal is a monkey? Correct: Monkey |
| prek-sci-028 | What can you grow in a garden? Correct: Plants | What do plants do in summer? Correct: They grow |
| prek-sci-029 | Which one can stretch? Correct: A rubber band | Which person plants seeds? Correct: A farmer |
| prek-sci-031 | What happens to water when it freezes? Correct: It becomes ice | What is snow made of? Correct: Air, water, and dust |
| prek-sci-035 | Which animal lives in a tree and eats leaves? Correct: Koala | Which farm animal is a pig? Correct: Pig |
| prek-sci-036 | What do we breathe? Correct: Air | Which farm animal is a chicken? Correct: Chicken |
| prek-sci-037 | Which animal is a panda? Correct: Panda | How do some baby animals come? Correct: They are born alive |
| prek-sci-038 | Which animal swims and has fins? Correct: Fish | Which seashore animal is a crab? Correct: Crab |
| prek-sci-041 | Which animal is a mouse? Correct: Mouse | Which bird lives at the seashore? Correct: A sea gull |
| prek-sci-043 | Which bird pecks at trees? Correct: Woodpecker | Which one can be an animal home? Correct: A nest |
| prek-sci-044 | Is ice hot or cold? Correct: Cold | What do some animals do in winter? Correct: Sleep |
| prek-sci-046 | What is the sea made of? Correct: Water | Which one is a sandy seashore? Correct: A beach |
| prek-sci-047 | Which animal is an insect? Correct: Ant | Which insect is a cricket? Correct: Cricket |
| prek-sci-048 | Which bird is very big and runs? Correct: Ostrich | Which animal home is a tunnel? Correct: A tunnel |
| prek-sci-049 | Where can a rabbit dig a home? Correct: Under the ground | What comes in spring? Correct: Baby animals |
| prek-sci-050 | What do bees make? Correct: Honey | Which insect is a bumblebee? Correct: Bumblebee |
| prek-sci-052 | Which animal has a hump on its back? Correct: Camel | Who cares for the animals? Correct: God |
| prek-sci-053 | What is a pond? Correct: A small body of water | Which seashore is rocky? Correct: A rocky shore |
| prek-sci-054 | Which one is a zinnia? Correct: A flower | What is inside a seed? Correct: A tiny plant |
| prek-sci-056 | What do caterpillars turn into? Correct: Butterflies (or moths) | What is fall a time for? Correct: Harvest |
| prek-sci-057 | What do we turn on to see in a dark room? Correct: A light bulb | What do children do as they get bigger? Correct: They grow |
| prek-sci-059 | What do we call soft white ice crystals that fall in winter? Correct: Snow | How many points does snow have? Correct: Six |
| prek-sci-061 | Where do many tall trees and vines grow together? Correct: A rain forest | Which kind of weather is windy? Correct: Windy |
| prek-sci-062 | What grows on trees and can be red or green to eat? Correct: Apples | Which food seed can we eat? Correct: Beans |
| prek-sci-065 | Which animal hops and has long ears? Correct: Rabbit | What is a breeze? Correct: A kind of wind |
| prek-sci-066 | Which animal has a bill and can swim? Correct: Duck | Which kind of weather is cold? Correct: Cold |
| prek-sci-069 | Which animal says meow? Correct: Cat | Who designed your body? Correct: God |
| prek-sci-071 | Where is it very cold for arctic animals? Correct: The arctic | What do some animals grow for winter? Correct: A warm coat |
| prek-sci-072 | What do plants need to grow? Correct: Water and sunlight | What do seeds need to grow? Correct: Sunshine, water, and soil |
| prek-sci-073 | Which animal lives in the sea and has tentacles? Correct: Jellyfish | Which seashore animal is a starfish? Correct: Starfish |
| prek-sci-074 | Which one can you eat from a garden? Correct: A vegetable | Which one can help plant a seed? Correct: An animal |
| prek-sci-075 | Which animal is a butterfly? Correct: Butterfly | Which kind of weather is hot? Correct: Hot |

## Abeka scope

Checked lines from the K5 Science section in the homeschool file below. The science text is God's World K5. The units named in the introduction are the five senses, the weather, seasons, seeds, animals, and the seashore.

- Page that links to the single-grade files: https://www.abeka.com/homeschool/scopeandsequence.aspx
- Homeschool K5 scope and sequence (2025): https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/Detailed_IndividualPDFs/2025/k5-ScopeandSequence2025.pdf

Health and human body on that science page: designed by God, parts of the body (eyes, nose, tongue, ears, skin), safety guidelines, growth, hygiene.

Weather: sunny, cloudy, windy, hot, cold, rainy. Storms: thunder, stay inside for safety. Snow: made of air, water, and dust; six points. Wind: air that moves, breeze. Dressing appropriately.

Seasons: spring is planting time and baby animals. Summer is hot weather and plants grow. Fall is harvest time, leaves change colors, and animal preparation. Winter is cold, a resting time, and snow. Animals grow warm coats or sleep.

Seeds and plants: a seed grows into the plant it came from, and a tiny plant is inside the seed. Steps of plant growth and parts of a plant are named, but the parts and the steps are not listed. Seeds need sunshine, water, and soil. Planting: farmers, animals, wind. Seeds to eat such as corn, strawberries, and beans.

Animals: God's care, baby animal names, born alive or hatch from eggs, animal instincts, homes such as holes, nests, and tunnels. Insects such as bumblebees, ladybugs, and crickets. Spiders: eight legs, spider homes. Zoo animals such as monkeys, bears, and snakes. Bird, reptiles, amphibians. Farm animals such as cows, pigs, and chickens. Pets: proper care.

Seashore: rocky or sandy (beach). Animals such as fish, crabs, starfish, and sea gulls.

The same K5 file, outside the Science heading, lists simple science tools such as magnets, and health and safety lines for rest, exercise, hygiene, and nutrition. Those lines are cited only for questions that were already in the bank.

The Christian school scope file was not opened for this grade. The K4 language list was not used.

Put back from the K4 pass only where this page lists the topic:

- Winter sleep. The K4 pass removed hibernate. This page says some animals sleep in winter. It does not say hibernate or "save energy." `prek-sci-044` uses sleep.
- Seeds need sunshine, water, and soil. The kept item said water and sunlight. `prek-sci-072` uses the three things this page names.
- A tiny plant inside a seed, and a seed grows into the plant it came from. The page says both. The old root question was not restored, because this page does not say what roots do.

Spider eight legs is on this page. The K4 pass removed "insects have six legs." This page does not list six insect legs, so that item stays out. `prek-sci-013` is the spider line, not the insect-leg line.

Left out because this page does not list them: Earth's spin, the moon, climate, states of matter, food chains, photosynthesis, carnivore and herbivore, lungs and gills, buoyancy, gravity, the word habitat, rainforest, jungle, rubber, a light bulb, and a butterfly life cycle.

Unverified:

- The page lists baby animal names. It does not name a puppy or a lamb. `prek-sci-014` and `prek-sci-051` stay.
- The page lists birds. It does not name wings. `prek-sci-016` stays.
- The page lists sunny weather and sunshine for seeds. It does not say the sun lights the daytime sky. `prek-sci-019` stays.
- Magnets are a science tool on the developmental-skills list, not in the Science column. The page does not say they stick to iron. `prek-sci-022` stays.
- Rainy weather is listed. The page does not say rain falls from clouds. `prek-sci-023` stays.
- Wind is listed. The page does not say wind blows a hat away. `prek-sci-024` stays.
- Chickens and eggs are listed. The page does not say hen. `prek-sci-025` stays.
- Fish are seashore animals. The page does not say they live in water. `prek-sci-030` stays.
- The sleep option says brains. The page lists growth and, on the health-skills list, rest. It does not say brains. `prek-sci-020` stays.
- Coats and a raincoat match "dressing appropriately." The page does not say coats trap heat. `prek-sci-012` and `prek-sci-042` stay.
- Cows are farm animals. The page does not say milk or moo. `prek-sci-055` and `prek-sci-063` stay.
- Plants are a unit. The page does not name a tree. `prek-sci-060` stays.
- Hygiene is listed. The page does not say germs. `prek-sci-068` stays.
- Exercise is on the health-skills list, not in the Science column. `prek-sci-040` stays.
- The page says "seeds to eat such as corn, strawberries, and beans." The strawberry item uses that wording.

Listed, and not made into a question, because the page does not define them: animal instincts, the names of plant parts, the steps of plant growth, what a spider home is, an amphibian example, and safety rules other than staying inside for thunder.

## Readability

Command: `node .cursor/skills/question-bank-review/readability.mjs data/prek/science.json`

Printed digits count each numeral as one syllable. Spoken numerals use the spoken syllable count. This bank has no numerals, so the two scores match.

- Printed digits: mean 1.51, median 1.47, min -2.10, max 4.93
- Spoken numerals: mean 1.51, median 1.47, min -2.10, max 4.93
- Alphabetic tokens: 1564
- Dolch pre-primer and primer: 37.3%
- Dolch 220 service words: 52.1%
- Dolch 220 plus the noun list: 65.0%

The max of 4.93 is shared by `prek-sci-036` (chicken, starfish) and `prek-sci-073` (starfish). Those are the K5 animal names. They were not swapped out to raise the Dolch percentage. `prek-sci-050` stays high because bumblebee is the named insect.

The formula is the Flesch-Kincaid grade level from Kincaid and others, 1975. The word lists are the Dolch 220 and the Dolch nouns as printed at https://en.wikipedia.org/wiki/Dolch_word_list from Dolch 1936 and Dolch 1948.

`node .cursor/skills/question-bank-review/flags.mjs data/prek/science.json` reported 75 questions and 43 missing an explanation. Those 43 facts already say why. `wrongFact` was left off.

## Tests

`node scripts/test-question-schema.mjs` on 23 October 2026, after this edit:

```
question schema tests PASSED (35 banks, 5552 questions, 4 Bible files unchanged)
```

`node scripts/test-quiz-uniqueness.mjs`

```
quiz session uniqueness tests PASSED
```

`node scripts/test-access.mjs`

```
access rules ok
```

Both later commands also print an existing Node warning that `js/quiz-engine.js` and `js/access.js` have no `"type": "module"` in `package.json`. `package.json` was not changed. `FREE_QUESTIONS_PER_DAY` is still 20. Bible files were not edited.

## Live app

Served `index.html` on port 8765 and drove it in Chrome. Learner profile Ada, used only so Learn would open on the changed item. School, Kindergarten, Science, Learning Mode.

The other kindergarten science ids were marked recent on that profile so the first Learn question was `prek-sci-001`.

Learn, question 1, wrong, `prek-sci-001`. The screen said "Not quite. The correct answer is Stay inside." and "Why: Stay inside when you hear thunder." It did not show the fun fact "A storm can have thunder."

Learn, question 1, correct, `prek-sci-001`. This item has a `wrongFact`. The screen said "Fun Fact: A storm can have thunder." It did not say Why and it did not show the wrongFact.

Shots:

- `/opt/cursor/artifacts/kindergarten-science/learn-wrong-why.png`
- `/opt/cursor/artifacts/kindergarten-science/learn-correct-fun-fact.png`
- `/opt/cursor/artifacts/kindergarten-science/drive-log.txt`

## Second pass

23 October 2026. Rechecked the 75 questions that differ from `question-bank/wrong-fact-pilot`.

`prek-sci-051` lost its `wrongFact`. The fun fact already says a lamb is a baby sheep. The Why line said the same thing.

## For Logan

- Say if "Who cares for the animals?" and "Who designed your body?" should leave the science bank. Both sentences are on the K5 science page.
- Say if magnets, rest, exercise, and the germs line should leave. They sit on the same K5 file, outside the Science heading.
- The unverified rows above can be cut if you want the bank to use only words the K5 science page names.
- Earth's spin, climate, states of matter, food chains, photosynthesis, six insect legs, and the word habitat stay out. This page does not list them. Grade 2 is the page that names several of those.
