#!/usr/bin/env python3
"""Append on-level items until Grade 3–6 banks hit planned sizes."""
from __future__ import annotations

import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
rng = random.Random(3456)

TARGETS = {
    "grade3": {"math": 165, "history": 135, "science": 120, "english": 120, "reading": 120},
    "grade4": {"math": 175, "history": 150, "science": 140, "english": 140, "reading": 140},
    "grade5": {"math": 200, "history": 165, "science": 160, "english": 160, "reading": 160},
    "grade6": {"math": 200, "history": 165, "science": 160, "english": 160, "reading": 160},
}

# (question, correct, wrongs, fact, difficulty)
FILLS: dict[tuple[str, str], list[tuple]] = {}


def stem(q: str) -> str:
    s = "".join(c.lower() for c in (q or "") if c.isalnum() or c.isspace())
    return " ".join(s.split())[:120]


def four(correct, wrongs):
    c = str(correct)
    seen = {c.lower()}
    out = []
    for w in wrongs:
        s = str(w)
        if s and s.lower() not in seen:
            seen.add(s.lower())
            out.append(s)
        if len(out) == 3:
            break
    n = 1
    while len(out) < 3:
        s = str(n)
        n += 1
        if s.lower() not in seen:
            seen.add(s.lower())
            out.append(s)
    choices = out + [c]
    rng.shuffle(choices)
    return choices


def add(grade, subject, rows):
    FILLS.setdefault((grade, subject), []).extend(rows)


# ---------------------------------------------------------------------------
# Grade 3
# ---------------------------------------------------------------------------
add("grade3", "math", [
    ("What is 7 × 8?", "56", ["54", "48", "63"],
     "7 × 8 = 56. Think 7 × 7 = 49, then add one more 7 to get 56.", 2),
    ("What is 9 × 6?", "54", ["56", "45", "63"],
     "9 × 6 = 54. 10 × 6 = 60, then subtract one group of 6: 60 − 6 = 54.", 2),
    ("What is 8 × 8?", "64", ["56", "72", "16"],
     "8 × 8 is a square number: 8 groups of 8 = 64.", 2),
    ("What is 48 ÷ 6?", "8", ["7", "6", "9"],
     "48 ÷ 6 = 8 because 6 × 8 = 48. Division undoes multiplication.", 2),
    ("What is 36 ÷ 4?", "9", ["8", "6", "12"],
     "36 ÷ 4 = 9 because 4 × 9 = 36.", 2),
    ("What is 72 ÷ 8?", "9", ["8", "7", "6"],
     "72 ÷ 8 = 9 because 8 × 9 = 72.", 2),
    ("Round 67 to the nearest ten.", "70", ["60", "67", "80"],
     "Look at the ones digit. 7 is 5 or more, so 67 rounds up to 70.", 2),
    ("Round 142 to the nearest ten.", "140", ["150", "100", "142"],
     "The ones digit is 2 (less than 5), so 142 rounds down to 140.", 2),
    ("Round 386 to the nearest hundred.", "400", ["300", "390", "380"],
     "The tens digit is 8 (5 or more), so 386 rounds up to 400.", 2),
    ("What is 345 + 128?", "473", ["463", "4730", "333"],
     "Add ones: 5+8=13 (write 3, carry 1). Tens: 4+2+1=7. Hundreds: 3+1=4. So 473.", 2),
    ("What is 500 − 276?", "224", ["276", "324", "234"],
     "500 − 276: you must regroup. 500 − 200 = 300, then 300 − 76 = 224.", 2),
    ("A rectangle is 6 cm by 4 cm. What is its perimeter?", "20 cm", ["24 cm", "10 cm", "12 cm"],
     "Perimeter is the distance around: 6+4+6+4 = 20 cm.", 2),
    ("A rectangle is 5 cm by 3 cm. What is its area?", "15 square cm", ["16 square cm", "8 square cm", "15 cm"],
     "Area of a rectangle = length × width = 5 × 3 = 15 square centimeters.", 2),
    ("Which fraction is equivalent to 1/2?", "2/4", ["1/3", "2/3", "3/4"],
     "2/4 is the same amount as 1/2 because both sides of the fraction were multiplied by 2.", 2),
    ("Which fraction is greater: 3/4 or 1/4?", "3/4", ["1/4"],
     "Same denominator: compare numerators. 3 pieces are more than 1 piece, so 3/4 > 1/4.", 2),
    ("How many minutes are in 2 hours?", "120", ["60", "24", "100"],
     "1 hour = 60 minutes, so 2 hours = 60 + 60 = 120 minutes.", 2),
    ("A clock shows 4:15. That is the same as…", "quarter past 4", ["quarter to 4", "half past 4", "4:45"],
     "15 minutes after the hour is a quarter of 60 minutes, so 4:15 is quarter past 4.", 2),
    ("What is 3 × 100?", "300", ["103", "30", "3100"],
     "3 × 100 = 300. Multiplying by 100 tacks on two zeros for a whole number.", 2),
    ("Which is an odd number?", "47", ["48", "60", "22"],
     "Odd numbers end in 1, 3, 5, 7, or 9. 47 ends in 7, so it is odd.", 1),
    ("Skip-count by 4s: 4, 8, 12, ___", "16", ["14", "18", "20"],
     "Skip-counting by 4s adds 4 each time: 12 + 4 = 16.", 1),
    ("A square has a side of 6 cm. What is its perimeter?", "24 cm", ["12 cm", "36 cm", "6 cm"],
     "A square has 4 equal sides: 6 + 6 + 6 + 6 = 24 cm, or 4 × 6.", 2),
    ("What is 1/4 of 12?", "3", ["4", "6", "8"],
     "One-fourth means divide into 4 equal groups: 12 ÷ 4 = 3.", 2),
    ("How many sides does a hexagon have?", "6", ["5", "8", "4"],
     "Hex- means six. A hexagon has 6 sides and 6 corners.", 2),
    ("What is 9 × 9?", "81", ["72", "18", "90"],
     "9 × 9 = 81. Think 10 × 9 = 90, then subtract one 9: 90 − 9 = 81.", 2),
])

add("grade3", "math", [
    ("What is 6 × 7?", "42", ["36", "48", "49"],
     "6 × 7 = 42. Think 6 × 6 = 36, then add one more 6 to get 42.", 2),
    ("What is 81 ÷ 9?", "9", ["8", "7", "18"],
     "81 ÷ 9 = 9 because 9 × 9 = 81. A number divided by itself-as-a-factor lands on that factor.", 2),
    ("A triangle has sides 5 cm, 5 cm, and 5 cm. What is its perimeter?", "15 cm",
     ["10 cm", "25 cm", "5 cm"],
     "Perimeter is the sum of the sides: 5 + 5 + 5 = 15 cm. All three sides are equal, so it is equilateral.", 2),
    ("Which unit would you use to measure a classroom’s length?", "meters",
     ["millimeters only", "kilometers", "liters"],
     "Meters fit rooms and hallways. Millimeters are tiny; kilometers are for cities; liters measure liquid.", 2),
    ("What is 4 × 12?", "48", ["36", "44", "52"],
     "4 × 12 = 48. Think 4 × 10 = 40, then add 4 × 2 = 8, for 48.", 2),
    ("What is the area of a square with side 7 cm?", "49 square cm",
     ["14 square cm", "28 square cm", "7 square cm"],
     "Area of a square is side × side: 7 × 7 = 49 square centimeters.", 2),
])

