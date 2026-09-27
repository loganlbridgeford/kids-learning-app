#!/usr/bin/env python3
"""Top up school categories to the 5.1 floors. Does not delete existing items."""

from __future__ import annotations

import json
import random
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "data"
FLOOR = {
    "prek": 20, "grade1": 20, "grade2": 20,
    "grade3": 50, "grade4": 50, "grade5": 50, "grade6": 50,
}
MATH_GRADES = ["grade3", "grade4", "grade5", "grade6"]


def load(grade, subject):
    path = ROOT / grade / f"{subject}.json"
    return path, json.loads(path.read_text(encoding="utf-8"))


def save(path, items):
    path.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def stems(items):
    return {item["question"].strip().lower() for item in items}


def add_item(items, seen, grade, subject, category, question, correct, wrongs, fact, difficulty=2, image=None):
    key = question.strip().lower()
    if key in seen or correct in wrongs or len(set(wrongs)) != 3:
        return False
    number = sum(1 for item in items if item.get("category") == category) + 1
    item = {
        "id": f"{grade}-{subject}-{category}-{number:03d}",
        "question": question,
        "type": "multiple",
        "options": [correct, *wrongs],
        "correct": correct,
        "fact": fact,
        "difficulty": difficulty,
        "tier": "onlevel",
        "category": category,
    }
    if image:
        item["image"] = image
    # unique id
    ids = {existing["id"] for existing in items}
    n = number
    while item["id"] in ids:
        n += 1
        item["id"] = f"{grade}-{subject}-{category}-{n:03d}"
    items.append(item)
    seen.add(key)
    return True


def distractors(correct, pool, rnd):
    choices = [value for value in pool if value != correct]
    rnd.shuffle(choices)
    if len(choices) < 3:
        return None
    return choices[:3]


