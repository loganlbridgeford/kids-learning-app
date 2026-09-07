#!/usr/bin/env python3
"""
Surgical kid-safety pass:
  - leftover writer-label options
  - two-true-answer twins
  - Grade 6 divide-fraction facts that teach false arithmetic
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SCRIPTS = ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS))
from teaching_facts import math_fact  # noqa: E402

POS_LABELS = {
    "a noun",
    "an adjective",
    "a preposition",
    "a verb",
    "an adverb",
    "a pronoun",
    "a conjunction",
    "a contraction",
    "a fragment",
    "a run-on",
    "a comma",
    "a naming word",
    "a noun list",
    "a noun type",
}

HISTORY_FILLERS = {
    "a state capital",
    "a river",
    "a holiday meal",
    "a playground rule",
    "a local park",
    "a weather report",
    "a sports team",
    "a grocery list",
    "a classroom job",
}

ALWAYS_JUNK = {
    "odd-": "Odd",
    "3,000240": "3,240,000",
    "the student who’s won is in sixth grade for subject": "The student who’s won is in sixth grade.",
    "the student who's won is in sixth grade for subject": "The student who’s won is in sixth grade.",
}

SENTENCE_STEM = re.compile(
    r"sentence|capital|lowercase|which should be capitalized|uses capital",
    re.I,
)
POS_STEM = re.compile(
    r"\b(noun|verb|adjective|adverb|pronoun|preposition|conjunction|article|"
    r"clause|phrase|part of speech)\b",
    re.I,
)
INDEX_STEM = re.compile(r"index|table of contents|page number|find a page", re.I)

# Known dual-true pairs: drop the second, keep the first if it is correct.
DUAL_DROP = [
    # (question needle, drop this option, replacement)
    ("herbivore", "grass and stems", "Sand"),
    ("helium", "Helium balloons", "Nitrogen"),
    ("helium", "helium balloons", "Nitrogen"),
    ("gravity pulls", "Straight sideways", "In a circle"),
    ("gravity pulls", "straight sideways", "In a circle"),
    ("simile", "compares", "Gives objects human traits"),
    ("1.4 means", "14 tenths", "14 hundredths"),
    ("5² mean", "2 × 5", "5 + 2"),
    ("5^2 mean", "2 × 5", "5 + 2"),
]


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip().lower())


def unique_replace(opts: list[str], old: str, new: str, correct: str) -> list[str]:
    used = {norm(o) for o in opts if norm(o) != norm(old)}
    used.add(norm(correct))
    cand = new
    n = 2
    while norm(cand) in used:
        cand = f"{new} {n}"
        n += 1
    return [cand if o == old else o for o in opts]


def sentence_distractors(correct: str, used: set[str]) -> list[str]:
    c = correct.strip()
    pool = []
    if c and c[0].isupper():
        pool.append(c[0].lower() + c[1:])
    pool.append(c.lower())
    pool.extend(
        [
            "the dog ran home.",
            "my friend likes pizza.",
            "we went to school yesterday.",
            "i saw a red bird.",
        ]
    )
    out = []
    for p in pool:
        if norm(p) not in used and p != correct:
            out.append(p)
            used.add(norm(p))
        if len(out) >= 3:
            break
    return out


def history_replacement(question: str, used: set[str]) -> str:
    ql = question.lower()
    if any(k in ql for k in ("school", "teacher", "student", "helps")):
        pool = ["nurses", "librarians", "custodians", "counselors", "coaches"]
    elif "veteran" in ql:
        pool = ["Presidents and athletes", "class pets", "sports teams", "movie stars"]
    elif any(k in ql for k in ("july 4", "firework", "independence")):
        pool = ["Thanksgiving", "Halloween", "Labor Day", "New Year's Day"]
    elif any(k in ql for k in ("hero", "brave")):
        pool = ["a sports score", "a weather map", "a grocery list"]
    elif any(k in ql for k in ("present", "past", "future")):
        pool = ["a color", "a shape", "a number"]
    elif any(k in ql for k in ("n, s, e, w", "direction", "compass")):
        pool = ["holidays", "presidents", "oceans"]
    elif "united states is" in ql or "country" in ql:
        pool = ["a city", "a continent", "a planet"]
    elif "state is" in ql:
        pool = ["a river", "a holiday", "a sport"]
    else:
        pool = ["a sports team", "a weather report", "a grocery list", "a movie title"]
    for cand in pool:
        if norm(cand) not in used:
            return cand
    n = 1
    while True:
        cand = f"another history idea {n}"
        if norm(cand) not in used:
            return cand
        n += 1


def reading_replacement(question: str, used: set[str]) -> str:
    ql = question.lower()
    if any(k in ql for k in ("character", "who")):
        pool = ["the book's weight", "the printer's name", "the cover color"]
    elif any(k in ql for k in ("main idea", "mostly about")):
        pool = ["one tiny detail", "the cover color", "a random last word"]
    elif any(k in ql for k in ("cause", "effect")):
        pool = ["a made-up chapter title", "the cover color", "the dedication"]
    else:
        pool = [
            "the cover color",
            "the book's weight",
            "the printer's name",
            "a word from another story",
            "the library shelf number",
        ]
    for cand in pool:
        if norm(cand) not in used:
            return cand
    return "a detail from another book"


def science_replacement(question: str, opt: str, used: set[str]) -> str:
    ql = question.lower()
    ol = opt.lower()
    if "herbivore" in ql or ("eat" in ql and ol in {"metal", "gravity", "the sun"}):
        pool = ["Sand", "Plastic", "Rocks only", "Air"]
    elif "carnivore" in ql:
        pool = ["Leaves", "Grass", "Bark", "Nectar"]
    elif "helium" in ol or "gas" in ql:
        pool = ["Nitrogen", "Steam", "Sawdust"]
    elif "sideways" in ol or "gravity" in ql:
        pool = ["In a circle", "Toward the Moon only", "Away from Earth"]
    elif ol in {"gravity", "the sun", "metal"}:
        pool = ["a magnet", "dry sand", "static electricity", "moonlight"]
    else:
        pool = ["a magnet", "dry sand", "plastic toys", "empty space"]
    for cand in pool:
        if norm(cand) not in used:
            return cand
    return "a different science idea"


def is_sentence_question(q: str) -> bool:
    return bool(SENTENCE_STEM.search(q)) and not POS_STEM.search(q)


def fix_item(it: dict, subject: str) -> list[str]:
    notes: list[str] = []
    q = it.get("question") or ""
    c = str(it.get("correct") or "")
    opts = [str(o) for o in (it.get("options") or [])]
    if not opts:
        return notes

    # Exact junk fragments
    new_opts = []
    for o in opts:
        key = o.strip().lower()
        if key in ALWAYS_JUNK:
            repl = ALWAYS_JUNK[key]
            used = {norm(x) for x in new_opts} | {norm(c)}
            if norm(repl) in used:
                repl = repl + " (wrong form)"
            new_opts.append(repl)
            notes.append(f"junk:{o!r}->{repl!r}")
        else:
            new_opts.append(o)
    opts = new_opts

    # Dual-true known pairs
    ql = q.lower()
    for needle, drop, repl in DUAL_DROP:
        if needle in ql:
            lows = [o.lower() for o in opts]
            if drop.lower() in lows:
                old = opts[lows.index(drop.lower())]
                if old != c:
                    opts = unique_replace(opts, old, repl, c)
                    notes.append(f"dual:{old!r}->{repl!r}")

    # page-number twins
    lows = [o.lower() for o in opts]
    if "the page number" in lows and "a page number" in lows:
        drop = opts[lows.index("a page number")]
        if drop != c:
            opts = unique_replace(opts, drop, "the cover color", c)
            notes.append("dual:page-number-twin")

    # Helium / Helium balloons even if stem doesn't say helium
    lows = [o.lower() for o in opts]
    if "helium" in lows and "helium balloons" in lows:
        drop = opts[lows.index("helium balloons")]
        if drop != c:
            opts = unique_replace(opts, drop, "Nitrogen", c)
            notes.append("dual:helium-twin")

    # sideways twins
    lows = [o.lower() for o in opts]
    if "sideways" in lows and any(o.lower() == "straight sideways" for o in opts):
        drop = next(o for o in opts if o.lower() == "straight sideways")
        if drop != c:
            opts = unique_replace(opts, drop, "In a circle", c)
            notes.append("dual:sideways-twin")

    # plants + grass and stems on any diet item
    lows = [o.lower() for o in opts]
    if "plants" in lows and "grass and stems" in lows:
        drop = next(o for o in opts if o.lower() == "grass and stems")
        if drop != c:
            opts = unique_replace(opts, drop, "Sand", c)
            notes.append("dual:diet-twin")

    # POS labels on sentence/capitalization items
    if subject == "english" and is_sentence_question(q):
        used = {norm(o) for o in opts}
        used.add(norm(c))
        extras = sentence_distractors(c, used)
        ei = 0
        rebuilt = []
        for o in opts:
            if o != c and norm(o) in POS_LABELS:
                repl = extras[ei] if ei < len(extras) else "the dog ran home."
                ei += 1
                rebuilt.append(repl)
                notes.append(f"pos-label:{o!r}->{repl!r}")
            else:
                rebuilt.append(o)
        opts = rebuilt

    # History leftover fillers on unrelated questions
    if subject == "history":
        used = {norm(o) for o in opts}
        used.add(norm(c))
        rebuilt = []
        for o in opts:
            if o != c and norm(o) in HISTORY_FILLERS:
                # keep if the question is actually about that thing
                if norm(o) == "a state capital" and "capital" in ql:
                    rebuilt.append(o)
                    continue
                if norm(o) == "a river" and "river" in ql:
                    rebuilt.append(o)
                    continue
                repl = history_replacement(q, used)
                used.add(norm(repl))
                rebuilt.append(repl)
                notes.append(f"hist-fill:{o!r}->{repl!r}")
            else:
                rebuilt.append(o)
        opts = rebuilt

    # Reading leftover page-number labels
    if subject == "reading":
        used = {norm(o) for o in opts}
        used.add(norm(c))
        rebuilt = []
        for o in opts:
            ol = norm(o)
            leftover = ol in {
                "the page number",
                "a page number",
                "the author's middle name",
                "words have no letters",
            }
            if o != c and leftover and not INDEX_STEM.search(q):
                repl = reading_replacement(q, used)
                used.add(norm(repl))
                rebuilt.append(repl)
                notes.append(f"read-fill:{o!r}->{repl!r}")
            else:
                rebuilt.append(o)
        opts = rebuilt

    # Science leftover labels on unrelated stems
    if subject == "science":
        used = {norm(o) for o in opts}
        used.add(norm(c))
        rebuilt = []
        for o in opts:
            ol = norm(o)
            leftover = ol in {"gravity", "the sun", "metal", "helium", "helium balloons"}
            about = any(k in ql for k in (ol, "force", "star", "gas", "balloon", "metal", "sun"))
            if o != c and leftover and not about:
                repl = science_replacement(q, o, used)
                used.add(norm(repl))
                rebuilt.append(repl)
                notes.append(f"sci-fill:{o!r}->{repl!r}")
            else:
                rebuilt.append(o)
        opts = rebuilt

    # Dedup options (keep first, then refill)
    seen = set()
    cleaned = []
    for o in opts:
        key = norm(o)
        if key in seen:
            notes.append(f"dedup:{o!r}")
            continue
        seen.add(key)
        cleaned.append(o)
    if c not in cleaned:
        cleaned.append(c)
    # keep 2 for binary compares, else try for 4
    binary = bool(re.search(r"Which is (bigger|larger|smaller|greater|less):", q, re.I))
    need = 2 if binary else 4
    fillers = {
        "math": ["0", "1", "2", "10", "12", "20", "100", "50"],
        "english": ["a period", "a question mark", "a run-on sentence", "a fragment"],
        "reading": ["the cover color", "the dedication", "a random last sentence", "the printer's name"],
        "science": ["a magnet", "dry sand", "moonlight", "static electricity"],
        "history": ["a sports team", "a weather report", "a grocery list", "a movie title"],
    }.get(subject, ["another idea", "a nearby mix-up", "not this one", "a different term"])
    used = {norm(o) for o in cleaned}
    for f in fillers:
        if len(cleaned) >= need:
            break
        if norm(f) not in used and f != c:
            cleaned.append(f)
            used.add(norm(f))
    opts = cleaned

    if opts != [str(o) for o in (it.get("options") or [])]:
        it["options"] = opts
        if c not in opts:
            # should not happen
            it["options"] = opts + [c]

    # Fraction-division facts
    if subject == "math" and re.search(r"\d+/\d+\s*÷\s*\d+/\d+", q):
        mf = math_fact(q, c)
        if mf and mf != it.get("fact"):
            it["fact"] = mf
            notes.append("frac-div-fact")

    return notes


def main() -> int:
    files = 0
    items = 0
    for path in sorted(DATA.rglob("*.json")):
        subject = path.stem
        data = json.loads(path.read_text(encoding="utf-8"))
        file_n = 0
        for it in data:
            notes = fix_item(it, subject)
            if notes:
                file_n += 1
                items += 1
        if file_n:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"{path.relative_to(ROOT)}: {file_n} items")
            files += 1
    print(f"Updated {items} items in {files} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