add("grade3", "history", [
    ("The three branches of the U.S. government are…",
     "Legislative, executive, and judicial",
     ["Army, navy, and air force", "States, cities, and towns", "Presidents, kings, and queens"],
     "Congress makes laws, the President carries them out, and the courts interpret them — three branches so power is shared.", 2),
    ("A citizen’s responsibility in a democracy is to…",
     "Vote and follow just laws",
     ["Ignore all rules", "Let one person decide everything", "Never speak in public"],
     "In a democracy, citizens help choose leaders and are expected to follow the same laws as everyone else.", 2),
    ("The Declaration of Independence was adopted in…", "1776", ["1492", "1787", "1861"],
     "Congress approved the Declaration on July 4, 1776. It announced that the colonies were free from Britain.", 2),
    ("Who is the commander in chief of the U.S. military?",
     "The President",
     ["The Chief Justice", "A state governor", "The Speaker of the House"],
     "The Constitution makes the President commander in chief so an elected civilian, not a general, leads the armed forces.", 2),
    ("A map scale helps you…",
     "Compare map distance to real distance",
     ["Name the capital of each state", "Tell the weather", "List the presidents"],
     "A scale might say 1 inch = 100 miles. You use it to estimate how far places are in real life.", 2),
    ("Memorial Day honors…",
     "Americans who died while serving in the military",
     ["Only living presidents", "The first day of summer", "A colonial tax"],
     "Memorial Day remembers the dead. Veterans Day honors all who served, living or dead.", 2),
    ("A mayor is usually the leader of a…",
     "City or town",
     ["Supreme Court", "foreign army", "school cafeteria only"],
     "Mayors lead local government. Governors lead states; the President leads the nation.", 2),
    ("The first ten amendments are called…", "The Bill of Rights",
     ["The Preamble", "The Declaration", "The Articles of Confederation"],
     "The Bill of Rights (1791) lists freedoms such as speech, religion, and a fair trial so government cannot take them away.", 2),
])

add("grade3", "science", [
    ("Photosynthesis happens mainly in a plant’s…", "Leaves", ["Roots", "Flowers", "Seeds"],
     "Leaves contain chlorophyll, which catches sunlight so the plant can make sugar from carbon dioxide and water.", 2),
    ("An animal that eats only plants is a…", "Herbivore", ["Carnivore", "Omnivore", "Decomposer"],
     "Herbivores such as deer and rabbits eat plants. Carnivores eat meat; omnivores eat both.", 2),
    ("Water turning into water vapor is called…", "Evaporation", ["Freezing", "Condensation", "Melting"],
     "Evaporation is liquid water becoming gas. Heat speeds it up — puddles disappear on a sunny day.", 2),
    ("The Earth spins on its axis once every…", "24 hours", ["365 days", "7 days", "60 minutes"],
     "One full spin is one day — about 24 hours — and that spin is why we have day and night.", 2),
    ("Which material is a good conductor of electricity?", "Copper wire", ["Rubber", "Wood", "Plastic"],
     "Metals like copper let electric current flow. Rubber, wood, and plastic are insulators that block current.", 2),
    ("A hypothesis is…", "A testable idea about what might happen",
     ["The last step of an experiment", "A random guess you never check", "A list of supplies"],
     "A hypothesis is an idea you can test: “If I add salt, the water will freeze at a lower temperature.”", 2),
    ("Soil is important to plants because it…", "Holds water and minerals for roots",
     ["Makes sunlight", "Turns into leaves", "Stops rain from falling"],
     "Roots take water and minerals from soil. Without soil (or another growing medium), most land plants cannot thrive.", 2),
    ("Which is a renewable energy source?", "Wind", ["Coal", "Oil", "Gasoline"],
     "Wind keeps blowing, so we can use it again and again. Coal and oil take millions of years to form.", 2),
    ("Mammals are animals that…", "Have hair or fur and feed milk to their young",
     ["Lay eggs with hard shells and have feathers", "Breathe only with gills", "Have scales and are always cold"],
     "Dogs, whales, and humans are mammals: hair or fur, and babies drink milk.", 2),
    ("Friction is a force that…", "Slows things down when surfaces rub",
     ["Pushes objects into space", "Creates gravity", "Turns night into day"],
     "When two surfaces rub, friction works against the motion — that is why a rolling ball eventually stops.", 2),
    ("The moon looks bright at night because it…", "Reflects sunlight",
     ["Makes its own fire", "Is covered in lightning", "Glows like a light bulb"],
     "The moon does not make light. We see the part that sunlight is hitting.", 2),
])

add("grade3", "english", [
    ("Choose the correct word: The kids ___ playing outside.", "are", ["is", "am", "be"],
     "Kids is plural, so the verb is are: the kids are playing. Use is with one person or thing.", 2),
    ("Which sentence uses a comma in a list correctly?",
     "We bought apples, pears, and grapes.",
     ["We bought apples pears and grapes.", "We bought, apples, pears and, grapes.", "We bought apples pears, and grapes"],
     "Separate items in a list with commas: apples, pears, and grapes.", 2),
    ("What is the past tense of go?", "went", ["goed", "goes", "going"],
     "Go is irregular: today I go, yesterday I went. Goed is not a word.", 2),
    ("Which word is a conjunction?", "because", ["quickly", "happy", "desk"],
     "Because joins ideas and shows a reason: we stayed inside because it rained.", 2),
    ("Choose the correct homophone: I can ___ the ocean from here.", "see", ["sea", "cee", "si"],
     "See is the verb for using your eyes. Sea is the ocean itself.", 2),
    ("Which sentence has a subject and a predicate?",
     "The puppy chased the ball.",
     ["Chased the ball.", "The puppy.", "Under the table."],
     "The puppy (subject) chased the ball (predicate). A complete sentence needs both.", 2),
    ("Add the suffix -ful to care. The new word is…", "careful", ["carefull", "carefuly", "care"],
     "Care + -ful = careful, meaning full of care. Most words drop nothing; just add -ful with one l.", 2),
    ("Which word is an adjective in: The loud drum startled us.", "loud", ["drum", "startled", "us"],
     "Loud describes the drum. Adjectives tell what kind, which one, or how many.", 2),
    ("They’re going home. They’re means…", "they are", ["they were", "their", "there"],
     "They’re is a contraction of they are. Their shows belonging; there names a place.", 2),
])