def fill_math(grade, items, seen, rnd):
    ranges = {
        "grade3": dict(add=(12, 80), mul=12, div=12),
        "grade4": dict(add=(40, 400), mul=12, div=12),
        "grade5": dict(add=(20, 200), mul=12, div=12),
        "grade6": dict(add=(50, 900), mul=12, div=12),
    }[grade]
    target = FLOOR[grade]

    def need(cat):
        return sum(1 for item in items if item.get("category") == cat) < target

    guard = 0
    while need("addition") and guard < 5000:
        guard += 1
        a, b = rnd.randint(*ranges["add"]), rnd.randint(2, 90 if grade != "grade3" else 40)
        total = a + b
        wrongs = [str(total + 1), str(total - 1), str(total + 10)]
        add_item(
            items, seen, grade, "math", "addition",
            f"What is {a} plus {b}?", str(total), wrongs,
            f"{a} + {b} = {total}. Line the places up and add the ones, then the tens.",
        )
    guard = 0
    while need("subtraction") and guard < 5000:
        guard += 1
        a = rnd.randint(ranges["add"][0], ranges["add"][1])
        b = rnd.randint(1, a)
        left = a - b
        wrongs = [str(left + 1), str(left + 2), str(a + b)]
        if len(set(wrongs + [str(left)])) < 4:
            continue
        add_item(
            items, seen, grade, "math", "subtraction",
            f"What is {a} minus {b}?", str(left), wrongs,
            f"{a} - {b} = {left}. Subtraction tells how many are left after you take some away.",
        )
    guard = 0
    while need("multiplication") and guard < 5000:
        guard += 1
        a = rnd.randint(0, ranges["mul"])
        b = rnd.randint(0, ranges["mul"])
        product = a * b
        wrongs = [str(product + a), str(max(0, product - b)), str(a + b)]
        if len(set(wrongs + [str(product)])) < 4:
            continue
        add_item(
            items, seen, grade, "math", "multiplication",
            f"What is {a} times {b}?", str(product), wrongs,
            f"{a} × {b} = {product}. That is {a} groups of {b}.",
        )
    guard = 0
    while need("division") and guard < 5000:
        guard += 1
        divisor = rnd.randint(1, ranges["div"])
        quotient = rnd.randint(0, ranges["div"])
        dividend = divisor * quotient
        wrongs = [str(quotient + 1), str(max(0, quotient - 1)), str(divisor)]
        if len(set(wrongs + [str(quotient)])) < 4:
            continue
        add_item(
            items, seen, grade, "math", "division",
            f"What is {dividend} divided by {divisor}?", str(quotient), wrongs,
            f"{dividend} ÷ {divisor} = {quotient}. {divisor} groups of {quotient} make {dividend}.",
        )
    guard = 0
    while need("number") and guard < 5000:
        guard += 1
        kind = rnd.choice(["even", "place", "compare", "before"])
        if kind == "even":
            n = rnd.randint(10, 200)
            answer = "even" if n % 2 == 0 else "odd"
            add_item(
                items, seen, grade, "math", "number",
                f"Is {n} even or odd?", answer, ["even" if answer == "odd" else "odd", "both", "neither"],
                f"{n} is {answer}. Even numbers end in 0, 2, 4, 6, or 8. Odd numbers end in 1, 3, 5, 7, or 9.",
            )
        elif kind == "before":
            n = rnd.randint(11, 400)
            add_item(
                items, seen, grade, "math", "number",
                f"What number comes just before {n}?", str(n - 1),
                [str(n + 1), str(n), str(n - 2)],
                f"The number just before {n} is {n - 1}, which is one less.",
            )
        elif kind == "compare":
            a, b = rnd.randint(10, 500), rnd.randint(10, 500)
            if a == b:
                continue
            bigger = str(max(a, b))
            add_item(
                items, seen, grade, "math", "number",
                f"Which is greater, {a} or {b}?", bigger,
                [str(min(a, b)), str(a + b), str(abs(a - b))],
                f"{bigger} is greater because it is farther to the right on a number line.",
            )
        else:
            n = rnd.randint(100, 999)
            hundreds = n // 100
            add_item(
                items, seen, grade, "math", "number",
                f"What is the value of the hundreds digit in {n}?", str(hundreds * 100),
                [str(hundreds), str(n % 100), str(n // 10)],
                f"In {n}, the hundreds digit is {hundreds}, so its value is {hundreds * 100}.",
            )


SPELLING = {
    "prek": [("cat", ["kat", "cet", "cta"]), ("dog", ["dogg", "dawg", "dgo"]), ("sun", ["sunn", "sonn", "snu"]),
             ("red", ["redd", "rad", "rde"]), ("book", ["buk", "booke", "boook"]), ("fish", ["fich", "fis", "phish"]),
             ("mom", ["muhm", "moom", "momm"]), ("hat", ["hatt", "het", "hta"])],
    "grade1": [("ship", ["sip", "schip", "shipp"]), ("cake", ["cak", "caik", "kake"]), ("rain", ["rane", "rayn", "rien"]),
               ("play", ["plai", "pley", "playe"]), ("jump", ["jumpp", "jumb", "jupp"]), ("tree", ["tre", "treee", "trie"])],
    "grade2": [("because", ["becuz", "becaus", "becuse"]), ("friend", ["freind", "frend", "friand"]),
               ("school", ["scool", "schol", "schooll"]), ("people", ["pepole", "peple", "poeple"]),
               ("again", ["agin", "agian", "agiann"]), ("would", ["woud", "wood", "wuold"])],
}
# Extend spelling lists in code for upper grades
SPELLING["grade3"] = SPELLING["grade2"] + [
    ("enough", ["enuff", "enogh", "enouph"]), ("through", ["thru", "throug", "thorugh"]),
    ("answer", ["anser", "answr", "anwser"]), ("caught", ["caut", "cought", "catched"]),
    ("build", ["bild", "biuld", "buid"]), ("early", ["erly", "earley", "ealy"]),
]
SPELLING["grade4"] = SPELLING["grade3"] + [
    ("separate", ["seperate", "seprate", "separete"]), ("February", ["Febuary", "Febrary", "Febraury"]),
    ("library", ["libary", "librery", "libarry"]), ("surprise", ["suprise", "surprize", "surprice"]),
    ("neighbor", ["nieghbor", "neighber", "naighbor"]), ("calendar", ["calender", "calander", "calandar"]),
]
SPELLING["grade5"] = SPELLING["grade4"] + [
    ("necessary", ["neccessary", "necesary", "neccesary"]), ("definitely", ["definately", "definitly", "deffinitely"]),
    ("occurred", ["occured", "ocurred", "occurrred"]), ("receive", ["recieve", "receeve", "receve"]),
    ("believe", ["beleive", "belive", "beleave"]), ("rhythm", ["rythm", "rhythym", "rhytm"]),
]
SPELLING["grade6"] = SPELLING["grade5"] + [
    ("conscience", ["concience", "consciense", "conscence"]), ("privilege", ["priviledge", "privelege", "privilige"]),
    ("embarrass", ["embarass", "embarras", "emberass"]), ("guarantee", ["garantee", "guarentee", "guaranty"]),
    ("maintenance", ["maintainance", "maintenence", "maintanance"]), ("occurrence", ["occurence", "ocurrance", "occurance"]),
]


ANTONYMS = [
    ("hot", "cold"), ("big", "small"), ("up", "down"), ("fast", "slow"), ("happy", "sad"),
    ("day", "night"), ("open", "closed"), ("full", "empty"), ("early", "late"), ("noisy", "quiet"),
    ("begin", "end"), ("strong", "weak"), ("clean", "dirty"), ("smooth", "rough"), ("ancient", "modern"),
    ("brave", "fearful"), ("polite", "rude"), ("scarce", "plentiful"), ("arrive", "depart"), ("victory", "defeat"),
]


def fill_english(grade, items, seen):
    target = FLOOR[grade]
    words = SPELLING.get(grade, SPELLING["grade3"])
    # cycle spelling pairs with a number so stems stay unique if the list is short
    n = 0
    while sum(1 for item in items if item.get("category") == "spelling") < target and n < 400:
        word, wrongs = words[n % len(words)]
        suffix = "" if n < len(words) else f" ({n // len(words) + 1})"
        # Don't make fake duplicate spellings. If we run out of words, stop adding spelling
        if n >= len(words):
            break
        add_item(
            items, seen, grade, "english", "spelling",
            f"Which spelling is correct{suffix}?", word, wrongs[:3],
            f"The correct spelling is {word}. Sound the word out, then check the vowel pattern.",
        )
        n += 1
    n = 0
    while sum(1 for item in items if item.get("category") == "words") < target and n < 400:
        a, b = ANTONYMS[n % len(ANTONYMS)]
        if n >= len(ANTONYMS):
            break
        pool = [pair[1] for pair in ANTONYMS if pair[1] != b][:3]
        add_item(
            items, seen, grade, "english", "words",
            f"Which word is the opposite of {a}?", b, pool,
            f"{b.capitalize()} is the opposite of {a}. Opposite words are called antonyms.",
        )
        n += 1
    sentences = [
        ("The dog ran home.", "ran home the dog", "Dog the home.", "Ran."),
        ("Birds sing in the morning.", "Sing birds morning.", "In the.", "Morning birds."),
        ("We read a book.", "Read a.", "Book we.", "A."),
        ("The sun is hot.", "Hot the sun.", "Is.", "Sun hot the."),
        ("Please sit down.", "Sit.", "Down please sit the.", "Please."),
    ]
    n = 0
    while sum(1 for item in items if item.get("category") == "sentences") < target and n < len(sentences) * 8:
        good, w1, w2, w3 = sentences[n % len(sentences)]
        if n >= len(sentences):
            break
        add_item(
            items, seen, grade, "english", "sentences",
            f"Which one is a complete sentence?", good, [w1, w2, w3],
            f"A complete sentence has a subject and a verb and tells a whole thought. \"{good}\" does that.",
        )
        n += 1
    nouns = ["dog", "teacher", "river", "book", "city", "apple", "school", "friend"]
    n = 0
    while sum(1 for item in items if item.get("category") == "parts") < target and n < len(nouns):
        noun = nouns[n]
        add_item(
            items, seen, grade, "english", "parts",
            f"Which word is a noun?", noun, ["run", "blue", "quickly"],
            f"A noun names a person, place, or thing. {noun.capitalize()} is a noun.",
        )
        n += 1


CIVICS = [
    ("How many branches does the U.S. government have?", "3", ["2", "4", "1"],
     "The United States has three branches: Congress makes laws, the president carries them out, and the courts judge them."),
    ("Who leads the executive branch of the U.S. government?", "The president", ["The chief justice", "The Speaker of the House", "A state governor"],
     "The president leads the executive branch and is responsible for carrying out the laws Congress passes."),
    ("What does a law do?", "It is a rule for the community or country", ["It is only a suggestion", "It replaces the Constitution", "It is a kind of map"],
     "A law is a rule people are expected to follow. Congress writes federal laws."),
    ("What is a citizen?", "A member of a country with rights and duties", ["A visitor with no duties", "Only a person who works for the government", "A person who draws maps"],
     "A citizen belongs to a country. Citizens have rights, and they also have duties such as following the law."),
    ("What is voting?", "Choosing leaders or deciding a question", ["Writing a law by yourself", "Drawing a map", "Paying a fine"],
     "Voting is how citizens choose leaders and decide some questions. In the United States, adults vote in elections."),
]
US = [
    ("Who was the first president of the United States?", "George Washington", ["Abraham Lincoln", "Thomas Jefferson", "Benjamin Franklin"],
     "George Washington led the Continental Army and then served as the first president under the Constitution."),
    ("Who wrote the Declaration of Independence?", "Thomas Jefferson", ["George Washington", "Abraham Lincoln", "Paul Revere"],
     "Thomas Jefferson was the main author of the Declaration of Independence in 1776."),
    ("What holiday honors people who served in the United States military?", "Veterans Day", ["Independence Day", "Labor Day", "Flag Day"],
     "Veterans Day honors people who have served in the United States military."),
    ("The Statue of Liberty was a gift from which country?", "France", ["England", "Spain", "Mexico"],
     "France gave the Statue of Liberty to the United States. It stands in New York Harbor as a symbol of freedom."),
    ("Which war was fought between the North and the South in the United States?", "The Civil War", ["The American Revolution", "World War I", "The French and Indian War"],
     "The Civil War was fought in the United States between the Union in the North and the Confederacy in the South."),
]
WORLD = [
    ("Which river made farming possible in ancient Egypt?", "The Nile", ["The Amazon", "The Mississippi", "The Thames"],
     "The Nile flooded each year and left soil that let farmers grow food in ancient Egypt."),
    ("Ancient Greece is famous for starting which kind of government in Athens?", "Democracy", ["A monarchy only", "A empire with no cities", "A tribal council with no vote"],
     "Athens in ancient Greece is known for an early form of democracy, where citizens took part in decisions."),
    ("Rome's language, used for laws and later for the church, was what?", "Latin", ["Greek", "English", "Arabic"],
     "Latin was the language of Rome. Roman laws and many later church writings used Latin."),
    ("Which ancient people built pyramids as tombs for their rulers?", "Egyptians", ["Romans", "Vikings", "Aztecs only in a later age"],
     "Ancient Egyptians built pyramids as tombs for pharaohs, their rulers."),
    ("The Great Wall was built in which country?", "China", ["India", "Egypt", "Italy"],
     "The Great Wall was built across northern China to help defend the land."),
]
GEO = [
    ("How many continents are there?", "7", ["5", "6", "8"],
     "The seven continents are Africa, Antarctica, Asia, Australia, Europe, North America, and South America.",
     "assets/images/maps/continents.svg"),
    ("Which ocean is between Africa and Australia?", "The Indian Ocean", ["The Arctic Ocean", "The Mediterranean Sea", "The Gulf of Mexico"],
     "The Indian Ocean lies between Africa and Australia.",
     "assets/images/maps/oceans.svg"),
    ("Which continent is the United States on?", "North America", ["South America", "Europe", "Africa"],
     "The United States is on the continent of North America.",
     "assets/images/maps/continents.svg"),
    ("A compass rose shows which four main directions?", "North, south, east, and west", ["Up, down, left, and right", "Only north and south", "The names of oceans"],
     "A compass rose on a map shows north, south, east, and west.",
     "assets/images/maps/compass.svg"),
    ("Which continent is farthest south?", "Antarctica", ["Europe", "Asia", "North America"],
     "Antarctica is the continent at the southern end of the earth.",
     "assets/images/maps/continents.svg"),
]
COMMUNITY = [
    ("A community helper who puts out fires is a…", "Firefighter", ["Librarian", "Farmer", "Mail carrier"],
     "Firefighters are community helpers. Their job is to put out fires and help people stay safe."),
    ("Who brings mail to homes?", "A mail carrier", ["A dentist", "A pilot", "A judge"],
     "A mail carrier delivers letters and packages. That work helps a community stay connected."),
    ("A library is a place where people…", "Borrow books", ["Put out fires", "Fly planes", "Mint coins"],
     "A library is a community place where people borrow books and read."),
]
HOLIDAYS = [
    ("Independence Day in the United States is on which date?", "July 4", ["January 1", "December 25", "November 11"],
     "July 4 is Independence Day. It remembers the Declaration of Independence in 1776."),
    ("Thanksgiving is a holiday for…", "Giving thanks", ["The first day of school only", "Electing a president", "The start of summer"],
     "Thanksgiving is a day for giving thanks. Families often share a meal."),
    ("Veterans Day honors…", "People who served in the military", ["Only the first president", "The start of spring", "Map makers"],
     "Veterans Day honors men and women who have served in the United States military."),
]
MAPS_EARLY = [
    ("A map is a drawing of…", "A place", ["A song", "A recipe", "A clock"],
     "A map is a drawing that shows a place, such as a room, a town, or the world."),
    ("On most maps, which direction is at the top?", "North", ["South", "East", "West"],
     "On most maps, north is at the top. A compass rose helps you check.",
     "assets/images/maps/compass.svg"),
    ("Which continent do we live on if we live in the United States?", "North America", ["Africa", "Europe", "Australia"],
     "The United States is part of the continent of North America.",
     "assets/images/maps/continents.svg"),
]


def cycle_add(items, seen, grade, subject, category, pool):
    target = FLOOR[grade]
    n = 0
    while sum(1 for item in items if item.get("category") == category) < target and n < len(pool):
        row = pool[n]
        image = row[4] if len(row) > 4 else None
        add_item(items, seen, grade, subject, category, row[0], row[1], row[2], row[3], image=image)
        n += 1


LIVING = [
    ("A mammal is an animal that…", "Has fur or hair and feeds milk to its young", ["Lays eggs and has scales only", "Is always a plant", "Has no bones and lives only in soil"],
     "Mammals have fur or hair, and mother mammals feed milk to their babies. Dogs and whales are mammals."),
    ("What do plant roots do?", "Take in water", ["Make the plant fly", "Ring like a bell", "Write words"],
     "Roots hold a plant in the ground and take in water from the soil."),
    ("A habitat is…", "The place an animal lives", ["A kind of rock only", "A math sign", "A capital city"],
     "A habitat is the place that gives a living thing what it needs, such as a pond or a forest."),
]
EARTH = [
    ("What causes day and night?", "Earth turning", ["The moon eating the sun", "Clouds covering the whole sky every night", "The oceans boiling"],
     "Earth turns. The side facing the sun has day, and the side facing away has night."),
    ("Clouds are made mostly of…", "Water", ["Rock", "Metal", "Sand"],
     "Clouds are made of tiny drops of water or ice in the air."),
    ("A rock that was melted and then cooled is called…", "Igneous", ["A cloud", "A mammal", "A river"],
     "Igneous rock forms when melted rock cools and hardens."),
]
MATTER = [
    ("Light travels in…", "Straight lines until it hits something", ["Circles only inside water", "The ground like a root", "Silence"],
     "Light moves in straight lines. When it is blocked, you see a shadow."),
    ("A magnet pulls on…", "Some metals", ["All wood", "All water", "Sound"],
     "A magnet attracts some metals, such as iron. It does not attract wood."),
    ("Ice is water in which state?", "Solid", ["Gas only", "Light", "Sound"],
     "Ice is solid water. When it melts, it becomes liquid water."),
]


def fill_subject_pools(grade, subject, items, seen):
    if subject == "history":
        if grade in ("prek", "grade1"):
            cycle_add(items, seen, grade, subject, "community", COMMUNITY)
            cycle_add(items, seen, grade, subject, "holidays", HOLIDAYS)
            cycle_add(items, seen, grade, subject, "maps", MAPS_EARLY)
        else:
            cycle_add(items, seen, grade, subject, "civics", CIVICS)
            cycle_add(items, seen, grade, subject, "us", US)
            cycle_add(items, seen, grade, subject, "world", WORLD)
            cycle_add(items, seen, grade, subject, "geography", GEO)
    elif subject == "science" and grade not in ("prek", "grade1"):
        cycle_add(items, seen, grade, subject, "living", LIVING)
        cycle_add(items, seen, grade, subject, "earth", EARTH)
        cycle_add(items, seen, grade, subject, "matter", MATTER)


STATES = [
    "Ohio", "Texas", "Florida", "Alaska", "Hawaii", "Maine", "Oregon", "Utah", "Iowa", "Nevada",
    "Kansas", "Georgia", "Vermont", "Arizona", "Montana", "Wyoming", "Idaho", "Delaware", "Maryland", "Colorado",
]
COUNTRIES = ["France", "Egypt", "Japan", "Kenya", "Brazil", "Italy", "India", "Mexico"]
CONTINENTS = ["Africa", "Antarctica", "Asia", "Australia", "Europe", "North America", "South America"]
OCEANS = ["Pacific Ocean", "Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Southern Ocean"]
WORDS = {
    "prek": ["cat", "dog", "sun", "hat", "pig", "bus", "map", "red", "mom", "dad", "bed", "cup", "fish", "book", "tree"],
    "grade1": ["ship", "cake", "rain", "play", "jump", "tree", "flag", "home", "milk", "bird", "star", "frog", "hand", "king", "song"],
    "grade2": ["because", "friend", "school", "people", "again", "would", "house", "water", "after", "small", "great", "place", "sound", "story", "night"],
    "grade3": ["enough", "through", "answer", "caught", "build", "early", "island", "often", "busy", "young", "money", "family", "picture", "garden", "winter"],
    "grade4": ["separate", "February", "library", "surprise", "neighbor", "calendar", "address", "although", "bicycle", "careful", "describe", "exercise", "favorite", "important", "knowledge"],
    "grade5": ["necessary", "definitely", "occurred", "receive", "believe", "rhythm", "argument", "business", "committee", "curiosity", "environment", "familiar", "immediate", "lightning", "opinion"],
    "grade6": ["conscience", "privilege", "embarrass", "guarantee", "maintenance", "occurrence", "achievement", "apparatus", "beneficial", "conscience", "discipline", "extraordinary", "fluorescent", "harassment", "indispensable"],
}


def misspellings(word):
    wrongs = []
    chars = list(word)
    if len(chars) >= 4:
        swapped = chars[:]
        swapped[1], swapped[2] = swapped[2], swapped[1]
        wrongs.append("".join(swapped))
    wrongs.append(word + "e")
    wrongs.append(word[:-1] if len(word) > 3 else word + "k")
    if word[0].isupper():
        wrongs.append(word[0].lower() + word[1:] + "e")
    out = []
    for wrong in wrongs:
        if wrong.lower() != word.lower() and wrong not in out:
            out.append(wrong)
    while len(out) < 3:
        extra = word + "z"
        if extra not in out:
            out.append(extra)
    return out[:3]


def top_up_to_floor(grade, subject, category, items, seen, maker):
    guard = 0
    while sum(1 for item in items if item.get("category") == category) < FLOOR[grade] and guard < 400:
        guard += 1
        made = maker(guard)
        if not made:
            break
        question, correct, wrongs, fact, image = made
        add_item(items, seen, grade, subject, category, question, correct, wrongs, fact, image=image)


def fill_remaining(grade, items, seen, subject):
    if subject == "english":
        words = WORDS.get(grade, WORDS["grade3"])

        def spell(i):
            word = words[(i - 1) % len(words)]
            return (f"Which spelling is the real word: {word}?", word, misspellings(word),
                    f"The real spelling is {word}. The other choices change the letters.", None)
        top_up_to_floor(grade, "english", "spelling", items, seen, spell)

        def word_q(i):
            a, b = ANTONYMS[(i - 1) % len(ANTONYMS)]
            pool = [pair[1] for pair in ANTONYMS if pair[1] != b]
            return (f"What is an antonym of {a}?", b, pool[:3],
                    f"An antonym is a word with the opposite meaning. {b.capitalize()} is an antonym of {a}.", None)
        top_up_to_floor(grade, "english", "words", items, seen, word_q)
    if subject == "history" and grade not in ("prek", "grade1"):
        def geo(i):
            state = STATES[(i - 1) % len(STATES)]
            wrongs = COUNTRIES[(i % 5):(i % 5) + 3]
            if len(wrongs) < 3:
                wrongs = COUNTRIES[:3]
            return (
                f"Which of these is a state in the United States, not a country: looking at {state}?",
                state, wrongs[:3],
                f"{state} is one of the fifty states in the United States.",
                "assets/images/maps/united-states.svg",
            )
        top_up_to_floor(grade, "history", "geography", items, seen, geo)
        def world(i):
            fact = WORLD[(i - 1) % len(WORLD)]
            # unique stem by adding a short lead-in only when repeating
            question = fact[0] if i <= len(WORLD) else None
            if question is None:
                return None
            image = fact[4] if len(fact) > 4 else None
            return (question, fact[1], fact[2], fact[3], image)
        top_up_to_floor(grade, "history", "world", items, seen, world)


def main():
    import sys
    from category_topup import attach_maps, below_floor, rows_for

    rnd = random.Random(51)
    short = []
    for grade in ["prek", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]:
        for subject in ["math", "english", "history", "science"]:
            if subject == "math" and grade not in MATH_GRADES:
                continue
            path, items = load(grade, subject)
            seen = stems(items)
            if subject == "math":
                fill_math(grade, items, seen, rnd)
            else:
                difficulty = 1 if grade in ("prek", "grade1") else 2
                for row in rows_for(grade, subject):
                    category = row["category"]
                    have = sum(1 for item in items if item.get("category") == category)
                    if have >= FLOOR[grade]:
                        continue
                    add_item(
                        items, seen, grade, subject, category,
                        row["question"], row["correct"], row["wrongs"], row["fact"],
                        difficulty=difficulty, image=row.get("image"),
                    )
            if subject == "history":
                attach_maps(items)
            save(path, items)
            counts = Counter(item.get("category") for item in items)
            print(grade, subject, len(items), dict(sorted(counts.items())))
            short.extend(below_floor(grade, subject, items, FLOOR[grade]))
    if short:
        print("UNDER FLOOR")
        for line in short:
            print(" ", line)
        sys.exit(1)


if __name__ == "__main__":
    main()
