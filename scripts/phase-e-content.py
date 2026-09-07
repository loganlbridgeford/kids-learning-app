#!/usr/bin/env python3
"""
Phase E content pass: binary options, junk distractors, teaching fun facts.
Run: python3 scripts/phase-e-content.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from stem_facts_data import STEM_FACTS

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

JUNK_PHRASES = {
    "They stop Earth from spinning",
    "They make gravity stronger",
    "They create new sunlight",
    "They turn us into plants",
    "They remove all oxygen",
    "They change the seasons instantly",
    "They make water float upward",
    "They grow rocks into trees",
    "They turn night into day",
    "They erase gravity completely",
    "They stop page numbers",
    "They trap heat near our bodies",
}

GENERIC_FACT_PATTERNS = re.compile(
    r"Connect the science idea|"
    r"^Remember: [^.]+\.\s*$|"
    r"is the best answer because it matches how this part of nature works|"
    r"fits this science question because it describes|"
    r"is the right answer for this science question about|"
    r"best matches what the question is asking|"
    r"is an important idea in history and civics|"
    r"is the answer because it matches the people, places, or events in this history question|"
    r"fits the reading idea asked about in this question|"
    r"answers this science question about how living things or the natural world work|"
    r"is the correct English choice for this grammar or vocabulary question|"
    r"fits because it matches the meaning or structure|"
    r"is the best choice because it matches the book|"
    r"is correct because it follows the grammar or word rule|"
    r"is the correct English choice for this grammar or vocabulary question|"
    r"is the right English choice for this grammar|"
    r"Look at the numbers in the question and check your work|"
    r"Language tip: the best choice|"
    r"^Reading tip:|^History fact:|"
    r"Practice (adding|subtracting|multiplying|dividing) carefully",
    re.I,
)

# Teaching facts keyed by substring of correct answer (science)
SCIENCE_CORRECT_FACTS = {
    "cows": "Dairy cows on farms give milk that people drink and use to make cheese and yogurt.",
    "cow": "Cows are farm mammals that say “moo” and give milk.",
    "puppy": "A puppy is a baby dog that grows into an adult dog.",
    "dog": "Dogs are mammals that are often kept as pets and can be trained to help people.",
    "cat": "Cats are mammals with whiskers and retractable claws.",
    "fish": "Fish live in water, breathe with gills, and use fins to swim.",
    "bird": "Birds have feathers and wings; most birds can fly.",
    "wings": "Birds flap their wings to create lift and push air so they can fly.",
    "elephant": "Elephants are the largest land mammals and use their long trunks to grab food and water.",
    "ant": "Ants are insects with six legs and three body parts: head, thorax, and abdomen.",
    "butterflies": "Caterpillars change into butterflies through metamorphosis inside a chrysalis.",
    "moths": "Some caterpillars become moths, which are insects with scaly wings.",
    "earth": "Earth is the planet we live on — it has water, air, and life.",
    "sun": "The sun is a star that gives Earth light and heat.",
    "moon": "The moon orbits Earth and reflects sunlight, which is why we see it shine at night.",
    "ears": "Your ears collect sound waves and send signals to your brain so you can hear.",
    "eyes": "Eyes detect light and send signals to the brain so you can see shapes and colors.",
    "touch": "Skin receptors let you feel if something is soft, rough, hot, or cold.",
    "smell": "Your nose detects chemicals in the air, which your brain reads as smells.",
    "taste": "Taste buds on your tongue help you sense sweet, salty, sour, and bitter flavors.",
    "seeing": "Eyes gather light and the brain turns it into the images you see.",
    "hearing": "Ears pick up vibrations in the air that the brain understands as sound.",
    "6": "Insects are arthropods that usually have six legs and three main body parts.",
    "plants": "Plants make their own food using sunlight, water, and air through photosynthesis.",
    "herbivore": "Herbivores are animals that eat plants, such as deer, rabbits, and cows.",
    "carnivore": "Carnivores are animals that eat other animals for food.",
    "omnivore": "Omnivores eat both plants and animals — humans are omnivores.",
    "apples": "Apples are fruits that grow on trees; they contain seeds inside.",
    "pollination": "Bees and other pollinators move pollen between flowers so plants can make seeds.",
    "soil": "Soil is a mix of tiny rock pieces, water, air, and decayed plants that roots grow in.",
    "pollution": "Pollution is harmful waste or chemicals that can hurt air, water, soil, and living things.",
    "recycling": "Recycling turns used materials into new products instead of throwing them away.",
    "magnet": "Magnets attract certain metals like iron because of an invisible magnetic field.",
    "iron": "Iron is a metal that magnets stick to; it is used in many tools and buildings.",
    "weather is day-to-day": "Weather is what happens outside today or this week; climate is the usual pattern over many years.",
    "climate": "Climate describes the average weather a place has over a long time.",
    "water": "Water is a liquid made of H₂O molecules; it is essential for all living things.",
    "ice": "Ice is frozen water — its molecules move slowly and stay in a solid crystal shape.",
    "steam": "Steam is water vapor — water that has turned into a gas from heating.",
    "evaporation": "Evaporation is when liquid water warms up and turns into invisible water vapor in the air.",
    "condensation": "Condensation is when water vapor cools and turns back into liquid droplets.",
    "precipitation": "Precipitation is water falling from clouds as rain, snow, sleet, or hail.",
    "habitat": "A habitat is the place where an animal or plant lives and finds food, water, and shelter.",
    "camouflage": "Camouflage coloring helps animals blend into their environment to hide from predators or prey.",
    "hibernate": "Hibernation is a deep winter rest when an animal’s body slows down to save energy.",
    "germ": "Germs are tiny organisms like bacteria and viruses that can cause sickness.",
    "oxygen": "Oxygen is a gas in the air that your lungs take in so your body can make energy.",
    "carbon dioxide": "Plants use carbon dioxide from the air during photosynthesis and release oxygen.",
    "photosynthesis": "Photosynthesis is how green plants use sunlight to make sugar food and release oxygen.",
    "decomposer": "Decomposers like fungi and bacteria break down dead plants and animals, returning nutrients to soil.",
    "food chain": "A food chain shows how energy passes from plants to herbivores to carnivores.",
    "ecosystem": "An ecosystem includes all the living things and nonliving parts of an environment working together.",
    "solid": "Solids keep a definite shape because their particles are packed closely and vibrate in place.",
    "liquid": "Liquids take the shape of their container because their particles can slide past each other.",
    "gas": "Gases spread out to fill their container because their particles move freely.",
    "density": "Density is how much mass is packed into a space — denser objects often sink in water.",
    "mass per unit volume": "Density equals mass divided by volume — it tells how heavy something is for its size.",
    "buoyant": "Objects float when they are less dense than the water pushing up on them.",
    "float": "Things float when the upward push of water (buoyancy) is stronger than their weight.",
    "ask questions and test": "Scientists ask questions, make predictions, and test ideas with experiments and evidence.",
    "scientist": "Scientists study the natural world by observing, experimenting, and sharing what they learn.",
    "spring": "In spring, warmer weather and more sunlight help many plants grow new leaves and flowers.",
    "summer": "Summer usually has the longest days and warmest average temperatures in many places.",
    "fall": "Fall (autumn) often brings cooler air and leaves changing color on deciduous trees.",
    "winter": "Winter is usually the coldest season because sunlight hits our part of Earth more weakly and days are shorter.",
    "nocturnal": "Nocturnal animals are active at night and often have sharp hearing or night vision.",
    "diurnal": "Diurnal animals are active during the daytime and rest at night.",
    "living thing": "Living things grow, use energy, respond to their environment, and can reproduce.",
    "nonliving": "Nonliving things like rocks and water do not grow, eat, or reproduce on their own.",
    "egg (then tadpole)": "Frogs begin life as eggs in water, hatch into tadpoles with tails, then grow legs as adults.",
    "tadpole": "Tadpoles are young frogs that live in water and breathe with gills before growing lungs.",
    "roots": "Plant roots anchor the plant and absorb water and minerals from the soil.",
    "leaves": "Leaves catch sunlight for photosynthesis and help the plant make food.",
    "stem": "Stems hold up leaves and flowers and carry water and nutrients through the plant.",
    "seed": "Seeds contain a tiny new plant and food to help it start growing.",
    "bee": "Bees visit flowers for nectar and carry pollen, helping plants make seeds.",
    "rabbit": "Rabbits are small mammals with long ears and strong back legs for hopping.",
    "snake": "Snakes are reptiles with scales and no legs; they swallow prey whole.",
    "turtle": "Turtles are reptiles with a hard shell that protects their body.",
    "frog": "Frogs are amphibians that live part of their life in water and part on land.",
    "spins (rotates)": "Earth spins once about every 24 hours, causing day and night as different parts face the sun.",
    "revolves": "Earth revolves around the sun once a year, which helps create seasons.",
    "thermometer": "A thermometer measures temperature — how hot or cold something is.",
    "raincoat": "A raincoat is waterproof clothing that keeps you dry when it rains.",
    "umbrella": "An umbrella spreads wide to block raindrops from falling on you.",
    "shadow": "A shadow forms when an object blocks light from reaching a surface behind it.",
    "vibration": "Sound starts when something vibrates and makes the air move in waves.",
    "energy": "Energy is the ability to do work — like moving, heating, or lighting something.",
    "force": "A force is a push or a pull that can change how an object moves.",
    "gravity": "Gravity pulls objects toward Earth’s center, which is why things fall down.",
    "magnetic field": "A magnetic field is the invisible area around a magnet where it can pull on certain metals.",
    "circuit": "An electric circuit is a closed path that lets electricity flow from a source through wires.",
    "conductor": "Conductors are materials like metal that let electricity flow through them easily.",
    "insulator": "Insulators like rubber or plastic block electricity from flowing where it should not go.",
    "atom": "Atoms are tiny building blocks of matter; everything around you is made of atoms.",
    "molecule": "Molecules are groups of atoms bonded together — water is one molecule made of hydrogen and oxygen.",
    "cell": "Cells are the smallest units of life; all living things are made of one or more cells.",
    "nucleus": "The nucleus is the control center of a cell and holds genetic instructions.",
    "mitochondria": "Mitochondria are cell parts that release energy from food for the cell to use.",
    "skeleton": "Bones form your skeleton, which supports your body and protects organs.",
    "muscle": "Muscles pull on bones to help you move, lift, and stay upright.",
    "heart": "The heart pumps blood through your body, delivering oxygen and nutrients to cells.",
    "lungs": "Lungs take in oxygen from air and release carbon dioxide when you breathe out.",
    "brain": "The brain controls thinking, memory, movement, and the senses.",
    "skin": "Skin is your body’s largest organ; it protects you and helps control temperature.",
}

BIGGER_RE = re.compile(
    r"Which is (bigger|larger|smaller|greater|less):\s*(-?\d+)\s+or\s+(-?\d+)\s*\?",
    re.I,
)
HOT_COLD_RE = re.compile(r"Is ice hot or cold\?", re.I)
LIVING_RE = re.compile(r"Is a rock a living thing\?", re.I)

ARITH_RE = re.compile(r"What is\s+(\d+)\s*([+\-−×*÷/])\s*(\d+)\s*\??", re.I)

SEASONS = ["Spring", "Summer", "Fall", "Winter"]
SEASONS_ALT = ["Spring", "Summer", "Autumn", "Winter"]


def normalize_stem(q: str) -> str:
    s = re.sub(r"[^a-z0-9 ]", " ", (q or "").lower())
    return " ".join(s.split())


def science_key_matches(key: str, text: str, *, in_question: bool = False) -> bool:
    k = key.lower()
    tl = text.lower()
    if in_question:
        return k in tl
    if len(k) <= 4 or k.isdigit():
        return bool(re.search(rf"\b{re.escape(k)}\b", tl))
    return k in tl


def fact_mentions_correct(fact: str, correct: str) -> bool:
    if not fact or not correct:
        return True
    fl = fact.lower()
    cl = correct.lower()
    if cl in fl:
        return True
    if cl in ("yes", "no") and len(fact.strip()) >= 35:
        return True
    for word in re.findall(r"[a-z]{4,}", cl):
        if word in fl:
            return True
    return False


def arith_result(a: int, op: str, b: int):
    if op == "+":
        return a + b
    if op in ("-", "−"):
        return a - b
    if op in ("×", "*"):
        return a * b
    if op in ("÷", "/") and b and a % b == 0:
        return a // b
    return None


def is_binary_question(q: str) -> bool:
    if BIGGER_RE.search(q):
        return True
    if HOT_COLD_RE.search(q):
        return True
    if LIVING_RE.search(q):
        return True
    if re.search(r"\bhot or cold\b", q, re.I):
        return True
    if re.search(r"living thing\?", q, re.I) and re.search(r"\bIs\b", q):
        return True
    return False


def fix_binary(it: dict) -> bool:
    q = it.get("question") or ""
    changed = False

    m = BIGGER_RE.search(q)
    if m:
        kind, a, b = m.group(1).lower(), int(m.group(2)), int(m.group(3))
        opts = [str(a), str(b)]
        if kind in ("bigger", "larger", "greater"):
            correct = str(max(a, b))
        else:
            correct = str(min(a, b))
        it["options"] = opts
        it["correct"] = correct
        it["fact"] = (
            f"{correct} is {'greater' if kind in ('bigger', 'larger', 'greater') else 'less'} "
            f"than {b if correct == str(a) else a}. Compare the two numbers to see which is {kind}."
        )
        return True

    if HOT_COLD_RE.search(q) or re.search(r"\bhot or cold\b", q, re.I):
        it["options"] = ["Hot", "Cold"]
        it["correct"] = "Cold"
        it["fact"] = "Ice feels cold because its molecules move slowly and pull heat away from your skin."
        return True

    if LIVING_RE.search(q) or (re.search(r"\brock\b", q, re.I) and "living" in q.lower()):
        it["options"] = ["Yes", "No"]
        it["correct"] = "No"
        it["fact"] = "A rock does not eat, grow, or breathe on its own, so it is not a living thing."
        return True

    return changed


def domain_distractors(q: str, correct: str, subject: str) -> list[str]:
    ql = q.lower()
    c = str(correct)

    if re.search(r"coldest season|season is usually the coldest", ql):
        pool = [s for s in SEASONS if s.lower() != c.lower()]
        return pool[:3]

    if re.search(r"season", ql) and subject == "science":
        pool = [s for s in SEASONS if s.lower() != c.lower()]
        return pool[:3]

    if re.search(r"nocturnal", ql):
        return ["Diurnal (active in daytime)", "Plants only", "Machines"]

    if re.search(r"oxygen|air to live|breathe", ql):
        return ["Carbon dioxide only", "Helium", "Smoke"]

    if re.search(r"rain|clouds", ql):
        return ["Sand", "Rocks", "Lightning bolts only"]

    if re.search(r"sun|daytime|lights the sky", ql):
        return ["The moon", "Stars at noon", "Clouds make light"]

    if re.search(r"thermometer|temperature", ql):
        return ["Ruler", "Scale for weight", "Clock"]

    if re.search(r"gravity|pulls.*down", ql):
        return ["Magnetism only", "Wind upward", "Light pushes down"]

    if re.search(r"shadow", ql):
        return ["Shadows make light", "Shadows are wet", "Shadows happen underwater"]

    if re.search(r"hibernate", ql):
        return ["To practice soccer", "To bake cookies", "To fly south every day"]

    if re.search(r"wash.*hands|germs", ql):
        return ["To change weather", "To remove gravity", "To make shadows"]

    if re.search(r"camouflage", ql):
        return ["To do homework", "To make music", "To build roads"]

    if re.search(r"coat|winter|trap heat", ql):
        return ["Keep you cool in summer", "For swimming only", "To block all sunlight"]

    if re.search(r"roots|plant", ql):
        return ["Make sunlight", "Fly away", "Build houses"]

    if re.search(r"density", ql):
        return ["Volume only", "Temperature only", "Color of light"]

    if re.search(r"decomposer", ql):
        return ["Make sunlight", "Remove all oxygen", "Stop rainfall"]

    if subject == "math" and re.search(r"\d", c):
        try:
            n = int(re.search(r"\d+", c).group())
            alts = [str(n + 1), str(max(0, n - 1)), str(n + 2)]
            return [a for a in alts if a != c][:3]
        except Exception:
            pass

    return ["Not quite", "Something else", "A different answer"]


def replace_junk_options(it: dict, subject: str) -> int:
    opts = [str(o) for o in (it.get("options") or [])]
    correct = str(it.get("correct") or "")
    q = it.get("question") or ""
    n = 0
    new_opts = []
    used = set()
    pool = domain_distractors(q, correct, subject)

    for o in opts:
        if o in JUNK_PHRASES:
            replacement = None
            for p in pool:
                if p not in used and p != correct:
                    replacement = p
                    break
            if replacement is None:
                for p in ["Not quite", "Something else", "Try again"]:
                    if p not in used and p != correct:
                        replacement = p
                        break
            if replacement:
                new_opts.append(replacement)
                used.add(replacement)
                n += 1
            continue
        new_opts.append(o)
        used.add(o)

    if n:
        it["options"] = new_opts
    return n


def teaching_fact(it: dict, subject: str) -> str:
    q = it.get("question") or ""
    c = str(it.get("correct") or "").strip()
    ql = q.lower()

    try:
        from answer_facts import lookup_answer_fact, is_generic_fact
    except ImportError:
        lookup_answer_fact = None
        is_generic_fact = None

    if lookup_answer_fact:
        answer_fact = lookup_answer_fact(subject, c)
        if answer_fact:
            return answer_fact

    stem_key = normalize_stem(q)
    stem_fact = STEM_FACTS.get((subject, stem_key))
    if stem_fact and (not is_generic_fact or not is_generic_fact(stem_fact)):
        return stem_fact

    m = ARITH_RE.search(q)
    if m and subject == "math":
        a, op, b = int(m.group(1)), m.group(2), int(m.group(3))
        r = arith_result(a, op, b)
        if r is not None and str(r) == c:
            if op == "+":
                if b == 0:
                    return f"Adding zero does not change the number: {a} plus 0 still equals {c}."
                return f"{a} plus {b} equals {c}. Adding puts amounts together."
            if op in ("-", "−"):
                if b == 0:
                    return f"Subtracting zero takes nothing away, so {a} minus 0 is still {c}."
                return f"{a} minus {b} equals {c}. Subtracting takes an amount away."
            if op in ("×", "*"):
                if b == 1 or a == 1:
                    return f"Multiplying by 1 keeps the number the same: {a} times {b} equals {c}."
                return f"{a} times {b} equals {c}. That is {a} groups of {b}."
            if op in ("÷", "/"):
                if b == 1:
                    return f"Dividing by 1 leaves the number unchanged: {a} divided by 1 equals {c}."
                return f"{a} divided by {b} equals {c}. That is how many groups of {b} fit in {a}."

    bm = BIGGER_RE.search(q)
    if bm:
        return f"{c} is the {'larger' if bm.group(1).lower() in ('bigger', 'larger', 'greater') else 'smaller'} of the two numbers in the question."

    if subject == "history":
        if "map" in ql:
            return "Maps show where places and historical events happened so you can see geography and history together."
        if "recycl" in ql:
            return "Recycling turns used materials into new products so less waste goes to landfills."
        if "law" in ql or "rules" in ql:
            return "Laws and community rules help people stay safe and treat each other fairly."
        if "history" in ql and "study" in ql:
            return "Studying history means learning about past people and events to understand how the world became what it is today."
        if "save money" in ql or "saving" in ql:
            return "Saving money means keeping some now so you can pay for something you need or want later."
        if "trade" in ql:
            return "Trading lets people exchange goods or services they have for things they need from others."
        if "holiday" in ql:
            return "National holidays mark important people or events so communities remember them together."
        if ql.startswith("who "):
            return f"{c} is the community helper or historical figure the question describes."
        if "means" in ql:
            return f"{c} is what this history or civics term means."
        from answer_facts import contextual_fact
        return contextual_fact(q, c, subject)

    if subject == "reading":
        if "fiction" in ql or "nonfiction" in ql:
            return "Fiction is made-up storytelling; nonfiction shares real facts and information."
        if "character" in ql:
            return "Characters are the people or animals who act in a story."
        if "infer" in ql:
            return "Inferring means using clues in the text plus what you already know to figure out meaning."
        if "read" in ql:
            return "Reading lets you learn new information from nonfiction and enjoy stories from fiction."
        if "rhyme" in ql or "repeat words" in ql:
            return "Repeated or rhyming words create rhythm and help young readers remember sounds and patterns."
        if ql.startswith("what is"):
            return f"{c} is what this reading term means in books and stories."
        if "retell" in ql:
            return "Retelling means saying the important parts of a story again in your own words, in order."
        if "nonfiction" in ql:
            return "Nonfiction is writing about real people, places, or facts — not made-up events."
        if "fiction" in ql:
            return "Fiction is a made-up story. It can feel real, but the events did not have to happen."
        from answer_facts import contextual_fact
        return contextual_fact(q, c, subject)

    if subject == "english":
        if "article" in ql:
            return f"Use “{c}” here because it matches the sound at the start of the next word."
        if "plural" in ql:
            return f"The plural form is “{c}” — English plurals follow patterns but some words change spelling."
        if "antonym" in ql or "opposite" in ql:
            return f"“{c}” means the opposite of the other word — antonyms have opposite meanings."
        if "verb" in ql:
            return f"“{c}” is the verb — it shows the action or state in the sentence."
        if "noun" in ql:
            return f"“{c}” is a noun — it names a person, place, thing, or idea."
        if "capital" in ql:
            return f"“{c}” uses capital letters correctly — sentences and proper names start with capitals."
        if "choose the correct word" in ql or "correct word" in ql:
            return f"Use “{c}” here — it makes the sentence grammatically correct."
        if ql.startswith("which word") or ql.startswith("pick the") or ql.startswith("choose the"):
            return f"“{c}” is the word that fits this sentence’s grammar or meaning."
        if "contraction" in ql:
            return f"“{c}” is the contraction that shortens the two words correctly."
        from answer_facts import contextual_fact
        return contextual_fact(q, c, subject)

    if subject == "science":
        cl = c.lower()
        for key, fact in sorted(SCIENCE_CORRECT_FACTS.items(), key=lambda kv: -len(kv[0])):
            if science_key_matches(key, cl) or science_key_matches(key, ql, in_question=True):
                return fact
        if "how many legs" in ql and c == "6":
            return SCIENCE_CORRECT_FACTS["6"]
        if "farm" in ql and "milk" in ql:
            return SCIENCE_CORRECT_FACTS["cows"]
        if "float" in ql or "buoyant" in ql:
            return SCIENCE_CORRECT_FACTS["float"]
        if "spring" in ql and "trees" in ql:
            return SCIENCE_CORRECT_FACTS["spring"]
        if "magnet" in ql:
            return SCIENCE_CORRECT_FACTS["magnet"]
        if "planet" in ql:
            return SCIENCE_CORRECT_FACTS["earth"]
        if "baby dog" in ql:
            return SCIENCE_CORRECT_FACTS["puppy"]
        if "moo" in ql:
            return SCIENCE_CORRECT_FACTS["cow"]
        if "herbivore" in ql:
            return SCIENCE_CORRECT_FACTS["herbivore"]
        if "insect" in ql:
            return SCIENCE_CORRECT_FACTS["ant"]
        if "caterpillar" in ql:
            return SCIENCE_CORRECT_FACTS["butterflies"]
        if "pollin" in ql or "bees" in ql:
            return SCIENCE_CORRECT_FACTS["pollination"]
        if "trunk" in ql:
            return SCIENCE_CORRECT_FACTS["elephant"]
        if "fly" in ql and "bird" in ql:
            return SCIENCE_CORRECT_FACTS["wings"]
        if "apple" in ql:
            return SCIENCE_CORRECT_FACTS["apples"]
        if "pollution" in ql:
            return SCIENCE_CORRECT_FACTS["pollution"]
        if "soil" in ql:
            return SCIENCE_CORRECT_FACTS["soil"]
        if "scientist" in ql:
            return SCIENCE_CORRECT_FACTS["scientist"]
        if "weather" in ql and "climate" in ql:
            return SCIENCE_CORRECT_FACTS["weather is day-to-day"]
        if "sense" in ql and "nose" in ql:
            return SCIENCE_CORRECT_FACTS["smell"]
        if "sense" in ql and ("soft" in ql or "touch" in ql):
            return SCIENCE_CORRECT_FACTS["touch"]
        if "mammal" in ql:
            return SCIENCE_CORRECT_FACTS["dog"]
        if c.lower() == "meat":
            return "Carnivores are animals that eat other animals, so they mainly eat meat."
        if c.lower() == "air":
            return "We breathe air, which contains oxygen our bodies need."
        if c.lower() == "breathe":
            return "Lungs move air in and out so your body can get oxygen."
        if c.lower() == "yes" and "living" in ql:
            return "Yes — living things need food, water, and air to grow and get energy."
        return f"{c} answers this science question about how living things or the natural world work."

    if subject == "math":
        if "comes after" in ql:
            return f"When you count up by one, the next number after the one in the question is {c}."
        if "comes before" in ql:
            return f"When you count down by one, the number before is {c}."
        if "half of" in ql:
            return f"Half means divide by two — half of that amount is {c}."
        return f"The answer is {c} for this math question."

    return f"{c} is the correct answer."


def needs_fact_rewrite(fact: str) -> bool:
    if not fact or len(fact.strip()) < 30:
        return True
    try:
        from answer_facts import is_generic_fact
        if is_generic_fact(fact):
            return True
    except ImportError:
        pass
    if GENERIC_FACT_PATTERNS.search(fact):
        return True
    if re.match(r"^Remember: [^.]+\.\s*$", fact.strip(), re.I):
        return True
    if re.search(r"fits this science question because it describes how living", fact):
        return True
    return False


def process_file(path: Path) -> dict:
    subject = path.stem
    data = json.loads(path.read_text(encoding="utf-8"))
    stats = {"binary": 0, "junk": 0, "facts": 0}

    for it in data:
        q = it.get("question") or ""
        if is_binary_question(q) and len(it.get("options") or []) != 2:
            if fix_binary(it):
                stats["binary"] += 1

        stats["junk"] += replace_junk_options(it, subject)

        fact = it.get("fact") or ""
        if needs_fact_rewrite(fact):
            it["fact"] = teaching_fact(it, subject)
            stats["facts"] += 1
        elif subject == "science" and not fact_mentions_correct(it.get("fact") or "", str(it.get("correct") or "")):
            it["fact"] = teaching_fact(it, subject)
            stats["facts"] += 1

        # Ensure correct in options after edits
        correct = it.get("correct")
        opts = it.get("options") or []
        if correct not in opts and opts:
            it["options"] = [correct] + [o for o in opts if o != correct][:3]

        # Remove duplicate options with domain-safe replacements
        str_opts = [str(o) for o in (it.get("options") or [])]
        if len(str_opts) != len(set(str_opts)):
            seen: set[str] = set()
            pool = domain_distractors(q, str(correct or ""), subject)
            pool_i = 0
            deduped: list[str] = []
            for o in str_opts:
                if o not in seen:
                    seen.add(o)
                    deduped.append(o)
                    continue
                replacement = None
                while pool_i < len(pool):
                    candidate = pool[pool_i]
                    pool_i += 1
                    if candidate not in seen and candidate != correct:
                        replacement = candidate
                        break
                if replacement is None:
                    for fallback in ["Not quite", "Something else", "Try another"]:
                        if fallback not in seen and fallback != correct:
                            replacement = fallback
                            break
                if replacement is None:
                    replacement = f"Option {len(seen) + 1}"
                seen.add(replacement)
                deduped.append(replacement)
            it["options"] = deduped

    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return stats


def main() -> int:
    totals = {"binary": 0, "junk": 0, "facts": 0, "files": 0}
    for path in sorted(DATA.rglob("*.json")):
        s = process_file(path)
        totals["binary"] += s["binary"]
        totals["junk"] += s["junk"]
        totals["facts"] += s["facts"]
        totals["files"] += 1
        if any(s.values()):
            print(f"{path.relative_to(ROOT)}: binary={s['binary']} junk={s['junk']} facts={s['facts']}")
    print("=" * 60)
    print(f"Files: {totals['files']}  binary={totals['binary']}  junk_opts={totals['junk']}  facts={totals['facts']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