add("grade3", "reading", [
    ("The climax of a story is…", "The most intense turning point",
     ["The first sentence", "A list of characters", "The author’s birthday"],
     "The climax is the moment of highest tension — the big decision or showdown — before things start to settle.", 2),
    ("A biography is a book that…", "Tells a real person’s life, written by someone else",
     ["Is a made-up fairy tale", "Lists only jokes", "Has no facts"],
     "A biography is nonfiction about a real person. An autobiography is when that person writes it themselves.", 2),
    ("When you infer, you…", "Use clues plus what you know to figure something out",
     ["Copy the last sentence", "Skip the hard words", "Read only the title"],
     "The author may not say “she is scared.” If her hands shake, you infer she is scared.", 2),
    ("A heading in an article helps you…", "Know what the next section is about",
     ["Count the pages", "Name the illustrator", "Find the ISBN"],
     "Headings are signposts. They tell the topic of the section so you can preview and find information faster.", 2),
    ("First-person point of view uses words like…", "I and we", ["He and she only", "The and a", "Yesterday and tomorrow"],
     "When a narrator says I, the story is told from that character’s view — first person.", 2),
    ("A summary should include…", "The most important ideas in fewer words",
     ["Every single sentence copied", "Only the first word", "Your favorite color"],
     "A summary is short and faithful: main idea plus key points, not a full copy and not extra opinions.", 2),
    ("Cause is why something happens; effect is…", "What happens as a result",
     ["The title of the book", "The page count", "The author’s middle name"],
     "Because it rained (cause), the game stopped (effect). Look for because, so, and as a result.", 2),
    ("Realistic fiction is a story that…", "Could happen in real life but is made up",
     ["Must be 100% true news", "Must include dragons", "Cannot have dialogue"],
     "The people and events are invented, but they follow real-world rules — no magic needed.", 2),
    ("The setting of a story is…", "When and where it happens",
     ["The lesson only", "The number of chapters", "The publisher"],
     "Setting is time plus place: a rainy night in 1912, or recess on a playground today.", 2),
    ("An author’s purpose to persuade means the author wants you to…",
     "Agree with an idea or take an action",
     ["Fall asleep", "Ignore the reasons", "Memorize a map"],
     "Persuasive writing gives reasons and examples so you will think or do something the author wants.", 2),
    ("A glossary is…", "A list of key words and their meanings",
     ["A drawing of the cover", "The dedication page", "A list of page numbers only"],
     "Glossaries sit at the back of many nonfiction books and define the bold or important words.", 2),
    ("Dialogue in a story is…", "The words characters say to each other",
     ["The chapter titles only", "A list of facts", "The table of contents"],
     "Quotation marks usually show dialogue: “Let’s go,” said Maya. It reveals character and moves the plot.", 2),
])

# ---------------------------------------------------------------------------
# Grade 4
# ---------------------------------------------------------------------------
add("grade4", "math", [
    ("What is 24 × 15?", "360", ["240", "390", "120"],
     "24 × 15 = 24 × 10 + 24 × 5 = 240 + 120 = 360.", 2),
    ("What is 1,000 − 458?", "542", ["5420", "458", "552"],
     "1,000 − 458: regroup from the thousands. 999 + 1 − 458 = 541 + 1 = 542.", 2),
    ("A right angle measures…", "90 degrees", ["45 degrees", "180 degrees", "360 degrees"],
     "A right angle is a square corner — 90°. An acute angle is less; an obtuse angle is more (but less than 180°).", 2),
    ("Which fraction is equivalent to 2/3?", "4/6", ["3/2", "2/6", "3/4"],
     "Multiply numerator and denominator by 2: 2/3 = 4/6. Equivalent fractions name the same amount.", 2),
    ("What is 3/8 + 2/8?", "5/8", ["5/16", "6/8", "1/8"],
     "Same denominator: add the numerators 3 + 2 = 5 and keep 8. 3/8 + 2/8 = 5/8.", 2),
    ("0.7 is the same as…", "7/10", ["7/100", "7/1", "70/10"],
     "The first digit after the decimal is tenths, so 0.7 = 7 tenths = 7/10.", 2),
])

add("grade4", "math", [
    ("What is 36 × 25?", "900", ["360", "725", "612"],
     "36 × 25 = 36 × 100 ÷ 4 = 3600 ÷ 4 = 900. A quarter of 3600 is 900.", 2),
])

add("grade4", "history", [
    ("The U.S. Constitution was written in…", "1787", ["1776", "1812", "1865"],
     "Delegates met in Philadelphia in 1787 to write a stronger plan of government than the Articles of Confederation.", 2),
    ("Checks and balances exist so that…", "No branch of government becomes too powerful",
     ["States can print their own money", "The President writes all laws", "Courts collect taxes"],
     "Each branch can stop the others: vetoes, overrides, and judicial review keep power from piling up in one place.", 2),
    ("The Louisiana Purchase (1803)…", "Doubled the size of the United States",
     ["Ended the Civil War", "Created the first 13 colonies", "Built the Erie Canal"],
     "President Jefferson bought a huge territory from France in 1803, roughly doubling U.S. land west of the Mississippi.", 2),
    ("The Underground Railroad was…", "A secret network that helped enslaved people escape",
     ["A real train line owned by the army", "A canal across Panama", "A gold-mining trail"],
     "It was people and hiding places, not a railroad. Guides like Harriet Tubman led freedom seekers north.", 2),
    ("A primary source is…", "A record from the time of the event, like a letter or photo",
     ["A textbook written 200 years later", "A made-up story", "A modern movie only"],
     "Diaries, speeches, and photographs made during the event are primary. Later textbooks are secondary.", 2),
    ("The 13th Amendment…", "Abolished slavery in the United States",
     ["Gave women the vote", "Limited presidents to two terms", "Created Social Security"],
     "Passed after the Civil War (1865), the 13th Amendment made slavery illegal across the country.", 2),
    ("Latitude lines on a map run…", "East–west and measure distance from the equator",
     ["North–south and measure from the prime meridian", "In circles around the poles only", "Along state borders"],
     "Latitude is how far north or south you are. The equator is 0° latitude.", 2),
    ("The Industrial Revolution is known for…", "Machines and factories changing how goods were made",
     ["Ending all farming", "The first written laws", "Building the pyramids"],
     "In the 1800s, machines and factories produced goods faster and pulled many people into cities for work.", 2),
    ("Who has the power to declare war in the U.S. government?", "Congress",
     ["The Supreme Court", "State governors", "The Vice President alone"],
     "Article I gives Congress — not the President alone — the power to declare war.", 2),
    ("Immigrants come to a new country to…", "Live and often become citizens there",
     ["Visit for one afternoon only", "Stay tourists forever", "Never learn any language"],
     "People immigrate for safety, work, family, or freedom. Many later become citizens through naturalization.", 2),
    ("The Bill of Rights protects…", "Individual freedoms from government overreach",
     ["Only the President’s powers", "State flags", "Sports scores"],
     "The first ten amendments limit government: speech, religion, press, assembly, and fair legal process.", 2),
    ("The Mayflower Compact was important because the settlers agreed to…",
     "Make and follow rules for their own colony",
     ["Return to England immediately", "Elect a king", "Ignore all laws"],
     "In 1620 the passengers promised to form a civil body politic — an early written agreement to self-govern.", 2),
    ("A civic reason people pay taxes is to…",
     "Fund shared services like schools, roads, and safety",
     ["Buy a private yacht for every citizen", "End all voting", "Replace the Constitution each year"],
     "Taxes pool money for things individuals cannot easily buy alone — courts, fire crews, highways.", 2),
    ("The Pacific Ocean borders the United States on the…",
     "West Coast",
     ["East Coast", "Canadian border only", "Gulf of Mexico only"],
     "California, Oregon, and Washington meet the Pacific. The Atlantic is on the East Coast.", 2),
])

