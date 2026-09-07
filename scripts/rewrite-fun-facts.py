#!/usr/bin/env python3
"""
Replace blanket fun-fact templates with question-specific tips.
Run: python3 scripts/rewrite-fun-facts.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

BLANKET_RE = re.compile(
    r"Test each choice against the rule|"
    r"Checking with a second method|"
    r"Science is asking questions about the world|"
    r"nearby fact is a great double-check|"
    r"Addition combines amounts|"
    r"Multiplication is equal groups|"
    r"best answer fits cleanly|"
    r"History connects past choices to the world we live in|"
    r"Great readers ask: What does the text say|"
    r"Angles are measured in degrees — a right angle",
    re.I,
)

ARITH_RE = re.compile(r"What is\s+(\d+)\s*([+\-−×*÷/])\s*(\d+)\s*\??", re.I)


def strip_yes_prefix(fact: str) -> str:
    return re.sub(r"^Yes(?:\s*[—\-!]\s*|\s+)", "", fact or "", count=1, flags=re.I).strip()


def is_blanket(fact: str) -> bool:
    if not fact or len(fact.strip()) < 20:
        return True
    if BLANKET_RE.search(fact):
        return True
    # Template that only restates answer then a subject slogan
    if fact.count(".") <= 1 and re.search(
        r"History connects|Great readers ask|Science is asking|fits cleanly", fact, re.I
    ):
        return True
    return False


def math_fact(q: str, correct: str) -> str | None:
    m = ARITH_RE.search(q)
    if m:
        a, op, b = m.group(1), m.group(2), m.group(3)
        op_name = {
            "+": "adding", "-": "subtracting", "−": "subtracting",
            "×": "multiplying", "*": "multiplying",
            "÷": "dividing", "/": "dividing",
        }.get(op, "solving")
        return f"{a} {op} {b} = {correct}. Practice {op_name} carefully and double-check with the opposite operation."
    ql = q.lower()
    if "comes after" in ql:
        return f"When you count up by 1, the next number is {correct}."
    if "comes before" in ql:
        return f"When you count down by 1, the number before is {correct}."
    if "half of" in ql:
        return f"Half means divide by 2 — half of that amount is {correct}."
    if "hours in" in ql and "day" in ql:
        return f"There are {correct} hours in one full day (midnight to midnight)."
    if "minutes in" in ql and "hour" in ql:
        return f"One hour has {correct} minutes — useful for reading clocks."
    if "sides" in ql and "square" in ql:
        return f"A square has {correct} equal sides and 4 equal corners."
    if "sides" in ql and "rectangle" in ql:
        return f"A rectangle has {correct} sides — opposite sides are equal."
    if "4 equal sides" in ql or "four equal sides" in ql:
        return f"A {correct.lower()} has four sides the same length and four matching corners."
    if "value of" in ql:
        return f"Place value tells what a digit is worth — here the answer is {correct}."
    if "perimeter" in ql:
        return f"Perimeter is the distance around a shape — for this problem it is {correct}."
    if "area" in ql:
        return f"Area is the space inside a shape — here it is {correct}."
    if "stop sign" in ql or "octagon" in ql:
        return f"An octagon has {correct} sides — like a stop sign."
    return f"{correct} is the result for this problem: {q.strip().rstrip('?')}."


def science_fact(q: str, correct: str) -> str:
    ql = q.lower()
    c = correct.strip()
    tips = [
        (r"coat|winter|trap heat", f"Clothes like coats hold warm air close to your body — that is why the answer is: {c}."),
        (r"camouflage", f"Camouflage helps animals blend in — {c.lower() if c[:1].isupper() else c}."),
        (r"shadow", f"A shadow forms when light cannot pass through an object — {c}."),
        (r"sleep", f"Sleep lets your body and brain recover — {c}."),
        (r"hibernate", f"Hibernation is a long rest that saves energy in cold seasons — {c}."),
        (r"wash our hands|germs", f"Soap and water wash away germs that can make us sick — {c}."),
        (r"desert animal|light-colored", f"Light colors reflect more sunlight, so animals stay cooler — {c}."),
        (r"roots", f"Roots anchor a plant and pull in water from the soil — {c}."),
        (r"sound", f"Sound starts when something vibrates and the air carries those vibrations — {c}."),
        (r"gravity|pulls things down", f"Gravity is the pull that draws objects toward Earth — {c}."),
        (r"thermometer|temperature", f"A thermometer measures how hot or cold something is — {c}."),
        (r"oxygen|air to live", f"People and animals need oxygen from the air to live — {c}."),
        (r"rain|clouds", f"Rain is water falling from clouds — {c}."),
        (r"sun|day", f"The sun lights and warms Earth during the day — {c}."),
        (r"nocturnal|night", f"Nocturnal animals are active at night — {c}."),
        (r"density", f"Density compares mass to volume — denser things often sink in water — {c}."),
        (r"decomposer", f"Decomposers break down dead material and return nutrients to the soil — {c}."),
        (r"solid|liquid|gas|matter", f"Matter can be solid, liquid, or gas — here the answer is {c}."),
        (r"photosynthesis|sunlight|plant", f"Many plants use sunlight to make food — {c}."),
        (r"habitat", f"A habitat is where a living thing finds food, water, and shelter — {c}."),
    ]
    for rx, tip in tips:
        if re.search(rx, ql):
            return tip
    return f"Remember: {c}. Connect the science idea in the question to what you observe in the real world."


def english_fact(q: str, correct: str) -> str:
    ql = q.lower()
    c = correct.strip()
    if "article" in ql:
        return f"Use “a” before consonant sounds and “an” before vowel sounds — here: {c}."
    if "exclamation" in ql:
        return f"Exclamations show strong feeling and often end with ! — {c}."
    if "question" in ql and "sentence" in ql:
        return f"Questions ask for information and usually end with ? — {c}."
    if "antonym" in ql or "opposite" in ql:
        return f"Antonyms are opposite meanings — {c}."
    if "synonym" in ql:
        return f"Synonyms are words with similar meanings — {c}."
    if "plural" in ql:
        return f"Plurals often add -s/-es, but some words change form — {c}."
    if "capital" in ql:
        return f"Sentences and proper names start with capital letters — {c}."
    if "verb" in ql:
        return f"Verbs show actions or states of being — {c}."
    if "noun" in ql:
        return f"Nouns name people, places, or things — {c}."
    if "pronoun" in ql:
        return f"Pronouns stand in for nouns (he, she, it, they) — {c}."
    if "adjective" in ql:
        return f"Adjectives describe nouns — {c}."
    if "adverb" in ql:
        return f"Adverbs often describe how/when/where and may end in -ly — {c}."
    if "comparative" in ql or "superlative" in ql:
        return f"Comparatives/superlatives compare amounts or qualities — {c}."
    if "correct sentence" in ql or "uses “i”" in ql or 'uses "i"' in ql:
        return f"A complete sentence needs a capital start, clear subject, and end mark — {c}."
    if "rhyme" in ql:
        return f"Rhyming words share the same ending sound — {c}."
    if "alphabetical" in ql:
        return f"Alphabetical order follows A→Z — {c}."
    if "combine with" in ql or "and" in ql and "combine" in ql:
        return f"Joining words or sentences with “and” connects related ideas — {c}."
    if "subject" in ql:
        return f"The subject is who or what the sentence is about — {c}."
    return f"Language tip: the best choice is “{c}” because it follows the grammar or word rule in the question."


def history_fact(q: str, correct: str) -> str:
    ql = q.lower()
    c = correct.strip()
    tips = [
        (r"united states|u\.s\. is", f"The United States is made of states that share a national government — {c}."),
        (r"court", f"Courts help settle disagreements using laws — {c}."),
        (r"map", f"Maps show where people and events are located — that helps explain history — {c}."),
        (r"holiday|veterans|memorial", f"Holidays and memorials help communities remember important people and events — {c}."),
        (r"recycl", f"Recycling reuses materials so less trash goes to landfills — {c}."),
        (r"law|rules", f"Laws and rules help people stay safe and treat each other fairly — {c}."),
        (r"study history", f"Studying history means learning what happened before and how it shaped today — {c}."),
        (r"save money", f"Saving means keeping some money for later needs or goals — {c}."),
        (r"trade", f"People trade to get goods or services they do not make themselves — {c}."),
        (r"branch|government|federalism", f"The U.S. government divides power so no single part controls everything — {c}."),
        (r"lincoln|civil war", f"Abraham Lincoln led during the Civil War, a major fight over the nation’s future — {c}."),
        (r"pilgrim|mayflower", f"The Pilgrims sailed on the Mayflower in 1620 seeking a new home — {c}."),
        (r"washington|quarter|president", f"George Washington was the first U.S. president and appears on the quarter — {c}."),
        (r"constitution|declaration|1776", f"Key founding documents set rules and ideas for the new nation — {c}."),
        (r"citizen", f"Citizens belong to a country and have rights and responsibilities — {c}."),
        (r"latitude|geography", f"Geography (like latitude) helps explain where historical events took place — {c}."),
        (r"electoral|election|vote", f"Elections choose leaders; the Electoral College is part of choosing the U.S. president — {c}."),
        (r"mlk|rosa parks|tubman|civil rights", f"Many Americans worked for equal rights — their actions changed laws and communities — {c}."),
        (r"need|want|resource", f"Needs are required to live; resources help people meet needs and wants — {c}."),
        (r"bird|bald eagle|symbol", f"National symbols (like the bald eagle) represent the country — {c}."),
    ]
    for rx, tip in tips:
        if re.search(rx, ql):
            return tip
    return f"History fact: {c}. Link the people, place, or idea in the question to a real event or rule."


def reading_fact(q: str, correct: str) -> str:
    ql = q.lower()
    c = correct.strip()
    tips = [
        (r"fiction|nonfiction|realistic", f"Fiction is made up; nonfiction shares real information — {c}."),
        (r"character", f"A character is a person or animal in a story — {c}."),
        (r"problem|conflict", f"The problem is what goes wrong for characters and drives the story — {c}."),
        (r"infer", f"Inferring means using text clues plus what you already know — {c}."),
        (r"predict", f"Predicting is guessing what may happen next based on clues — {c}."),
        (r"simile", f"A simile compares using like or as — {c}."),
        (r"metaphor|hyperbole|personification", f"Figurative language paints a picture beyond the literal words — {c}."),
        (r"author.?s purpose|entertain|inform|persuade", f"Authors write to inform, persuade, or entertain — {c}."),
        (r"retell|summar", f"Retelling or summarizing restates the important parts in your own words — {c}."),
        (r"opinion|fact", f"Facts can be checked; opinions share feelings or beliefs — {c}."),
        (r"why do we read", f"Reading helps you learn new ideas and enjoy stories — {c}."),
        (r"ask questions", f"Asking questions while reading helps you notice details and meaning — {c}."),
        (r"repeat words|rhythm", f"Repetition can create rhythm and help young readers remember — {c}."),
        (r"letter|word", f"Letters build words; words build sentences — {c}."),
        (r"illustrator|picture", f"Illustrators create pictures that support the words — {c}."),
        (r"point of view|pov|narrator|first-person|third-person", f"Point of view is who is telling the story (I/we vs he/she/they) — {c}."),
        (r"fable|moral", f"Fables often teach a moral or lesson — {c}."),
        (r"fluency", f"Fluency is reading accurately with a natural pace and expression — {c}."),
        (r"setting", f"Setting is when and where a story happens — {c}."),
        (r"main idea|theme", f"Main idea is what the text is mostly about; theme is a bigger lesson — {c}."),
    ]
    for rx, tip in tips:
        if re.search(rx, ql):
            return tip
    return f"Reading tip: “{c}”. Use the question words and the text ideas to choose the best meaning."


def make_fact(subject: str, question: str, correct: str, old: str) -> str:
    c = str(correct or "").strip()
    q = question or ""
    if subject == "math":
        fact = math_fact(q, c)
    elif subject == "science":
        fact = science_fact(q, c)
    elif subject == "english":
        fact = english_fact(q, c)
    elif subject == "history":
        fact = history_fact(q, c)
    elif subject == "reading":
        fact = reading_fact(q, c)
    else:
        fact = f"The answer is {c}."

    # If old fact had a good specific first sentence and only the slogan was blanket, prefer new
    if not fact:
        fact = f"The answer is {c}."
    # Ensure kid-friendly length
    if len(fact) > 220:
        fact = fact[:217] + "…"
    if len(fact) < 24:
        fact = f"The answer is {c}. Think about what the question is really asking."
    return fact


def main() -> int:
    rewritten = 0
    kept = 0
    for path in sorted(DATA.rglob("*.json")):
        subject = path.stem
        data = json.loads(path.read_text(encoding="utf-8"))
        changed = False
        for it in data:
            old = (it.get("fact") or "").strip()
            if not is_blanket(old):
                kept += 1
                continue
            new = make_fact(subject, it.get("question") or "", it.get("correct") or "", old)
            if new != old:
                it["fact"] = new
                rewritten += 1
                changed = True
        if changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"updated {path.relative_to(ROOT)}")
    print(f"Rewrote {rewritten} facts; kept {kept} already-specific facts")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
