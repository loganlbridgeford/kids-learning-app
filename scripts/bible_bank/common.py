"""Shared helpers for Bible Trivia question lists."""

from __future__ import annotations

TOPICS = (
    "books",
    "characters",
    "parables",
    "kings",
    "timeline",
    "prophets",
    "jesus",
    "general",
)

LEVELS = ("kids", "easy", "medium", "hard")


def q(level, topic, difficulty, question, correct, wrongs, fact, ref, needles, check=None):
    """One trivia item.

    wrongs: exactly 3 false choices.
    needles: words or phrases that must appear in both the World English Bible
    and the KJV at `ref` (same Protestant verse numbers as the ESV). Use
    "forty|40" when either form is enough. The shipped fact is a paraphrase,
    not an ESV quotation.
    """
    if level not in LEVELS:
        raise ValueError(level)
    if topic not in TOPICS:
        raise ValueError(topic)
    if difficulty not in (1, 2, 3):
        raise ValueError(difficulty)
    if not isinstance(wrongs, (list, tuple)) or len(wrongs) != 3:
        raise ValueError(f"need 3 wrongs for {question!r}")
    if correct in wrongs:
        raise ValueError(f"correct duplicated in wrongs: {question!r}")
    if len({correct, *wrongs}) != 4:
        raise ValueError(f"options not unique: {question!r}")
    if not needles and not check:
        raise ValueError(f"need needles or a canon check: {question!r}")
    return {
        "level": level,
        "topic": topic,
        "difficulty": int(difficulty),
        "question": question.strip(),
        "correct": correct,
        "wrongs": list(wrongs),
        "fact": fact.strip(),
        "ref": ref.strip(),
        "needles": list(needles or []),
        "check": check,
    }


def rows(level, block):
    """Parse pipe-separated lines. Use / inside a needle for alternatives."""
    items = []
    for line in block.strip().splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split("|")
        if len(parts) == 10:
            parts.append("")
        if len(parts) != 11:
            raise ValueError(f"expected 11 fields, got {len(parts)}: {line[:80]}")
        topic, diff, question, correct, w1, w2, w3, fact, ref, needles, check = parts
        items.append(q(
            level, topic, int(diff), question, correct, [w1, w2, w3], fact, ref,
            [n.replace("/", "|") for n in needles.split(";") if n],
            check or None,
        ))
    return items