add("grade4", "science", [
    ("An ecosystem includes…", "Living things and their nonliving environment",
     ["Only animals", "Only the weather", "Only rocks"],
     "An ecosystem is organisms plus water, soil, air, and light they depend on — biotic and abiotic together.", 2),
    ("Metamorphic rock forms when…", "Heat and pressure change existing rock",
     ["Lava cools in the ocean only", "Snow piles up", "Wind paints the surface"],
     "Heat and pressure can rewrite a rock’s minerals without melting it completely — that is metamorphic rock.", 2),
    ("The water cycle’s condensation is when…", "Water vapor cools and becomes liquid droplets",
     ["Ice turns straight into gas", "Rivers stop flowing", "Salt disappears"],
     "Cool air cannot hold as much vapor, so the vapor becomes cloud droplets — condensation.", 2),
    ("A producer in a food web is usually a…", "Plant that makes its own food",
     ["Hawk that hunts", "Mushroom that decomposes", "Wolf that chases deer"],
     "Producers (mostly plants) use sunlight to make sugar. Everything else in the web depends on that energy.", 2),
    ("Sound cannot travel through…", "A perfect vacuum (empty space)",
     ["Air", "Water", "Steel"],
     "Sound is a vibration in matter. With no air or other material, there is nothing to vibrate — so no sound in space.", 2),
    ("Which planet is known as the Red Planet?", "Mars", ["Venus", "Jupiter", "Mercury"],
     "Mars looks reddish because of iron oxide (rust) in its soil and dust.", 2),
    ("Inherited traits are…", "Passed from parents through genes",
     ["Learned in school only", "Chosen each morning", "Caused only by weather"],
     "Eye color and dimples are inherited. Riding a bike is learned — it is not in your DNA.", 2),
    ("The heart’s job is to…", "Pump blood through the body",
     ["Digest food", "Make bone", "Filter air only"],
     "The heart is a muscle that pushes blood so oxygen and nutrients reach cells.", 2),
    ("Weathering is different from erosion because weathering…", "Breaks rock in place; erosion carries the pieces away",
     ["Is only rain", "Happens only in space", "Creates new planets"],
     "Weathering cracks and crumbles rock. Erosion is the moving of those bits by water, wind, or ice.", 2),
    ("A circuit must be ___ for a bulb to light.", "Closed (a complete loop)",
     ["Open at every wire", "Made only of wood", "Buried underground"],
     "Electric current needs a complete path from the energy source through the bulb and back.", 2),
    ("Which is a chemical change?", "Wood burning into ash and smoke",
     ["Ice melting", "Paper tearing", "Water freezing"],
     "Burning makes new substances (ash, gases). Melting and tearing are physical — the material is the same stuff.", 2),
    ("The atmosphere is…", "The layer of gases surrounding Earth",
     ["Earth’s solid iron core", "The ocean floor", "The Moon’s shadow"],
     "Air is a mixture of gases (mostly nitrogen and oxygen) held by gravity. That mix is the atmosphere.", 2),
    ("Camouflage helps an animal…", "Blend into its surroundings to hide",
     ["Create its own sunlight", "Stop needing food", "Change the seasons"],
     "Color and pattern that match the habitat make it harder for predators — or prey — to see the animal.", 2),
    ("Volume measures…", "How much space an object takes up",
     ["How heavy it is", "How hot it is", "How fast it moves"],
     "Volume is space (mL or cm³). Mass is amount of matter. A big empty box can have more volume than a small rock.", 2),
    ("Earth’s seasons are caused mainly by…", "Earth’s tilted axis as it orbits the Sun",
     ["The Moon blocking the Sun each month", "Earth moving closer in summer only", "Clouds turning off the Sun"],
     "The axis tilt (about 23.5°) means one hemisphere leans toward the Sun and gets more direct light — summer.", 2),
    ("A food chain always starts with a…", "Producer",
     ["Top predator", "Cloud", "Rock"],
     "Energy enters as sunlight captured by producers. Without that first step, the chain has no energy to pass on.", 2),
    ("Magnets attract objects that contain…", "Iron (or nickel or cobalt)",
     ["Wood", "Glass", "Most plastics"],
     "Magnetic force pulls on certain metals, especially iron. That is why a magnet sticks to a steel fridge, not a wooden door.", 2),
    ("The skeletal system’s main jobs include…", "Support, protection, and helping you move",
     ["Digesting lunch", "Pumping blood", "Making bile"],
     "Bones hold you up, protect organs (skull, ribs), and work with muscles as levers so you can move.", 2),
    ("Condensation on a cold glass is water that…", "Came from water vapor in the air",
     ["Leaked through the glass from inside", "Was created by the ice cubes as a new element", "Came from the table"],
     "Warm moist air hits the cold surface, cools, and the vapor becomes liquid drops — condensation.", 2),
    ("Which tool measures mass?", "A balance or scale",
     ["A ruler only", "A thermometer", "A measuring cup for length"],
     "Mass is how much matter. A balance compares masses; a spring scale can show weight, which depends on gravity.", 2),
    ("Herbivores, carnivores, and omnivores are grouped by…", "What they eat",
     ["How loud they are", "Whether they hibernate", "Their favorite color"],
     "Diet groups: plant-eaters, meat-eaters, and eaters of both. A cow, a lion, and a bear sit in different groups.", 2),
    ("A hypothesis should be…", "Testable with an experiment or observation",
     ["Impossible to check", "A wild insult", "The same as the conclusion before you start"],
     "If you cannot gather evidence for or against it, it is not a scientific hypothesis.", 2),
    ("The digestive system breaks food down so that…", "Nutrients can enter the blood and reach cells",
     ["Bones grow ears", "Lungs fill with food", "The brain stores sandwiches"],
     "Chewing, stomach acid, and intestines turn food into molecules small enough to absorb.", 2),
    ("Which energy resource is fossil-based?", "Coal", ["Wind", "Sunlight", "Moving water"],
     "Coal formed from ancient plants buried and cooked for millions of years. Once we burn it, it is gone on human timescales.", 2),
])

