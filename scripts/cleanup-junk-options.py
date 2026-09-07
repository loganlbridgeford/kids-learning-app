#!/usr/bin/env python3
"""Replace leftover writer-label / recycled distractors with real wrong answers."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

JUNK = re.compile(
    r"^(a verb|a naming word|a type of fruit|a single house|"
    r"a country made of states|arctic as sole answer|just rocks|"
    r"letters are sentences|words are made of letters)$",
    re.I,
)

POOLS = {
    "english": [
        "a noun",
        "an adjective",
        "a preposition",
        "a comma",
        "a question mark",
        "a fragment",
        "a run-on",
        "an adverb",
        "a pronoun",
        "a contraction",
    ],
    "history": [
        "a state capital",
        "a river",
        "a holiday meal",
        "a playground rule",
        "the vice president",
        "a local park",
        "a weather report",
        "a sports team",
        "a grocery list",
        "a classroom job",
    ],
    "reading": [
        "the page number only",
        "the author's middle name",
        "a made-up chapter title",
        "the color of the cover",
        "a random last sentence",
        "the printer's name",
        "how many pictures there are",
        "the book's weight",
        "a word from another story",
        "the library shelf number",
    ],
    "science": [
        "only sunlight",
        "only air",
        "plastic toys",
        "empty space",
        "static electricity",
        "a shadow",
        "dry sand",
        "moonlight",
        "a magnet",
        "steam only",
    ],
    "math": [
        "0",
        "1",
        "2",
        "10",
        "100",
    ],
}

# Leftover lone digits on non-math items (mail carrier "5", flag "3")
LONE_DIGIT = re.compile(r"^\d$")


def is_junk(opt: str, subject: str, question: str, correct: str) -> bool:
    o = (opt or "").strip()
    if not o or o == correct:
        return False
    if JUNK.match(o):
        return True
    if subject != "math" and LONE_DIGIT.match(o):
        ql = (question or "").lower()
        if any(k in ql for k in ("how many", "how much", "number", "stars", "stripes", "branches")):
            return False
        return True
    return False


def pick(subject: str, used: set[str], question: str) -> str:
    ql = (question or "").lower()
    extras = []
    if subject == "history":
        if "ocean" in ql:
            extras = ["Southern Ocean", "Mediterranean Sea", "Gulf of Mexico"]
        elif "flag" in ql or "star" in ql:
            extras = ["Presidents", "Rivers", "Capitals"]
        elif "deliver" in ql or "mail" in ql:
            extras = ["astronauts", "chefs", "bus drivers"]
        elif "sick" in ql or "doctor" in ql:
            extras = ["librarians", "pilots", "chefs"]
    if subject == "science":
        if "eat" in ql or "carnivore" in ql:
            extras = ["only leaves", "only water", "only sand"]
    pool = extras + POOLS.get(subject, POOLS["english"])
    for cand in pool:
        if cand not in used and cand.lower() not in {u.lower() for u in used}:
            return cand
    n = 1
    while True:
        cand = f"another idea {n}"
        if cand not in used:
            return cand
        n += 1


def main() -> int:
    changed = 0
    files = 0
    for path in sorted(DATA.rglob("*.json")):
        subject = path.stem
        data = json.loads(path.read_text(encoding="utf-8"))
        file_n = 0
        for it in data:
            q = it.get("question") or ""
            c = str(it.get("correct") or "")
            opts = [str(o) for o in (it.get("options") or [])]
            if not opts:
                continue
            used = set(opts)
            new_opts = []
            touched = False
            for o in opts:
                if is_junk(o, subject, q, c):
                    repl = pick(subject, used | {c}, q)
                    new_opts.append(repl)
                    used.add(repl)
                    touched = True
                else:
                    new_opts.append(o)
            if touched:
                # keep unique, 4 slots if possible
                seen = set()
                cleaned = []
                for o in new_opts:
                    key = o.lower()
                    if key in seen:
                        o = pick(subject, seen | {c.lower()}, q)
                    seen.add(o.lower())
                    cleaned.append(o)
                if c not in cleaned:
                    cleaned[0] = c
                it["options"] = cleaned
                file_n += 1
        if file_n:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"{path.relative_to(ROOT)}: {file_n} items cleaned")
            files += 1
            changed += file_n
    print(f"Items cleaned: {changed}  files: {files}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
