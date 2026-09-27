#!/usr/bin/env python3
"""Tag school questions with one category. Prints a count table.

Reading is one bucket (no picker). Kindergarten–2nd math is tagged for review
but the app does not show a math category screen before 3rd grade.
"""

from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "data"
GRADES = ["prek", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]
SUBJECTS = ["math", "science", "history", "reading", "english"]

EARLY = {"prek", "grade1"}


def text_of(item: dict) -> str:
    return f"{item.get('question', '')} {item.get('fact', '')}"


def math_category(item: dict) -> str:
    q = item.get("question", "")
    blob = text_of(item)
    # The asked operation wins over a fact that mentions another operation.
    if re.search(r"÷|divided|division|quotient|shared equally|split equally", q, re.I):
        return "division"
    if re.search(r"×|✕|\btimes\b|multipl|product of", q, re.I):
        return "multiplication"
    if re.search(r"\b\d+\s*x\s*\d+\b", q, re.I) and "place" not in q.lower():
        return "multiplication"
    if re.search(r"(?<![\w])-(?![\w])|minus|subtract|difference|take away|how many (are )?left|fewer", q, re.I):
        return "subtraction"
    if re.search(r"\+|plus|sum|add\b|added|altogether|in all", q, re.I):
        return "addition"
    # Fall back to the whole item if the stem is a story problem.
    if re.search(r"÷|divided|quotient", blob, re.I):
        return "division"
    if re.search(r"×|\btimes\b|multipl", blob, re.I):
        return "multiplication"
    if re.search(r"\bminus\b|subtract|difference", blob, re.I):
        return "subtraction"
    if re.search(r"\+|plus|\bsum\b|\badd\b", blob, re.I):
        return "addition"
    return "number"


def english_category(item: dict) -> str:
    q = item.get("question", "")
    blob = text_of(item)
    if re.search(r"spell|spelling|which spelling|correctly spelled", q, re.I):
        return "spelling"
    if re.search(r"\b(noun|verb|pronoun|adjective|adverb|conjunction|preposition)\b", q, re.I):
        return "parts"
    # Capitals and punctuation are too thin for their own card, so they sit with sentences.
    if re.search(
        r"comma|apostrophe|quotation|exclamation mark|question mark|period at|punctuation|capitaliz|capital letter",
        q,
        re.I,
    ):
        return "sentences"
    if re.search(r"fragment|complete sentence|subject and predicate|run-on|word order|which sentence", q, re.I):
        return "sentences"
    if re.search(r"rhyme|syllable|antonym|synonym|opposite|prefix|suffix|compound word|contraction", q, re.I):
        return "words"
    if re.search(r"\b(noun|verb|pronoun|adjective|adverb)\b", blob, re.I):
        return "parts"
    if re.search(r"sentence|fragment|capital", blob, re.I):
        return "sentences"
    return "words"


def science_category(item: dict) -> str:
    blob = text_of(item).lower()
    earth = r"weather|season|cloud|rock|soil|planet|moon|sun|star|orbit|day and night|earth|volcano|ocean|water cycle|fossil|continent"
    matter = r"light|sound|force|magnet|energy|solid|liquid|gas|matter|friction|machine|electric|heat|shadow|reflect"
    living = r"animal|plant|mammal|insect|bird|fish|habitat|body|heart|bone|seed|leaf|food chain|life cycle|organ"
    scores = {
        "earth": len(re.findall(earth, blob)),
        "matter": len(re.findall(matter, blob)),
        "living": len(re.findall(living, blob)),
    }
    best = max(scores, key=scores.get)
    if scores[best] == 0:
        return "living"
    return best


def social_category(grade: str, item: dict) -> str:
    blob = text_of(item).lower()
    geo = bool(re.search(r"\bmap\b|continent|ocean|equator|latitude|longitude|hemisphere|compass rose|capital of|geography|which country is", blob))
    us_story = bool(re.search(
        r"lincoln|washington|jefferson|franklin|tubman|parks|colony|colonist|revolution|civil war|pioneer|"
        r"declaration|constitution|statue of liberty|immigrant|invention|boston|philadelphia|war for independence|"
        r"lewis and clark|underground railroad|slavery|thirteen colonies|founding|federalist",
        blob,
    ))
    civic = bool(re.search(r"government|president|congress|vote|law|citizen|branch|tax|mayor|judge|democracy|rights|constitution", blob))
    us = us_story or bool(re.search(r"america|united states|u\.s\.|thanksgiving|veterans|pledge of allegiance|fifty states", blob))
    world = bool(re.search(r"egypt|greece|rome|china|africa|europe|mesopotamia|nile|pharaoh|ancient|britain|france|kenya|israel|india|japan|mexico|peru|united nations", blob))
    holiday = bool(re.search(r"holiday|christmas|thanksgiving|veterans|memorial day|independence day|flag|pledge", blob))
    if grade in EARLY:
        if geo and not holiday:
            return "maps"
        if holiday:
            return "holidays"
        return "community"
    if us_story:
        return "us"
    if geo and not us_story:
        return "geography"
    if world and not us:
        return "world"
    if civic and not us_story:
        return "civics"
    if us:
        return "us"
    if world:
        return "world"
    if civic:
        return "civics"
    return "civics"


def tag_item(grade: str, subject: str, item: dict) -> str:
    if subject == "math":
        return math_category(item)
    if subject == "english":
        return english_category(item)
    if subject == "science":
        return science_category(item)
    if subject == "history":
        return social_category(grade, item)
    return "mixed"


def main() -> None:
    for grade in GRADES:
        for subject in SUBJECTS:
            path = ROOT / grade / f"{subject}.json"
            items = json.loads(path.read_text(encoding="utf-8"))
            for item in items:
                item["category"] = tag_item(grade, subject, item)
            path.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            counts = Counter(item["category"] for item in items)
            print(f"{grade}/{subject}\t{len(items)}\t" + ", ".join(f"{k}:{v}" for k, v in sorted(counts.items())))


if __name__ == "__main__":
    main()
