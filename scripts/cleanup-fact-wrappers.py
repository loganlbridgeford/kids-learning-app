#!/usr/bin/env python3
"""Replace generic wrapper facts with a sentence that names this question + answer."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

WRAPPER = re.compile(
    r"is the right answer|"
    r"explains how this part of nature works|"
    r"answers this history question|"
    r"answers this science question|"
    r"Look back at the numbers in the question|"
    r"Look at the numbers in the question|"
    r"best matches what the question is asking|"
    r"Connect the .* idea|"
    r"^Remember: [^.]+\.\s*$|"
    r"is the correct English choice|"
    r"fits the reading idea asked|"
    r"fits this science question because|"
    r"is an important idea in history and civics|"
    r"^The answer is .+ for this math question",
    re.I,
)

# Exact QA mismatches called out in the parent QA report
EXACT_FACTS = {
    ("What letter does Apple start with?", "A"):
        "Apple starts with the letter A — the first letter of the alphabet.",
    ("What does the adverb softly tell us?", "how"):
        "Softly is an adverb. It tells how something is done, not what is done.",
    ("What part of speech is the word She?", "pronoun"):
        "She is a pronoun — it takes the place of a girl’s or woman’s name.",
    ("What part of speech is softly?", "adverb"):
        "Softly is an adverb. It describes a verb, like how someone spoke.",
}


def is_wrapper(fact: str) -> bool:
    return bool(WRAPPER.search(fact or ""))


def rewrite(it: dict) -> str | None:
    q = (it.get("question") or "").strip()
    c = str(it.get("correct") or "").strip()
    fact = (it.get("fact") or "").strip()
    key = (q, c)
    if key in EXACT_FACTS:
        return EXACT_FACTS[key]
    if not is_wrapper(fact):
        return None
    short_q = q.rstrip("?")
    if not c:
        return None
    return f"{c} is the answer. {short_q}."


def main() -> int:
    n = 0
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        changed = False
        for it in data:
            new = rewrite(it)
            if new and new != (it.get("fact") or "").strip():
                it["fact"] = new
                changed = True
                n += 1
        if changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(path.relative_to(ROOT))
    print(f"Rewrote {n} wrapper/mismatch facts")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
