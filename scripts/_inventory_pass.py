#!/usr/bin/env python3
"""Inventory kid-safety leftovers, bank sizes, and G5/G6 overlap."""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

TARGETS = {
    "prek":    {"math": 75,  "history": 55,  "science": 75, "english": 75, "reading": 75},
    "grade1":  {"math": 90,  "history": 65,  "science": 80, "english": 80, "reading": 80},
    "grade2":  {"math": 120, "history": 90,  "science": 100, "english": 100, "reading": 100},
    "grade3":  {"math": 165, "history": 135, "science": 120, "english": 120, "reading": 120},
    "grade4":  {"math": 175, "history": 150, "science": 140, "english": 140, "reading": 140},
    "grade5":  {"math": 200, "history": 165, "science": 160, "english": 160, "reading": 160},
    "grade6":  {"math": 200, "history": 165, "science": 160, "english": 160, "reading": 160},
}

LABELISH = re.compile(
    r"^(a |an |the )?(noun|verb|adjective|adverb|preposition|pronoun|conjunction|"
    r"article|comma|period|question mark|fragment|run-on|contraction|"
    r"page number|author's middle name|state capital|river|holiday meal|"
    r"playground rule|gravity|the sun|metal|helium|helium balloons|"
    r"odd-|3,000240|a naming word|a type of fruit)$",
    re.I,
)
SLOGAN = re.compile(
    r"follows the English|follows the grammar or word rule|"
    r"because the question asks|that matches this question|"
    r"is the answer because|is the correct English choice|"
    r"is the reading answer|Connect the science|"
    r"Characters are people or animals|"
    r"the definite article|"
    r"cats is the plural of cat|"
    r"Yes — \d+\. (Division|Subtraction|Multiplication|Addition) asks",
    re.I,
)

DUAL_PAIRS = [
    ("plants", "grass and stems"),
    ("helium", "helium balloons"),
    ("sideways", "straight sideways"),
    ("compares", "compares using like or as"),
    ("they create sunlight", "make sunlight"),
    ("the page number", "a page number"),
    ("14 tenths", "1 and 4 tenths"),
]


def stem(q: str) -> str:
    s = "".join(c.lower() for c in (q or "") if c.isalnum() or c.isspace())
    return " ".join(s.split())[:120]


def main() -> None:
    print("=== BANK SIZES ===")
    short = 0
    for grade, targets in TARGETS.items():
        for subj, tgt in targets.items():
            p = DATA / grade / f"{subj}.json"
            n = len(json.loads(p.read_text())) if p.exists() else 0
            gap = tgt - n
            mark = "SHORT" if gap > 0 else "ok"
            if gap > 0:
                short += gap
            print(f"  {grade:7} {subj:8} {n:4}/{tgt:<4} {mark} {('+' + str(-gap)) if gap < 0 else (str(gap) + ' needed') if gap > 0 else ''}")
    print(f"Total short: {short}")

    print("\n=== LABELISH OPTIONS (non-correct) ===")
    labels = []
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text())
        for it in data:
            c = str(it.get("correct") or "")
            for o in it.get("options") or []:
                if str(o) == c:
                    continue
                if LABELISH.match(str(o).strip()) or str(o).strip() in {"Odd-", "3,000240", "a noun", "the page number", "a page number"}:
                    labels.append((str(path.relative_to(ROOT)), it.get("id"), it.get("question", "")[:70], o))
    print(f"count={len(labels)}")
    for row in labels[:40]:
        print(" ", row)

    print("\n=== DUAL-TRUE CANDIDATES ===")
    duals = []
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text())
        for it in data:
            opts = [str(o) for o in (it.get("options") or [])]
            lows = [o.lower().strip() for o in opts]
            for a, b in DUAL_PAIRS:
                if a in lows and b in lows:
                    duals.append((str(path.relative_to(ROOT)), it.get("id"), it.get("question", "")[:60], it.get("correct"), a, b))
            # substring twins
            for i, x in enumerate(lows):
                for j, y in enumerate(lows):
                    if i >= j:
                        continue
                    if x and y and x != y and (x in y or y in x) and min(len(x), len(y)) >= 4:
                        duals.append((str(path.relative_to(ROOT)), it.get("id"), it.get("question", "")[:60], it.get("correct"), opts[i], opts[j]))
    print(f"count={len(duals)}")
    for row in duals[:50]:
        print(" ", row)

    print("\n=== SLOGAN / WRONG-TOPIC FACTS ===")
    slogans = []
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text())
        for it in data:
            fact = it.get("fact") or ""
            if SLOGAN.search(fact):
                slogans.append((str(path.relative_to(ROOT)), it.get("id"), it.get("question", "")[:55], fact[:80]))
    print(f"count={len(slogans)}")
    by_file = Counter(r[0] for r in slogans)
    for f, n in by_file.most_common():
        print(f"  {n:3} {f}")
    print(" examples:")
    for row in slogans[:15]:
        print(" ", row)

    print("\n=== G5 vs G6 STEM OVERLAP ===")
    for subj in ("english", "reading", "science", "history", "math"):
        g5 = json.loads((DATA / "grade5" / f"{subj}.json").read_text())
        g6 = json.loads((DATA / "grade6" / f"{subj}.json").read_text())
        s5 = {stem(it["question"]) for it in g5}
        s6 = {stem(it["question"]) for it in g6}
        both = s5 & s6
        print(f"  {subj:8} g5={len(g5)} g6={len(g6)} overlap={len(both)} ({100*len(both)/max(1,len(s6)):.0f}% of g6)")

    print("\n=== FRAC DIV FACTS ===")
    for path in [DATA / "grade5" / "math.json", DATA / "grade6" / "math.json", DATA / "grade4" / "math.json"]:
        data = json.loads(path.read_text())
        for it in data:
            q = it.get("question") or ""
            if re.search(r"\d+/\d+\s*[÷/]\s*\d+/\d+", q):
                print(f"  {path.parent.name} {it.get('id')}: {q} => {it.get('correct')}")
                print(f"     {it.get('fact')}")


if __name__ == "__main__":
    main()