add("grade4", "english", [
    ("Choose the correct word: Please ___ my apology.", "accept", ["except", "accent", "expect"],
     "Accept means to receive. Except means to leave out. You accept an apology; everyone except Sam left.", 2),
    ("Which sentence is complex?",
     "When the bell rang, we lined up.",
     ["The bell rang.", "The bell rang and we lined up.", "Bell."],
     "A complex sentence joins a dependent clause (When the bell rang) to an independent clause (we lined up).", 2),
    ("Its in “The dog wagged its tail” shows…", "Belonging (the tail of the dog)",
     ["It is", "It has as a verb", "A plural of it"],
     "Its (no apostrophe) is possessive. It’s (with apostrophe) always means it is or it has.", 2),
    ("A synonym for furious is…", "angry", ["sleepy", "tiny", "empty"],
     "Furious means very angry. Synonyms share meaning; antonyms are opposites.", 2),
    ("Which word is an adverb?", "carefully", ["careful", "care", "cares"],
     "Carefully tells how someone does an action. Many adverbs end in -ly and describe verbs.", 2),
    ("Choose the correct pronoun: Maya and ___ walked home.", "I", ["me", "myself", "mine"],
     "Maya and I is the subject (who walked). Test it alone: I walked home, not me walked home.", 2),
    ("A run-on sentence is…", "Two sentences jammed together without correct joining",
     ["A sentence that is interesting", "A sentence with an adjective", "A question"],
     "Fix a run-on with a period, a semicolon, or a comma plus a coordinating conjunction (and, but, so).", 2),
    ("The prefix re- in rewrite means…", "again", ["not", "before", "wrongly"],
     "Re- means again or back: rewrite = write again; return = turn back.", 2),
    ("Which sentence uses quotation marks correctly?",
     "\"Let’s go,\" said Jordan.",
     ["Let’s go, said Jordan.", "\"Let’s go, said Jordan.\"", "Let’s go said, Jordan."],
     "The spoken words go inside the quotes, and the comma stays inside before said.", 2),
    ("There, their, and they’re: ___ backpack is blue.", "Their", ["There", "They’re", "They"],
     "Their shows belonging. There is a place; they’re means they are.", 2),
    ("An idiom is a phrase whose meaning is…", "Different from the literal words",
     ["Always about animals", "The dictionary definition only", "A spelling rule"],
     "“Break a leg” is an idiom meaning good luck — not a wish for a broken bone.", 2),
    ("Which word is a proper noun?", "Chicago", ["city", "river", "school"],
     "Proper nouns name a specific person, place, or thing and take a capital: Chicago, not just city.", 2),
    ("Choose the correct verb: The team ___ winning.", "is", ["are", "am", "be"],
     "Team is a singular collective noun here, so use is: the team is winning.", 2),
    ("A metaphor…", "Compares two things without using like or as",
     ["Always uses like or as", "Is a type of comma", "Lists only facts"],
     "“The classroom was a zoo” is a metaphor. A simile would say “like a zoo.”", 2),
    ("The suffix -less in hopeless means…", "without", ["full of", "again", "before"],
     "Hopeless = without hope. -less turns a noun into an adjective meaning “without that thing.”", 2),
    ("Which sentence is in the past tense?", "We finished the puzzle.",
     ["We finish the puzzle.", "We will finish the puzzle.", "We are finishing the puzzle."],
     "Finished shows a completed action. Will finish is future; finish/are finishing are present.", 2),
    ("A possessive noun that is plural and ends in s usually adds…", "Just an apostrophe (dogs’)",
     ["Apostrophe-s (dog’s) always", "Nothing", "A hyphen"],
     "One dog’s bowl; several dogs’ bowls. If the plural already ends in s, add only the apostrophe.", 2),
    ("Choose the correct word: We had ___ than yesterday.", "less homework",
     ["fewer homework", "least homeworks", "many homework"],
     "Homework is uncountable, so less. Use fewer with things you can count (fewer pencils).", 2),
])

add("grade4", "reading", [
    ("Theme is different from topic because theme is…", "The bigger lesson or message",
     ["Just the one-word subject", "The page count", "The author’s address"],
     "Topic might be “friendship.” Theme is what the story says about it: true friends tell the truth.", 2),
    ("A first-person narrator…", "Is a character in the story using I",
     ["Knows every character’s private thoughts equally", "Never has feelings", "Must be the villain"],
     "I and we signal first person. You see events through that one character’s limited view.", 2),
    ("To contrast two things is to…", "Show how they are different",
     ["Show only how they match", "Copy them word for word", "Ignore both"],
     "Compare = similarities; contrast = differences. Signal words: however, unlike, on the other hand.", 2),
    ("A caption is the text that…", "Explains a photo or diagram",
     ["Names the publisher only", "Lists the glossary", "Is always the title"],
     "Captions sit near images so you know what you are looking at and why it matters.", 2),
    ("An argumentative article should include…", "A claim plus reasons and evidence",
     ["Only jokes", "A made-up ending", "No facts at all"],
     "A claim is the author’s position. Reasons explain why; evidence (facts, examples) backs the reasons.", 2),
    ("Mood is the feeling the text creates in the reader; tone is…", "The author’s attitude toward the subject",
     ["The number of pages", "The font size", "The publisher’s city"],
     "A spooky setting can create a tense mood. A sarcastic word choice shows a mocking tone.", 2),
    ("When two texts have the same theme but different plots, you should…",
     "Compare how each author develops the idea",
     ["Assume one author copied the other", "Ignore both plots", "Count the adjectives only"],
     "Same message, different stories: look at characters, conflict, and ending to see how the theme is built.", 2),
    ("A myth often tries to…", "Explain a natural event or teach a cultural value",
     ["Report yesterday’s news", "List math facts", "Be a true science lab report"],
     "Myths are traditional stories — gods, heroes, origins of the world — that carried a culture’s explanations and values.", 2),
    ("Context clues help you…", "Figure out an unknown word from nearby sentences",
     ["Skip the paragraph", "Change the author’s purpose", "Rename the characters"],
     "Look at examples, synonyms, antonyms, or the overall situation around the hard word.", 2),
    ("Internal conflict happens when a character…", "Struggles with a decision or feeling inside",
     ["Fights a storm", "Argues with a rival", "Gets lost in a forest"],
     "Character vs. self is internal: fear, guilt, or a hard choice. Storms and rivals are external.", 2),
    ("A timeline in nonfiction is useful because it…", "Shows events in the order they happened",
     ["Replaces all the words", "Hides the dates", "Is only decorative"],
     "Timelines make chronology visible — first, next, later — so you can track cause and sequence.", 2),
    ("Predicting as you read means…", "Using clues to guess what might happen next",
     ["Closing the book", "Memorizing the glossary", "Skipping to the last word only"],
     "Good predictions are based on character, conflict, and what the author has already shown — then you check them.", 2),
    ("A drama is written to be…", "Performed with dialogue and stage directions",
     ["Sung only as a national anthem", "A list of statistics", "A silent photograph"],
     "Plays use character names, spoken lines, and stage directions (in italics or parentheses) instead of long narration.", 2),
    ("An author’s purpose to inform means the text…", "Teaches facts or explains how something works",
     ["Tries only to make you laugh", "Has no true information", "Must be a poem"],
     "News articles, textbooks, and how-to pieces are mostly written to inform.", 2),
    ("Supporting details in a paragraph…", "Explain or prove the main idea",
     ["Change the topic completely", "Are always jokes", "Replace the title"],
     "The main idea is the point. Details are examples, facts, or reasons that back that point.", 2),
])

# ---------------------------------------------------------------------------
# Grade 5
# ---------------------------------------------------------------------------
add("grade5", "history", [
    ("Federalism means power is…", "Shared between the national government and the states",
     ["Held only by the President", "Held only by city mayors", "Given to kings"],
     "Some jobs (defense, money) are federal; others (driver’s licenses, many schools) are state. That split is federalism.", 2),
    ("The Great Compromise created…", "A Senate with equal votes and a House by population",
     ["The Supreme Court", "The two-term limit", "The Emancipation Proclamation"],
     "Large states wanted population-based seats; small states wanted equality. The deal: two houses, two rules.", 3),
    ("Manifest Destiny was the 1800s idea that…", "The U.S. was meant to expand west across the continent",
     ["The colonies should stay British", "Slavery would end in 1776", "Alaska was a myth"],
     "The belief pushed settlement — and conflict with Native nations and Mexico — in the name of a supposed destiny.", 3),
    ("Reconstruction was the period when…", "The nation rebuilt after the Civil War and debated rights for freed people",
     ["The Revolution was fought", "The Constitution was first drafted", "World War II began"],
     "From 1865 to 1877, the U.S. readmitted Southern states and struggled over citizenship and protection for formerly enslaved people.", 3),
    ("The New Deal was…", "FDR’s 1930s programs to fight the Great Depression",
     ["A Civil War peace treaty", "A colonial tax on tea", "A World War I alliance"],
     "Jobs programs, bank rules, and Social Security were part of Roosevelt’s New Deal after the 1929 crash.", 3),
    ("A tariff is…", "A tax on imported goods",
     ["A type of river", "A Supreme Court case about schools", "A colonial flag"],
     "Governments use tariffs to raise money or protect local industries by making foreign goods cost more.", 2),
    ("The prime meridian is…", "0° longitude, used as the east–west starting line",
     ["0° latitude at the equator", "The International Date Line only", "A U.S. state border"],
     "Longitude is measured from the prime meridian in Greenwich, England. Equator is latitude, not longitude.", 2),
    ("Which amendment guaranteed women’s suffrage nationwide?", "The 19th Amendment (1920)",
     ["The 1st Amendment", "The 13th Amendment", "The 22nd Amendment"],
     "The 19th Amendment says states cannot deny the vote because of sex. It followed decades of suffrage work.", 2),
    ("Opportunity cost is…", "The next-best option you give up when you choose",
     ["The sticker price only", "A type of tax refund", "Interest on a loan"],
     "If you spend Saturday at soccer, the movie you skipped is part of the opportunity cost.", 2),
    ("The Legislative branch’s main job is to…", "Make federal laws",
     ["Command the armed forces alone", "Interpret the Constitution as a court", "Print state textbooks"],
     "Congress — Senate and House — writes and votes on bills. The President can sign or veto; courts can review.", 2),
])

