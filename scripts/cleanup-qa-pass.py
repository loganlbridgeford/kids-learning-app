#!/usr/bin/env python3
"""First QA content pass: leftover writer notes, broken stems, two-right answers."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

JUNK_OPTION = re.compile(
    r"near-miss students often choose|"
    r"^Not quite$|^Something else$|^A different answer$|"
    r"a rule that applies in another sentence type|"
    r"informal option presented as best academic|"
    r"if all students meant|"
    r"^A comma\.?$|"
    r"^Cover art$",
    re.I,
)

STEM_FIXES = {
    "What is a fairy tale often have?": "What does a fairy tale often have?",
    "What is a fable often teach?": "What does a fable often teach?",
    "What is the life cycle of a frog start as?": "What does the life cycle of a frog start as?",
}

ORPHAN_PREFIX = "In that same sentence, the effect is"

# Plausible kid-safe fillers when a junk option is removed and we still need 4 choices.
FILLERS = {
    "math": ["0", "1", "2", "10", "12", "20", "100"],
    "english": ["a verb", "a noun", "a period", "a question mark"],
    "reading": ["the title", "the author", "the last page", "the pictures only"],
    "science": ["gravity", "the sun", "water", "soil"],
    "history": ["a holiday", "a map", "a president", "a law"],
}

TWO_RIGHT = [
    # (question fragment, keep_correct, drop_option)
    ("country of states", None, "A country made of states"),
    ("country made of states", None, "A country of states"),
]


def subject_of(path: Path) -> str:
    return path.stem


def is_junk(opt: str) -> bool:
    s = str(opt).strip()
    return bool(JUNK_OPTION.search(s))


def fill_options(opts: list[str], correct: str, subject: str) -> list[str]:
    seen = {str(o).strip().lower() for o in opts}
    seen.add(str(correct).strip().lower())
    pool = FILLERS.get(subject, FILLERS["reading"])
    out = list(opts)
    for cand in pool:
        if len(out) >= 4:
            break
        if cand.lower() in seen or cand == correct:
            continue
        out.append(cand)
        seen.add(cand.lower())
    return out


def fix_item(it: dict, subject: str) -> list[str]:
    notes = []
    q = it.get("question") or ""
    for old, new in STEM_FIXES.items():
        if old in q:
            it["question"] = q.replace(old, new)
            notes.append(f"stem:{old[:30]}")
            q = it["question"]

    if ORPHAN_PREFIX.lower() in q.lower():
        it["question"] = "What is an effect in a cause-and-effect sentence?"
        notes.append("orphan-stem")

    opts = [str(o) for o in (it.get("options") or [])]
    correct = str(it.get("correct") or "")
    cleaned = [o for o in opts if not is_junk(o)]
    if len(cleaned) != len(opts):
        notes.append("junk-options")
        # never drop the keyed answer
        if correct and correct not in cleaned and correct in opts:
            cleaned.append(correct)
        # drop a duplicate “two right answers” pair
        low = [c.lower() for c in cleaned]
        if "a country of states" in low and "a country made of states" in low:
            cleaned = [c for c in cleaned if c.lower() != "a country made of states"]
            if it.get("correct", "").lower() == "a country made of states":
                it["correct"] = "A country of states"
            notes.append("two-right-country")
        cleaned = fill_options(cleaned, it.get("correct") or correct, subject)
        it["options"] = cleaned

    # Duplicate capitalization pair
    if "we Play Outside" in opts and "we play outside" in opts:
        it["options"] = [o for o in (it.get("options") or []) if o != "we play outside"]
        if it.get("correct") == "we play outside":
            it["correct"] = "we Play Outside"
        notes.append("two-right-caps")

    return notes


def main() -> int:
    changed = 0
    note_count = 0
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        file_notes = []
        for it in data:
            notes = fix_item(it, subject_of(path))
            if notes:
                file_notes.extend(notes)
        if file_notes:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            changed += 1
            note_count += len(file_notes)
            print(f"{path.relative_to(ROOT)}  {len(file_notes)} fixes")
    print(f"Updated {changed} files, {note_count} item-level fixes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
