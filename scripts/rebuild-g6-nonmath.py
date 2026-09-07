#!/usr/bin/env python3
"""
Replace Grade 6 English/Reading/Science/History clones of Grade 5
with on-level 6th-grade banks. Keeps unique G6 stems.
"""
from __future__ import annotations

import json
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SCRIPTS = ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS))

from _g6_english_items import ITEMS as ENG  # noqa: E402
from _g6_reading_items import ITEMS as READ  # noqa: E402
from _g6_science_items import ITEMS as SCI  # noqa: E402
from _g6_history_items import ITEMS as HIST  # noqa: E402

rng = random.Random(66)

TARGETS = {
    "english": 160,
    "reading": 160,
    "science": 160,
    "history": 165,
}

BANKS = {
    "english": ENG,
    "reading": READ,
    "science": SCI,
    "history": HIST,
}


def stem(q: str) -> str:
    s = "".join(c.lower() for c in (q or "") if c.isalnum() or c.isspace())
    return " ".join(s.split())[:120]


def four(correct, wrongs) -> list[str]:
    c = str(correct)
    seen = {c.lower()}
    out = []
    for w in wrongs:
        s = str(w)
        if s and s.lower() not in seen:
            seen.add(s.lower())
            out.append(s)
        if len(out) == 3:
            break
    n = 1
    while len(out) < 3:
        s = f"nearby mix-up {n}"
        n += 1
        if s.lower() not in seen:
            seen.add(s.lower())
            out.append(s)
    choices = out + [c]
    rng.shuffle(choices)
    return choices


def pack(qid: str, row: tuple, used_stems: set[str]) -> dict | None:
    q, correct, wrongs, fact, diff = row[0], row[1], row[2], row[3], row[4]
    st = stem(q)
    if not st or st in used_stems:
        return None
    opts = four(correct, wrongs)
    if str(correct) not in opts:
        opts[0] = str(correct)
    used_stems.add(st)
    return {
        "id": qid,
        "question": q,
        "type": "multiple",
        "options": opts,
        "correct": str(correct),
        "fact": fact,
        "difficulty": int(diff) if diff in (1, 2, 3) else 2,
        "tier": "onlevel",
    }


def rebuild(subject: str) -> None:
    path = DATA / "grade6" / f"{subject}.json"
    g5 = json.loads((DATA / "grade5" / f"{subject}.json").read_text(encoding="utf-8"))
    g6 = json.loads(path.read_text(encoding="utf-8"))
    s5 = {stem(it["question"]) for it in g5}
    keepers = [it for it in g6 if stem(it["question"]) not in s5]
    used = {stem(it["question"]) for it in keepers}
    used |= s5  # never reintroduce a G5 stem
    target = TARGETS[subject]
    next_n = 1
    existing_ids = {it["id"] for it in keepers}
    out = list(keepers)
    for row in BANKS[subject]:
        if len(out) >= target:
            break
        while True:
            qid = f"g6-{subject[:4]}-n{next_n:03d}"
            next_n += 1
            if qid not in existing_ids:
                break
        item = pack(qid, row, used)
        if item:
            out.append(item)
            existing_ids.add(qid)
    if len(out) < target:
        print(f"WARN {subject}: only {len(out)}/{target} after rebuild")
    path.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"grade6/{subject}.json: kept {len(keepers)} unique + {len(out)-len(keepers)} new = {len(out)}")


def main() -> int:
    for subject in ("english", "reading", "science", "history"):
        rebuild(subject)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