add("grade5", "science", [
    ("The cell nucleus…", "Holds DNA and directs the cell",
     ["Makes food from sunlight", "Is only in viruses", "Pumps blood"],
     "DNA in the nucleus is the cell’s instruction set. Plant and animal cells both have a nucleus; bacteria do not.", 2),
    ("Mitochondria are often called the cell’s…", "Powerhouses because they release energy from food",
     ["Walls", "Cameras", "Seeds"],
     "Cellular respiration in mitochondria turns sugar and oxygen into usable energy (ATP).", 2),
    ("Chloroplasts are found in…", "Plant cells (and some algae), not typical animal cells",
     ["Only human nerve cells", "Only bone cells", "All animal cells"],
     "Chloroplasts contain chlorophyll and run photosynthesis. Animals do not make food that way.", 2),
    ("Density is…", "Mass divided by volume",
     ["Volume plus mass", "Weight times speed", "Temperature divided by time"],
     "Density = mass ÷ volume. A tightly packed small object can be denser than a large fluffy one.", 2),
    ("A physical change…", "Alters form but not the substance’s identity",
     ["Always makes a new chemical", "Destroys atoms", "Only happens in stars"],
     "Melting ice is still H2O. A chemical change (burning, rusting) makes different substances.", 2),
    ("Newton’s first law says an object…", "Keeps its motion unless a net force acts",
     ["Always speeds up", "Stops as soon as you look at it", "Creates its own gravity well instantly"],
     "Inertia: a resting book stays put; a sliding puck keeps sliding until friction or another force changes that.", 2),
    ("Potential energy is stored energy; a raised book has more because…", "It can fall and do work",
     ["It is a different color", "Books cannot have energy", "It weighs less up high"],
     "Gravitational potential energy increases with height. Drop the book and that stored energy becomes kinetic.", 2),
    ("Conduction is heat transfer by…", "Direct contact between particles",
     ["Empty-space radiation only", "Bulk movement of fluid only", "Sound waves"],
     "A metal spoon in hot soup warms by conduction — fast particles bump slower ones.", 2),
    ("The rock cycle means…", "Rocks can change type over long timescales",
     ["Rocks never change", "All rocks fall from space daily", "Soil cannot form"],
     "Igneous, sedimentary, and metamorphic rocks can melt, weather, or be pressed into one another given time and conditions.", 2),
    ("Earthquakes are often caused by…", "Sudden slips along faults as plates move",
     ["The Moon turning off", "Hurricanes on the Sun", "Rush-hour traffic"],
     "Tectonic plates grind. When stuck rocks finally slip, energy radiates as seismic waves.", 2),
    ("Weather is day-to-day conditions; climate is…", "The long-term pattern of weather in a place",
     ["Tonight’s forecast only", "A single thunderstorm", "The phase of the Moon"],
     "Climate is the average over decades (a desert is dry). Weather is what you get this afternoon.", 2),
    ("The water cycle is driven mainly by…", "Energy from the Sun",
     ["Earth’s iron core cooling lakes", "The Moon’s craters", "Human-made clouds only"],
     "Sunlight evaporates water. Later it condenses into clouds and falls as precipitation.", 2),
    ("A food web is more realistic than a food chain because…", "Most animals eat more than one thing",
     ["Energy does not move at all", "Producers eat hawks", "Decomposers are imaginary"],
     "A web shows many linked paths of energy, not one straight line from grass to hawk.", 2),
    ("About 10% of energy…", "Moves up from one trophic level to the next",
     ["Is created from nothing at each step", "Stays 100% through the whole web", "Disappears from the universe"],
     "Most energy is used or lost as heat. That is why there are fewer hawks than grasshoppers.", 3),
    ("An independent variable is…", "What the experimenter changes on purpose",
     ["What you measure as the result", "A factor you keep the same", "A random guess"],
     "You change the independent variable (amount of fertilizer) and measure the dependent variable (plant height).", 2),
    ("A control in an experiment is…", "The standard group you compare against",
     ["A guess you never test", "The last data point only", "A broken tool"],
     "The control group does not get the treatment, so you can tell whether the treatment actually mattered.", 2),
    ("The Moon’s phases happen because…", "We see different amounts of the sunlit half as it orbits Earth",
     ["The Moon turns off each week", "Earth’s shadow covers it every night", "Clouds paint it"],
     "Half the Moon is always lit. The phase is how much of that lit half faces us.", 2),
    ("A compound is…", "Two or more elements chemically bonded",
     ["A pile of mixed sand and salt", "A single atom", "Any liquid"],
     "Water (H2O) is a compound. A mixture (trail mix) can be separated without breaking chemical bonds.", 2),
    ("Friction usually…", "Opposes sliding between surfaces",
     ["Speeds everything up forever", "Turns mass into light", "Stops gravity"],
     "Rougher surfaces and more force pressing them together generally mean more friction.", 2),
    ("The respiratory system’s job is to…", "Bring in oxygen and remove carbon dioxide",
     ["Digest protein", "Make red blood cells in bone", "Send hormones only"],
     "Lungs exchange gases: oxygen in, carbon dioxide out. Blood then carries those gases.", 2),
    ("Vertebrates are animals that…", "Have a backbone",
     ["Have no cells", "Cannot move", "Are always plants"],
     "Fish, amphibians, reptiles, birds, and mammals are vertebrates. Insects and worms are invertebrates.", 2),
    ("Conservation of mass means…", "Matter is not created or destroyed in ordinary chemical changes",
     ["Mass appears from nowhere when you heat something", "Gases have no mass", "Burning deletes atoms"],
     "If you burn wood in a closed system, ash plus gases weigh what the wood and oxygen did.", 3),
    ("A hypothesis is useful only if…", "You can gather evidence for or against it",
     ["It cannot be tested", "It insults someone", "It is already known to be false and untestable"],
     "Science needs testable ideas. “Invisible elves did it, and they hide from all tests” is not a scientific hypothesis.", 2),
    ("The geosphere is Earth’s…", "Rock and metal parts (crust, mantle, core)",
     ["Only the oceans", "Only living things", "Only the air"],
     "Earth systems: geosphere (rock), hydrosphere (water), atmosphere (air), biosphere (life). They interact.", 2),
    ("Refraction is…", "The bending of light as it changes speed in a new material",
     ["Light bouncing off a mirror", "Sound stopping in air", "A type of rock"],
     "A straw in water looks bent because light slows in water and changes direction — refraction.", 2),
    ("An omnivore eats…", "Both plants and animals",
     ["Only metal", "Only sunlight", "Only rocks"],
     "Humans and bears are omnivores. Herbivores eat plants; carnivores eat other animals.", 2),
    ("Plate tectonics explains…", "Why continents and oceans change shape over geologic time",
     ["Why the Sun shines", "Why ice is cold", "Why magnets stick to iron"],
     "Earth’s outer shell is broken into plates that move, building mountains and causing quakes and volcanoes.", 3),
    ("Kinetic energy increases when…", "An object’s speed increases",
     ["It sits still on a higher shelf only", "It is painted a new color", "You hide it"],
     "Moving faster (or having more mass while moving) means more kinetic energy. A parked car has none from motion.", 2),
    ("The circulatory system…", "Moves blood, oxygen, and nutrients around the body",
     ["Makes food from light", "Stores urine only", "Is the same as the skeleton"],
     "Heart, blood, and vessels form a delivery network. Lungs and digestive organs connect to that network.", 2),
    ("A lunar eclipse can happen when…", "Earth’s shadow falls on the Moon",
     ["The Moon is between Earth and the Sun (that’s solar)", "A comet hits Mars", "Clouds cover a city"],
     "Earth–Moon–Sun alignment: Earth in the middle blocks sunlight from the Moon. A solar eclipse is the opposite order.", 3),
])

