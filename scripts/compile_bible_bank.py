#!/usr/bin/env python3
"""Compile data/bible/*.json from scripts/bible_bank and check each claim.

The app cites the English Standard Version. It does not store ESV wording.
Each item's needles must appear in both the World English Bible and the KJV
at the same reference, which uses the same Protestant verse numbers as the ESV.
"""

from __future__ import annotations

import importlib
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = Path("/tmp/bible-src")
OUT = ROOT / "data" / "bible"
sys.path.insert(0, str(ROOT / "scripts"))

from bible_bank.common import LEVELS, TOPICS  # noqa: E402

TARGETS = {"kids": 151, "easy": 160, "medium": 180, "hard": 160}

ALIASES = {
    "Psalm": "Psalms",
    "Song of Songs": "Song of Solomon",
    "Canticles": "Song of Solomon",
}


def fold(text: str) -> str:
    text = unicodedata.normalize("NFKD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = text.lower().replace("'", "").replace("’", "")
    text = re.sub(r"[^a-z0-9]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def load_bible(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    books = {}
    order = []
    for book in data["books"]:
        name = book["englishName"]
        order.append(name)
        chapters = {}
        for chapter in book["chapters"]:
            chapters[int(chapter["chapter"])] = {
                int(verse["number"]): verse["text"] for verse in chapter["verses"]
            }
        books[name] = chapters
    return books, order


def book_pattern(order):
    names = sorted(set(order) | set(ALIASES), key=len, reverse=True)
    return re.compile("^(" + "|".join(re.escape(name) for name in names) + ")")


def parse_segment(segment: str, order, pattern):
    text = re.sub(r"\s+", " ", segment.strip())
    match = pattern.match(text)
    if not match:
        raise ValueError(f"unparsed reference segment: {segment!r}")
    book = ALIASES.get(match.group(1), match.group(1))
    rest = text[match.end():].strip()
    loc = re.fullmatch(r"(\d+)(?::(\d+))?(?:[–-](\d+))?", rest)
    if not loc:
        raise ValueError(f"unparsed location in {segment!r}")
    if book not in order:
        raise ValueError(f"unknown book {book}")
    chapter = int(loc.group(1))
    verse = int(loc.group(2)) if loc.group(2) else None
    end = int(loc.group(3)) if loc.group(3) else None
    return book, chapter, verse, end


def passage(bible, order, pattern, ref: str) -> str:
    chunks = []
    for segment in ref.split(";"):
        book, chapter, verse, end = parse_segment(segment, order, pattern)
        chapters = bible[book]
        if verse is None:
            last = end or chapter
            for number in range(chapter, last + 1):
                if number not in chapters:
                    raise ValueError(f"{book} {number} missing for {ref}")
                chunks.extend(chapters[number][n] for n in sorted(chapters[number]))
            continue
        if chapter not in chapters:
            raise ValueError(f"{book} {chapter} missing for {ref}")
        last = end or verse
        verses = chapters[chapter]
        for number in range(verse, last + 1):
            if number not in verses:
                raise ValueError(f"{book} {chapter}:{number} missing for {ref}")
            chunks.append(verses[number])
    return " ".join(chunks)


def apply_check(check: str, correct: str, order, bible) -> None:
    """Canon structure checks. These facts are not a single verse."""
    ot = [name for name, chapters in ((b, bible[b]) for b in order[:39])]
    if check == "books":
        if len(order) != 66 or correct != "66":
            raise ValueError("66-book canon check failed")
        return
    if check == "ot":
        if len(order[:39]) != 39 or correct != "39":
            raise ValueError("39-book Old Testament check failed")
        return
    if check == "nt":
        if len(order[39:]) != 27 or correct != "27":
            raise ValueError("27-book New Testament check failed")
        return
    if check == "first":
        if correct != order[0]:
            raise ValueError(f"first book is {order[0]}")
        return
    if check == "last":
        if correct != order[-1]:
            raise ValueError(f"last book is {order[-1]}")
        return
    if check.startswith("after:"):
        name = check.split(":", 1)[1]
        index = order.index(name)
        if index + 1 >= len(order) or correct != order[index + 1]:
            raise ValueError(f"book after {name} is not {correct}")
        return
    if check.startswith("before:"):
        name = check.split(":", 1)[1]
        index = order.index(name)
        if index == 0 or correct != order[index - 1]:
            raise ValueError(f"book before {name} is not {correct}")
        return
    if check.startswith("testament:"):
        _, name, testament = check.split(":")
        index = order.index(name)
        actual = "OT" if index < 39 else "NT"
        if actual != testament or correct != testament:
            raise ValueError(f"{name} is {actual}")
        return
    if not ot:
        raise ValueError("empty canon")
    raise ValueError(f"unknown check {check}")


def needle_hit(text: str, needle: str) -> bool:
    folded = fold(text)
    for option in needle.split("|"):
        token = fold(option)
        if token and token in folded:
            return True
    return False


def main() -> int:
    web, order = load_bible(SRC / "web.json")
    kjv, kjv_order = load_bible(SRC / "kjv.json")
    if order != kjv_order:
        print("ERROR: WEB and KJV book order differ")
        return 1
    pattern = book_pattern(order)
    modules = []
    for level in LEVELS:
        modules.append(importlib.import_module(f"bible_bank.{level}"))

    errors = []
    seen_stems = set()
    grouped = {level: [] for level in LEVELS}

    for module in modules:
        for index, item in enumerate(module.ITEMS, start=1):
            label = f"{item.get('level')} #{index} {item.get('question', '')[:60]!r}"
            try:
                level = item["level"]
                topic = item["topic"]
                if level not in LEVELS or topic not in TOPICS:
                    raise ValueError("bad level or topic")
                fact = item["fact"]
                if len(fact) < 40:
                    raise ValueError("fact shorter than 40 characters")
                needles = item.get("needles") or []
                check = item.get("check")
                if not needles and not check:
                    raise ValueError("missing needles")
                ref = (item.get("ref") or "").strip()
                canon_count = check in ("books", "ot", "nt")
                if not ref and not canon_count:
                    raise ValueError("missing reference")
                if ref:
                    web_text = passage(web, order, pattern, ref)
                    kjv_text = passage(kjv, kjv_order, pattern, ref)
                    for needle in needles:
                        if not needle_hit(web_text, needle):
                            raise ValueError(f"WEB missing {needle!r}")
                        if not needle_hit(kjv_text, needle):
                            raise ValueError(f"KJV missing {needle!r}")
                elif needles:
                    raise ValueError("needles require a reference")
                if check:
                    apply_check(check, item["correct"], order, web)
                stem = fold(item["question"])[:120]
                if stem in seen_stems:
                    raise ValueError("duplicate question stem")
                seen_stems.add(stem)
                options = [item["correct"], *item["wrongs"]]
                if len(set(options)) != 4:
                    raise ValueError("options are not 4 unique choices")
                grouped[level].append(item)
            except Exception as exc:  # noqa: BLE001 — report every bad item
                errors.append(f"{label}: {exc}")

    if errors:
        print(f"Verification failed ({len(errors)})")
        for line in errors[:80]:
            print(" ", line)
        if len(errors) > 80:
            print(f"  ... {len(errors) - 80} more")
        return 1

    OUT.mkdir(parents=True, exist_ok=True)
    compiled = []
    for level, items in grouped.items():
        counts = Counter(item["topic"] for item in items)
        topic_n = {topic: 0 for topic in TOPICS}
        payload = []
        for item in items:
            topic_n[item["topic"]] += 1
            number = topic_n[item["topic"]]
            payload.append({
                "id": f"bible-{level}-{item['topic']}-{number:03d}",
                "topic": item["topic"],
                "level": level,
                "question": item["question"],
                "type": "multiple",
                "options": [item["correct"], *item["wrongs"]],
                "correct": item["correct"],
                "fact": item["fact"],
                "ref": item["ref"],
                "difficulty": item["difficulty"],
                "tier": "onlevel",
            })
        compiled.append((level, payload, counts))
        print(f"{level}: {len(payload)} (target {TARGETS[level]}) {dict(counts)}")
    mismatches = [
        f"{level} count {len(payload)} != {TARGETS[level]}"
        for level, payload, _counts in compiled
        if len(payload) != TARGETS[level]
    ]
    if mismatches:
        for line in mismatches:
            print(f"ERROR {line}")
        return 1
    for level, payload, _counts in compiled:
        path = OUT / f"{level}.json"
        path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Compiled Bible banks")
    return 0


if __name__ == "__main__":
    sys.exit(main())
