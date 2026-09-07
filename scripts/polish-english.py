#!/usr/bin/env python3
"""English 6→K polish: on-level replacements + teaching facts (no Yes— wrappers)."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

G6_FACTS = {
    "g6-eng-013": "Parallel structure means matching forms in a list: hiking, swimming, and biking — not hiking, to swim, and bikes.",
    "g6-eng-030": "Their shows ownership (their coats). There is a place. They’re means they are. Swap in “they are” to test they’re.",
    "g6-eng-043": "Add ’s to a singular noun to show belonging: the girl’s bike. Girls (no apostrophe) is just more than one girl.",
    "g6-eng-045": "Personification gives human actions to nonhuman things: “the wind whispered.” Wind cannot really whisper.",
    "g6-eng-049": "Hyperbole is extreme exaggeration for effect: “I’ve told you a million times.” Nobody counted to a million.",
    "g6-eng-053": "You’re = you are, so “You’re invited” is right. Your means belonging to you (your backpack).",
    "g6-eng-058": "A simile compares with like or as: “busy as a bee.” A metaphor would say “she is a bee.”",
    "g6-eng-079": "Transition words show how ideas connect: however (contrast), therefore (result), for example (an instance).",
    "g6-eng-080": "It’s always means it is or it has. Its (no apostrophe) means belonging to it: the dog wagged its tail.",
    "g6-eng-083": "A fragment is missing a subject, a verb, or a complete thought. “After the rain.” leaves you waiting.",
    "g6-eng-090": "A colon often introduces a list after a complete sentence: Bring these: a pencil, a notebook, and a ruler.",
    "g6-eng-096": "A thesis is the main claim of an essay — one clear sentence the rest of the paper proves.",
    "g6-eng-099": "Denotation is the dictionary meaning. Connotation is the feeling attached — home feels warmer than house.",
    "g6-eng-101": "For instance and for example introduce a specific case. They tell the reader an illustration is coming.",
    "g6-eng-125": "Denotation is the literal, dictionary meaning — no extra emotion. Slim and scrawny can share a denotation and differ in feeling.",
    "g6-eng-134": "Abstract nouns name ideas you cannot touch: courage, freedom, honesty. Concrete nouns name things you can sense.",
    "g6-eng-148": "A concrete noun names something you can see, hear, or touch — a violin, a drum, a street. Courage would be abstract.",
}

G3_REP = {
    "g3-eng-113": (
        "A compound sentence joins…",
        ["Two complete thoughts with a comma + and/but/or", "A noun and a color word only", "A question mark and a period", "Two fragments with no verb"],
        "Two complete thoughts with a comma + and/but/or",
        "I wanted to play, but it was raining. Each half could stand alone; but shows the second idea blocks the first.",
    ),
}
G3_FACTS = {
    "g3-eng-096": "Capitalize the first word of a sentence and proper nouns — October, Monday, Texas — not random middle words.",
}

G2_REP = {
    "g2-eng-001": (
        "Antonyms are words that…",
        ["Have opposite meanings, like hot and cold", "Sound the same but differ in spelling", "Always rhyme", "Mean almost the same thing"],
        "Have opposite meanings, like hot and cold",
        "Antonyms sit at opposite ends: big/small, happy/sad. Synonyms are the cousins that mean almost the same.",
    ),
    "g2-eng-004": (
        "A telling sentence (statement) ends with…",
        ["A period (.)", "A question mark", "Only an exclamation point", "A comma"],
        "A period (.)",
        "Statements tell something and take a period: The dog ran. Questions take ? and strong feelings often take !",
    ),
    "g2-eng-006": (
        "Use “an” before a word that starts with…",
        ["A vowel sound, like an apple", "Any capital letter", "A silent letter only", "The letter B"],
        "A vowel sound, like an apple",
        "A before a consonant sound (a dog). An before a vowel sound (an apple, an hour — the h is silent).",
    ),
    "g2-eng-014": (
        "They’re is a short way to write…",
        ["They are", "Their", "There", "The ear"],
        "They are",
        "They’re = they + are. The apostrophe marks the missing a. Their = belonging; there = a place.",
    ),
    "g2-eng-017": (
        "The subject of a sentence tells…",
        ["Who or what the sentence is about", "How the action happened", "Where to put the period", "The opposite of the verb"],
        "Who or what the sentence is about",
        "In “The dogs bark,” dogs is the subject. The predicate (bark) tells what the subject does.",
    ),
    "g2-eng-021": (
        "A common noun names a…",
        ["General person, place, or thing, like city", "Specific name that is always capitalized", "Action only", "Feeling only"],
        "General person, place, or thing, like city",
        "Teacher and city are common nouns. Ms. Lee and Dallas are proper nouns and need capitals.",
    ),
    "g2-eng-022": (
        "An exclamation shows strong feeling and often ends with…",
        ["An exclamation mark (!)", "Only a period", "A question mark", "A semicolon"],
        "An exclamation mark (!)",
        "“What a great day!” is an exclamation. Save ! for real excitement so it still means something.",
    ),
    "g2-eng-036": (
        "A helping verb works with a main verb, as in…",
        ["is running / are playing", "dog / cat", "quickly / slowly", "and / but"],
        "is running / are playing",
        "Is, are, was, were, and will help the main verb show time: The dog is barking (right now).",
    ),
    "g2-eng-037": (
        "A conjunction like and, but, or…",
        ["Joins words or parts of a sentence", "Describes a noun", "Shows strong feeling", "Takes the place of a period"],
        "Joins words or parts of a sentence",
        "And adds; but shows contrast; or offers a choice. They glue ideas so you don’t need two tiny sentences.",
    ),
    "g2-eng-043": (
        "Quotation marks most often show…",
        ["Someone’s exact words", "The end of every sentence", "A silent letter", "The title of a whole book only"],
        "Someone’s exact words",
        "Mom said, “Wash your hands.” The marks hug the spoken words. Book titles are usually italic or underlined instead.",
    ),
    "g2-eng-050": (
        "The past tense of many verbs is made by adding…",
        ["-ed, as in walked", "-ing only", "-s only", "un- at the front"],
        "-ed, as in walked",
        "Walk → walked. Some verbs break the pattern (go → went). Past tense tells what already happened.",
    ),
    "g2-eng-056": (
        "Synonyms are words that…",
        ["Have almost the same meaning, like happy and glad", "Always start with the same letter", "Are opposite, like hot and cold", "Cannot be in one sentence"],
        "Have almost the same meaning, like happy and glad",
        "Synonyms let you vary word choice. Antonyms are the opposites.",
    ),
    "g2-eng-072": (
        "To show one dog owns a bone, write…",
        ["the dog’s bone", "the dogs bone", "the doges bone", "the dog bone’s"],
        "the dog’s bone",
        "Apostrophe + s shows belonging for one owner. The dogs’ bone would mean more than one dog shares it.",
    ),
    "g2-eng-076": (
        "A question sentence usually…",
        ["Asks something and ends with ?", "Gives a command and ends with a period only", "Never uses who/what/where", "Is the same as a fragment"],
        "Asks something and ends with ?",
        "“Where is my hat?” is interrogative. Flip a helping verb or start with who/what/when/where/why/how.",
    ),
    "g2-eng-082": (
        "An adjective is a word that…",
        ["Describes a noun, like small dog", "Shows action, like run", "Joins sentences, like but", "Replaces a name, like she"],
        "Describes a noun, like small dog",
        "Adjectives tell which one, what kind, or how many: three red balloons. They make a noun easier to picture.",
    ),
    "g2-eng-088": (
        "The comparative of tall (comparing two) is…",
        ["taller", "tallest", "more tallest", "tallestest"],
        "taller",
        "Use -er (or more) to compare two: taller than. Use -est (or most) for three or more: the tallest on the team.",
    ),
    "g2-eng-094": (
        "A complete sentence needs…",
        ["A subject, a verb, and a complete thought", "Only a capital letter", "At least ten words", "A question mark every time"],
        "A subject, a verb, and a complete thought",
        "“The dog barked.” works. “After the rain.” does not — that leftover piece is a fragment.",
    ),
    "g2-eng-097": (
        "Homophones are words that…",
        ["Sound the same but differ in spelling and meaning", "Always rhyme at the end of a poem", "Have opposite meanings", "Are never spelled right"],
        "Sound the same but differ in spelling and meaning",
        "To / two / too and their / there / they’re are homophones. Meaning, not sound, tells you which spelling to pick.",
    ),
}

G1_FACTS = {
    "g1-eng-008": "Sun and sand both start with the /s/ sound. Matching first sounds is an early reading skill.",
    "g1-eng-010": "Jump is a verb — an action word. Run, eat, and think are verbs too.",
    "g1-eng-011": "School is a place. Place words are nouns: school, park, home.",
    "g1-eng-020": "A lowercase letter is the small form: a, not A. Sentences still start with a capital.",
    "g1-eng-026": "Monday is a day name, so it is capitalized. Ordinary words like day are not.",
    "g1-eng-027": "Hat rhymes with cat — they share the -at sound. Rhyme is about sound, not just the last letter.",
    "g1-eng-030": "Dogs means more than one dog. Most English nouns add -s to make a plural.",
    "g1-eng-033": "A telling sentence ends with a period: We play outside.",
    "g1-eng-036": "Tree rhymes with bee: both end with the long-e sound (tree, bee, me, key).",
    "g1-eng-040": "The alphabet has 26 letters and starts with A. A is a vowel: A, E, I, O, U (and sometimes Y).",
    "g1-eng-044": "A describing sentence uses adjectives so you can picture it: The small dog barked.",
    "g1-eng-046": "Moon and mouse both start with /m/. Listening for the first sound helps you read and spell.",
    "g1-eng-055": "A noun names a person, place, or thing. Dog is a noun; run is a verb.",
    "g1-eng-058": "Fish has one syllable — one beat. Clap it: fish. El-e-phant has three.",
    "g1-eng-060": "Happy is a feeling word (an adjective). Sad, mad, and proud are feeling words too.",
    "g1-eng-064": "Dog has three letters: D, O, G. Count the letters, not the sounds, for this kind of question.",
    "g1-eng-067": "Truck and duck both end with the /k/ sound spelled ck.",
    "g1-eng-069": "Spaces sit between words so you can tell where one word stops and the next starts.",
    "g1-eng-070": "A question ends with a question mark: Where is my hat?",
    "g1-eng-075": "An exclamation mark (!) shows strong feeling: Wow!",
    "g1-eng-076": "Apple starts with A. We use a capital A at the start of a sentence or a name.",
    "g1-eng-078": "Small is the opposite (antonym) of big. Hot and cold are antonyms too.",
}

PREK_FACTS = {
    "prek-eng-001": "A describing sentence uses words like small or red so you can picture the thing.",
    "prek-eng-002": "Hat rhymes with cat. They sound the same at the end.",
    "prek-eng-004": "A noun is a naming word — person, place, or thing. Dog names a thing.",
    "prek-eng-005": "A verb is an action word. Jump, run, and eat are verbs.",
    "prek-eng-008": "Small is the opposite of big. Opposites are called antonyms when you get older.",
    "prek-eng-014": "A lowercase letter is the little one: a. The big one is a capital: A.",
    "prek-eng-021": "Dogs means more than one dog. We often add s to mean more than one.",
    "prek-eng-025": "The mark ! shows a big feeling, like surprise or joy.",
    "prek-eng-028": "A telling sentence ends with a little dot called a period.",
    "prek-eng-030": "Duck and truck end with the same /k/ sound.",
    "prek-eng-033": "Bee and tree rhyme — they sound the same at the end.",
    "prek-eng-035": "School is a place. Home and park are places too.",
    "prek-eng-037": "Apple starts with the letter A, the first letter of the alphabet.",
    "prek-eng-041": "A question ends with this mark: ?",
    "prek-eng-047": "We put spaces between words so they don’t allsmash together.",
    "prek-eng-051": "Mouse and moon both start with the /m/ sound. Listen for the first sound.",
    "prek-eng-052": "A is the first letter of the alphabet. The whole alphabet has 26 letters.",
    "prek-eng-060": "Happy is a feeling word. Sad and mad are feeling words too.",
    "prek-eng-067": "The word dog has three letters: D, O, and G.",
    "prek-eng-073": "Fish has one clap, or syllable. Clap once: fish.",
    "prek-eng-075": "Sun and sand start with the same /s/ sound.",
}


def strip_yes(fact: str) -> str | None:
    f = (fact or "").strip()
    m = re.match(r"^Yes!? (?:—|-)\s*(.+)$", f)
    if not m:
        return None
    rest = m.group(1).strip()
    # drop a leading short label like "Possession." if a second sentence follows
    return rest


def apply(path: Path, reps: dict, facts: dict, strip: bool = False) -> tuple[int, int, int]:
    data = json.loads(path.read_text(encoding="utf-8"))
    nr = nf = ns = 0
    for it in data:
        iid = it["id"]
        if iid in reps:
            q, opts, c, fact = reps[iid]
            it.update(question=q, options=opts, correct=c, fact=fact, type="multiple",
                      difficulty=max(2, int(it.get("difficulty") or 2)), tier="onlevel")
            nr += 1
        elif iid in facts:
            it["fact"] = facts[iid]
            nf += 1
        elif strip:
            new = strip_yes(it.get("fact") or "")
            if new and new != it.get("fact"):
                it["fact"] = new
                ns += 1
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return nr, nf, ns, len(data)


def main() -> int:
    jobs = [
        ("grade6/english.json", {}, G6_FACTS, True),
        ("grade5/english.json", {}, {}, True),
        ("grade4/english.json", {}, {}, True),
        ("grade3/english.json", G3_REP, G3_FACTS, True),
        ("grade2/english.json", G2_REP, {}, False),
        ("grade1/english.json", {}, G1_FACTS, True),
        ("prek/english.json", {}, PREK_FACTS, False),
    ]
    for rel, reps, facts, strip in jobs:
        nr, nf, ns, n = apply(ROOT / "data" / rel, reps, facts, strip)
        print(f"{rel}: replaced {nr}, facts {nf}, stripped-yes {ns}, n={n}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