add("grade5", "english", [
    ("Choose the correct word: The weather will ___ our picnic.", "affect", ["effect", "infect", "reflect"],
     "Affect is usually the verb (to change). Effect is usually the noun (the result). Rain will affect the picnic.", 2),
    ("Which sentence uses a semicolon correctly?",
     "The storm passed; the sky cleared.",
     ["The storm passed, the sky cleared.", "The storm; passed the sky cleared.", "The storm passed; and."],
     "A semicolon joins two closely related complete sentences. Each side should be able to stand alone.", 2),
    ("A dangling modifier is a problem because…", "It is not clearly attached to the word it describes",
     ["It is always a verb", "It has too many commas", "It is a type of noun"],
     "“Running to class, the bell rang” makes the bell sound like it was running. Put the runner next to the phrase.", 3),
    ("Which sentence is parallel?",
     "She likes hiking, swimming, and biking.",
     ["She likes hiking, to swim, and bikes.", "She likes hike, swimming, and to biked.", "Hiking she likes swim bike."],
     "Matching forms in a list — all -ing — is parallel structure. Mixed forms make the sentence stumble.", 2),
    ("Connotation is…", "The feeling a word carries beyond the dictionary meaning",
     ["Only the spelling", "A type of comma", "The author’s age"],
     "Slim and scrawny can describe the same body; slim feels kinder. That extra feeling is connotation.", 2),
    ("Choose whom or who: To ___ should I send this?", "whom", ["who", "whoever", "whomever is subject"],
     "Whom is the object (send this to him). If you could swap in him/her/them, traditional grammar uses whom.", 3),
])

add("grade6", "english", [
    ("In the clause “the scientist who discovered the element,” who is…",
     "A relative pronoun naming the subject of the clause",
     ["A coordinating conjunction",
      "An intensive pronoun emphasizing scientist",
      "A preposition"],
     "Who discovered the element is a relative clause. Who is the subject of discovered, so who is correct, not whom.",
     3),
    ("Pick the object-form pronoun: The prize was awarded to ___?",
     "whom",
     ["who", "whoever as the subject form here", "whose’s"],
     "Awarded to him → awarded to whom. The pronoun is the object of the preposition to.",
     3),
    ("A sentence that only asks a question is in which mood?",
     "interrogative",
     ["imperative", "indicative as a command", "subjunctive wish"],
     "Interrogative mood asks. Imperative commands; indicative states; subjunctive imagines.",
     2),
    ("Rewrite in active voice: The mural was painted by sixth graders.",
     "Sixth graders painted the mural.",
     ["The mural has been being painted.",
      "Painting of the mural occurred.",
      "By sixth graders the mural was."],
     "Name the doer first: sixth graders painted. Active voice is usually clearer than passive.",
     2),
    ("Join these two complete thoughts with a semicolon: The lights dimmed. The audience hushed.",
     "The lights dimmed; the audience hushed.",
     ["The lights dimmed, the audience hushed.",
      "The lights dimmed the audience hushed.",
      "The lights; dimmed the audience hushed."],
     "Each side is a complete sentence. A semicolon is a legal joint; a comma alone would be a splice.",
     2),
    ("After a complete sentence, introduce the list with which mark? Bring these: pencils, paper, glue.",
     "a colon",
     ["a question mark", "a hyphen between every noun", "an ellipsis"],
     "A colon follows a complete setup sentence and then the list. Do not put a colon after a verb like bring alone.",
     2),
    ("“The frozen lake was glass” is an example of…",
     "a metaphor (it says the lake is glass)",
     ["a simile using like or as",
      "onomatopoeia",
      "a coordinating conjunction"],
     "No like or as — the lake is called glass. That picture is a metaphor.",
     2),
    ("“I waited a thousand years for lunch” is…",
     "hyperbole — obvious exaggeration",
     ["a simile", "a literal measurement", "a predicate nominative"],
     "Nobody means a thousand years. The stretch is for effect, which is hyperbole.",
     2),
    ("House and home can share a dictionary meaning but home often feels warmer. That extra feeling is…",
     "connotation",
     ["denotation only", "a semicolon rule", "a gerund"],
     "Denotation is the dictionary meaning. Connotation is the emotional extra a word carries.",
     2),
    ("“Students should submit work by Friday” sounds more ___ than “Hey, turn that in.”",
     "formal",
     ["like a fragment", "like onomatopoeia", "like a pun"],
     "Formal tone avoids slang and casual shortcuts. School writing usually wants that careful voice.",
     2),
    ("To add a specific case after a general claim, a strong transition is…",
     "for instance",
     ["however", "therefore", "in conclusion"],
     "For instance and for example unpack a general statement. However contrasts; therefore shows a result.",
     2),
    ("Matching forms in a list — hiking, swimming, and biking — is called…",
     "parallel structure",
     ["a dangling modifier", "a comma splice", "passive voice"],
     "Keep the pattern the same. Hiking, to swim, and bikes breaks parallel structure.",
     2),
    ("She had finished the lab before dinner started uses which tense?",
     "past perfect",
     ["simple future", "present progressive", "imperative"],
     "Had + past participle (had finished) marks the earlier of two past actions.",
     3),
    ("In twenty-one volunteers, the mark between twenty and one is a…",
     "hyphen",
     ["semicolon", "colon", "ellipsis"],
     "Spell out and hyphenate compound numbers from twenty-one to ninety-nine in most school styles.",
     2),
    ("Using someone’s sentences without credit is…",
     "plagiarism",
     ["paraphrase with a citation", "a works-cited page", "a thesis"],
     "Quote or paraphrase and name the source. Skipping that credit is plagiarism.",
     2),
])

