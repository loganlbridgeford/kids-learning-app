#!/usr/bin/env python3
"""
Remove preschool / early-K items from grades 3–6.

Keeps a little 2→3 review (two-digit math, hours/minutes in grade 3,
grade-2 reading skills). Does not leave “baby dog / hold a book / 3+2”
in third grade and up.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
UPPER = ("grade3", "grade4", "grade5", "grade6")

# Always too young for grade 3+
ALWAYS = re.compile(
    r"baby dog|"
    r"says [“\"']moo|"
    r"how do you hold a book|"
    r"which animal hops and has long ears|"
    r"which animal swims and has fins|"
    r"which animal lives in a shell|"
    r"which animal has a long trunk|"
    r"which animal says|"
    r"what do we call a baby|"
    r"what do fish live in|"
    r"who delivers letters|"
    r"who helps kids learn|"
    r"who teaches kids|"
    r"who helps when you are sick|"
    r"who can be a community helper|"
    r"first letter of the alphabet|"
    r"what letter does|"
    r"how many letters are in the word|"
    r"which word starts like|"
    r"which word has the same beginning sound|"
    r"which word ends with the same sound|"
    r"rhymes with [“\"'](cat|bee|hat)|"
    r"which word rhymes with|"
    r"pick the word that means [“\"']more than one[”\"'] dog|"
    r"which word is a feeling word|"
    r"which word has one syllable|"
    r"which word is opposite of [“\"']big|"
    r"which word is a naming word|"
    r"which word is an action word|"
    r"choose the best describing sentence|"
    r"what do spaces do in a sentence|"
    r"what do we put at the end of a telling sentence|"
    r"which mark shows strong feeling|"
    r"which way do we read|"
    r"comes first when reading a page|"
    r"where is the title of a book|"
    r"what is a cover for|"
    r"what do pictures in a story help|"
    r"which is a good reading friend skill|"
    r"how do you hold a book|"
    r"lowercase letter|"
    r"which is a place\?|"
    r"is ice hot or cold|"
    r"is a rock a living thing|"
    r"what do you wear to stay dry|"
    r"what grows on trees and can be red|"
    r"where does milk often come from|"
    r"what do we call frozen rain|"
    r"what do bees make|"
    r"what do we use our eyes for|"
    r"which sense do you use with your nose|"
    r"which sense helps you feel|"
    r"what comes out at night and looks bright|"
    r"which planet do we live on|"
    r"^which is a plant\b|"
    r"which animal is an insect|"
    r"which animal is a mammal|"
    r"what do birds use to fly|"
    r"what do caterpillars turn into|"
    r"how many legs do insects|"
    r"what do we call animals that are active at night|"
    r"why do we wash our hands|"
    r"why do we need sleep|"
    r"what do we breathe\?|"
    r"^earth is…|"
    r"who is on the quarter|"
    r"who is on the penny|"
    r"national bird\?|"
    r"^a holiday is|"
    r"^holiday is…|"
    r"what number comes (after|before) -?\d+\b|"
    r"what do we call the person who draws|"
    r"which book is make-believe|"
    r"which book is more likely real|"
    r"what is the beginning of a story|"
    r"what is a library for|"
    r"what should you do if you don’t know a word|"
    r"what does “retell” mean|"
    r"what do page numbers help|"
    r"what are two common reasons people read|"
    r"what is the difference between letters and words",
    re.I,
)

# K–1 arithmetic leftover
ONES_ADD = re.compile(r"^What is\s+[1-9]\s*\+\s*[1-9]\s*\??$", re.I)
TIME_K = re.compile(r"How many (hours in 1 day|minutes in 1 hour)", re.I)
ONES_TINY_MUL = re.compile(r"^What is\s+[1-5]\s*[×x*]\s*[1-5]\s*\??$", re.I)

# Grade 4+ also drop leftover grade-1 sentence punctuation drills
G4_PLUS = re.compile(
    r"what do we put at the end of a question|"
    r"which comes first when reading a page|"
    r"what is the difference between letters and words|"
    r"what are two common reasons people read",
    re.I,
)


def should_pull(grade: str, subject: str, question: str) -> bool:
    q = question or ""
    if ALWAYS.search(q):
        # Don't yank grade-6 unit-rate apple problems
        if subject == "math" and re.search(r"cost|ratio|percent|\$", q, re.I):
            return False
        return True
    if subject == "math" and ONES_ADD.search(q.strip()):
        return True
    if subject == "math" and TIME_K.search(q):
        # Grade 3 may keep clock facts as 2→3 blend
        return grade != "grade3"
    if grade in ("grade4", "grade5", "grade6") and subject == "math" and ONES_TINY_MUL.search(q.strip()):
        return True
    if grade in ("grade4", "grade5", "grade6") and G4_PLUS.search(q):
        return True
    return False


def main() -> int:
    total_rm = 0
    for grade in UPPER:
        for subject in ("math", "reading", "english", "science", "history"):
            path = DATA / grade / f"{subject}.json"
            data = json.loads(path.read_text(encoding="utf-8"))
            keep = []
            removed = []
            for it in data:
                if should_pull(grade, subject, it.get("question") or ""):
                    removed.append(it.get("question"))
                else:
                    keep.append(it)
            if removed:
                path.write_text(json.dumps(keep, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
                print(f"{grade}/{subject}: removed {len(removed)}  kept {len(keep)}")
                for q in removed[:6]:
                    print(f"    - {q}")
                if len(removed) > 6:
                    print(f"    … +{len(removed) - 6} more")
                total_rm += len(removed)
    print("=" * 50)
    print(f"Removed {total_rm} preschool/K items from grades 3–6")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