add("grade6", "reading", [
    ("A story told by an all-knowing narrator who can enter many minds is using…",
     "third-person omniscient point of view",
     ["first-person", "second-person", "third-person limited to one character only"],
     "Omniscient means all-knowing: the narrator can tell you what Maya fears and what Luis hopes in one scene.",
     2),
])

add("grade5", "english", [
    ("When two describing phrases do not match in form — hiking, to swim, and bikes — the error is…",
     "faulty parallelism",
     ["a missing thesis", "a works-cited error", "a caption"],
     "Lists should keep the same grammatical pattern. All -ing or all to + verb, not a mix.",
     2),
])

add("grade5", "reading", [
    ("A narrator who says I but cannot know other characters’ private thoughts is…",
     "first-person limited",
     ["third-person omniscient", "second-person only", "a stage direction"],
     "I-narrators see through one pair of eyes. If they claim to know a secret feeling, stay skeptical.",
     2),
])

add("grade5", "science", [
    ("A closed circuit is required for a bulb to light because…",
     "electric current needs a complete path from the source and back",
     ["bulbs create their own electrons from glass",
      "open wires increase current",
      "plastic is a perfect conductor"],
     "Charge flows only if the loop is complete. An open switch breaks the path, so the bulb stays dark.",
     2),
])

add("grade5", "reading", [
    ("A central idea of a nonfiction text is…", "The main point the author wants you to understand",
     ["A tiny example in paragraph four", "The copyright year", "The font"],
     "Details support the central idea. If you deleted the central idea, the piece would lose its reason for existing.", 2),
    ("Third-person limited point of view…", "Follows one character’s thoughts, using he/she",
     ["Uses I and we", "Knows every character equally at all times", "Has no narrator"],
     "You sit on one character’s shoulder. Omniscient would dip into many minds; first person would say I.", 2),
    ("Evidence in an argument should be…", "Relevant and specific enough to support the claim",
     ["A random fact from another topic", "An insult", "The author’s favorite color"],
     "A claim about school start times needs sleep studies or attendance data — not a fact about volcanoes.", 2),
    ("A flashback in a story…", "Interrupts the present to show an earlier event",
     ["Predicts the ending in the first line always", "Is a type of glossary", "Lists the cast"],
     "Flashbacks fill in why a character is scared or how two people met. Then the story returns to now.", 2),
    ("Foreshadowing is when the author…", "Drops hints about what may happen later",
     ["Explains the theme in a footnote", "Ends the book", "Names the publisher"],
     "A distant rumble before the storm, or a warning the hero ignores, prepares you for a later event.", 2),
    ("A primary source for a Civil War article would be…", "A soldier’s diary from 1863",
     ["A 2020 textbook chapter", "A historical novel", "A modern encyclopedia summary"],
     "Created at the time, by someone connected to the event. Later overviews are secondary sources.", 2),
    ("Bias in a text means the author…", "Leans toward one side instead of presenting fairly",
     ["Uses correct spelling", "Includes page numbers", "Quotes a source"],
     "Loaded words, missing counterarguments, or cherry-picked facts can signal bias. Ask what was left out.", 2),
    ("Problem-and-solution structure…", "Presents an issue and then ways to fix it",
     ["Only lists dates", "Compares two settings and stops", "Is the same as a rhyme scheme"],
     "Signal words: problem, challenge, solution, one answer is. Common in how-to and opinion pieces.", 2),
    ("A summary is not a retell because a summary…", "Is much shorter and keeps only the essentials",
     ["Copies every scene in order at full length", "Adds a new ending", "Lists every adjective"],
     "Retell can be long and scene-by-scene. Summary compresses: who, conflict, turning point, outcome.", 2),
    ("Symbolism is when an object…", "Stands for a bigger idea than itself",
     ["Is always the villain", "Must be a color word", "Replaces the plot"],
     "A caged bird can symbolize a lack of freedom. The object is real in the story and also points beyond itself.", 2),
    ("Comparing two authors on the same event, look at…", "What each includes, leaves out, and emphasizes",
     ["Only who has a longer book", "The color of the covers", "Whether the font is bold"],
     "Same facts can tell different stories. Purpose, audience, and word choice change the portrait.", 2),
    ("A memoir is…", "A true personal story from the author’s life",
     ["A made-up myth", "A lab report", "A dictionary"],
     "Memoir is nonfiction focused on memory and meaning, not a complete cradle-to-grave biography.", 2),
    ("The resolution of a plot is…", "How the main conflict is settled at the end",
     ["The first setting detail", "A list of minor characters", "The dedication"],
     "After the climax, falling action leads to the resolution — the new normal after the problem is faced.", 2),
    ("An objective summary should…", "Leave out your personal opinions",
     ["Argue that you hated the book", "Invent a new character", "Quote the entire last page"],
     "Stick to what the text says: main idea and key points, in your own words, without “I think it’s boring.”", 2),
    ("Drama stage directions usually tell…", "How actors should move or speak",
     ["The ISBN", "The glossary definitions", "The author’s childhood address"],
     "Stage directions (often italic) are not spoken. They guide movement, emotion, and sometimes lighting.", 2),
    ("A claim without evidence is weak because…", "Readers have no reason to believe it",
     ["Claims are never allowed", "Evidence is only for math", "Titles replace reasons"],
     "Anyone can state an opinion. Evidence — facts, examples, expert quotes — is what makes the claim stand.", 2),
    ("Chronological text structure…", "Presents events in time order",
     ["Groups ideas by how they look", "Only compares two things", "Hides all dates"],
     "Signal words: first, next, later, finally, in 1920. Biographies and history articles often use it.", 2),
])


def next_id(existing: set[str], grade: str, subject: str) -> str:
    short = {"math": "math", "history": "hist", "science": "sci", "english": "eng", "reading": "read"}[subject]
    g = {"grade3": "g3", "grade4": "g4", "grade5": "g5", "grade6": "g6"}[grade]
    n = 1
    while True:
        qid = f"{g}-{short}-fill{n:03d}"
        if qid not in existing:
            return qid
        n += 1


def fill_file(grade: str, subject: str) -> int:
    path = DATA / grade / f"{subject}.json"
    if not path.exists():
        return 0
    data = json.loads(path.read_text(encoding="utf-8"))
    target = TARGETS.get(grade, {}).get(subject)
    if not target or len(data) >= target:
        return 0
    used = {stem(it.get("question") or "") for it in data}
    ids = {it.get("id") for it in data}
    added = 0
    for row in FILLS.get((grade, subject), []):
        if len(data) >= target:
            break
        q, correct, wrongs, fact, diff = row
        st = stem(q)
        if not st or st in used:
            continue
        qid = next_id(ids, grade, subject)
        data.append({
            "id": qid,
            "question": q,
            "type": "multiple",
            "options": four(correct, wrongs),
            "correct": str(correct),
            "fact": fact,
            "difficulty": diff,
            "tier": "onlevel",
        })
        used.add(st)
        ids.add(qid)
        added += 1
    if added:
        path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    leftover = target - len(data)
    print(f"{grade}/{subject}: +{added} now {len(data)}/{target}" + (f" still short {leftover}" if leftover > 0 else ""))
    return added


def main() -> int:
    total = 0
    for grade in ("grade3", "grade4", "grade5", "grade6"):
        for subject in ("math", "history", "science", "english", "reading"):
            total += fill_file(grade, subject)
    print(f"Appended {total} items")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
