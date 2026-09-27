#!/usr/bin/env python3
"""
Content quality checks for Learning Quest question banks.
Run from project root:  python3 scripts/lint-content.py

Exit code 1 if any hard errors (bad correct answer, empty banks, Set labels).
Warnings printed for soft issues (short facts, lame distractors).
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SCRIPTS = ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS))
from answer_facts import is_generic_fact  # noqa: E402

SET_RE = re.compile(r"\(\s*set\s*\d+\s*\)|\(\s*practice\s*\d+\s*\)", re.I)
LAME_RE = re.compile(r"\b(only|always|forever|never)\b", re.I)
LABEL_FACT = re.compile(
    r"^(civics|figurative|strategy|genre|geography|structure|diet|econ|"
    r"literary|purpose|pov|affixes|ownership|location|clarity|helpers|period)\.?$",
    re.I,
)
# Generator placeholder phrases that must never appear as kid-facing choices
ARTIFACT_RE = re.compile(
    r"nearby calculation error|off-by-one mistake|inverse operation result|"
    r"place-value mix-up|nearby concept that is not the best fit|"
    r"incomplete scientific description|true statement that answers a different|"
    r"result mistaken for a cause|related science term from another unit|"
    r"common mix-up with a similar|familiar word used in the wrong context|"
    r"neighboring concept on the same unit|another grade-level topic|"
    r"partial answer missing|is already fixed",
    re.I,
)
ARITH_RE = re.compile(r"What is\s+(\d+)(?!/)\s*([+\-−×*÷])\s*(\d+)(?!/)\s*\??", re.I)
# Legitimate uses of phrases that look like artifacts
ARTIFACT_ALLOW = {
    "next-best option you give up",
    "an incomplete sentence",
}
# Generator QA labels and placeholder distractors that must never appear as kid-facing choices
SILLY_OPTION_RE = re.compile(
    r"\bwrong mid\b|\bwrong here\b|\bwrong\b$|that is not a|inverted wrong",
    re.I,
)
HEAT_MISUSE = "They trap heat near our bodies"
JUNK_OPTION_PHRASES = [
    "They stop Earth from spinning",
    "They make gravity stronger",
    "They create new sunlight",
    "They turn us into plants",
    "They remove all oxygen",
    "They change the seasons instantly",
    "They make water float upward",
    "They grow rocks into trees",
    "They turn night into day",
    "They erase gravity completely",
    "They stop page numbers",
]
WEAK_FACT_RE = re.compile(
    r"Connect the science idea to what you observe|"
    r"Connect the .* idea|"
    r"^Remember: [^.]+\.\s*$|"
    r"Language tip: the best choice|"
    r"^Reading tip:|^History fact:|"
    r"Yes — \d+\. (Division|Subtraction|Multiplication|Addition) asks|"
    r"is the best answer because it matches how this part of nature works|"
    r"fits this science question because it describes|"
    r"is an important idea in history and civics|"
    r"fits because it matches the meaning or structure described|"
    r"is correct because it follows the grammar or word rule|"
    r"best matches what the question is asking|"
    r"Look at the numbers in the question and check your work|"
    r"^The answer is \d+ for this math question\.?$|"
    r"is the correct English choice for this grammar or vocabulary question|"
    r"answers this science question about|"
    r"answers this history question about people, places, rules, or events|"
    r"fits the reading idea asked|"
    r"is the answer because it matches the people|"
    r"is the right answer — it explains how this part of nature works|"
    r"is the community helper or historical figure|"
    r"is the correct English choice\.|"
    r"is the reading answer\. Use the words|"
    r"The answer is .+ for this math question|"
    r"because the question asks about|"
    r"that matches this question",
    re.I | re.M,
)
GENERIC_MATH_FACT_RE = re.compile(
    r"Yes — \d+\. (Division|Subtraction|Multiplication|Addition) asks",
    re.I,
)
BIBLE_BOOKS = [
    "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges",
    "Ruth", "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles",
    "Ezra", "Nehemiah", "Esther", "Job", "Psalms", "Psalm", "Proverbs", "Ecclesiastes",
    "Song of Solomon", "Song of Songs", "Isaiah", "Jeremiah", "Lamentations", "Ezekiel",
    "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk",
    "Zephaniah", "Haggai", "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John",
    "Acts", "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians",
    "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians", "1 Timothy",
    "2 Timothy", "Titus", "Philemon", "Hebrews", "James", "1 Peter", "2 Peter",
    "1 John", "2 John", "3 John", "Jude", "Revelation",
]
BIBLE_BOOK_RE = re.compile(
    "^(" + "|".join(re.escape(name) for name in sorted(BIBLE_BOOKS, key=len, reverse=True)) + ")"
    r" \d+(?::\d+(?:[–-]\d+)?)?(?:[–-]\d+)?$"
)
BIBLE_TOPICS = {
    "books", "characters", "parables", "kings", "timeline", "prophets", "jesus", "general",
}
BIBLE_LEVELS = {"kids", "easy", "medium", "hard"}
BIGGER_BINARY_RE = re.compile(
    r"Which is (bigger|larger|smaller|greater|less):\s*-?\d+\s+or\s*-?\d+\s*\?",
    re.I,
)


def stem(q: str) -> str:
    q = SET_RE.sub(" ", q)
    s = "".join(c.lower() for c in q if c.isalnum() or c.isspace())
    return " ".join(s.split())[:120]


def arith_expected(a: int, op: str, b: int):
    if op == "+":
        return a + b
    if op in ("-", "−"):
        return a - b
    if op in ("×", "*"):
        return a * b
    if op in ("÷", "/"):
        if b == 0 or a % b != 0:
            return None
        return a // b
    return None


def main() -> int:
    errors = 0
    warnings = 0
    files = 0
    questions = 0

    print("Learning Quest content lint")
    print("=" * 60)

    for path in sorted(DATA.rglob("*.json")):
        files += 1
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except Exception as e:
            print(f"ERROR {path.relative_to(ROOT)}: invalid JSON ({e})")
            errors += 1
            continue

        if not isinstance(data, list) or len(data) == 0:
            print(f"ERROR {path.relative_to(ROOT)}: empty or not a list")
            errors += 1
            continue

        rel = path.relative_to(ROOT)
        subject = path.stem
        stems = []
        for i, it in enumerate(data):
            questions += 1
            qid = it.get("id", f"index-{i}")
            qtext = it.get("question") or ""
            opts = it.get("options") or []
            correct = it.get("correct")
            fact = (it.get("fact") or "").strip()

            if not qtext.strip():
                print(f"ERROR {rel} {qid}: empty question")
                errors += 1
            if SET_RE.search(qtext):
                print(f"ERROR {rel} {qid}: Set/practice label in question")
                errors += 1
            if correct not in opts:
                print(f"ERROR {rel} {qid}: correct not in options")
                errors += 1
            if len(opts) != len(set(str(o) for o in opts)):
                print(f"ERROR {rel} {qid}: duplicate options")
                errors += 1
            if len(opts) < 2:
                print(f"ERROR {rel} {qid}: fewer than 2 options")
                errors += 1

            for o in opts:
                s = str(o).strip()
                if s.lower() in ARTIFACT_ALLOW:
                    continue
                if ARTIFACT_RE.search(s):
                    print(f"ERROR {rel} {qid}: generator artifact option {s!r}")
                    errors += 1
                    break
                if SILLY_OPTION_RE.search(s):
                    print(f"ERROR {rel} {qid}: silly/redundant option {s!r}")
                    errors += 1
                    break

            if HEAT_MISUSE in opts and correct != HEAT_MISUSE:
                print(f"ERROR {rel} {qid}: misused coat-heat distractor on unrelated question")
                errors += 1

            for junk in JUNK_OPTION_PHRASES:
                if junk in opts:
                    print(f"ERROR {rel} {qid}: junk distractor {junk!r}")
                    errors += 1
                    break

            if BIGGER_BINARY_RE.search(qtext) and len(opts) != 2:
                print(f"ERROR {rel} {qid}: binary compare question must have exactly 2 options")
                errors += 1

            if not fact:
                print(f"ERROR {rel} {qid}: missing fun fact")
                errors += 1
            elif WEAK_FACT_RE.search(fact) or is_generic_fact(fact):
                print(f"ERROR {rel} {qid}: weak/generic fun fact")
                errors += 1
            elif len(fact) < 30:
                print(f"WARN  {rel} {qid}: short fun fact ({len(fact)} chars)")
                warnings += 1

            # Pure arithmetic must have numeric options and a correct value
            m = ARITH_RE.search(qtext)
            if m and subject == "math":
                a, op, b = int(m.group(1)), m.group(2), int(m.group(3))
                exp = arith_expected(a, op, b)
                if exp is not None and str(correct).strip() != str(exp):
                    print(f"ERROR {rel} {qid}: wrong correct {correct!r}, expected {exp}")
                    errors += 1
                non_num = [o for o in opts if re.search(r"[A-Za-z]", str(o))]
                if non_num:
                    print(f"ERROR {rel} {qid}: non-numeric math option {non_num[0]!r}")
                    errors += 1
                if fact and str(a) not in fact and str(b) not in fact and str(correct) not in fact:
                    if GENERIC_MATH_FACT_RE.search(fact) or ARITH_RE.search(qtext):
                        print(f"ERROR {rel} {qid}: math fact missing operands/result")
                        errors += 1

            if "bible" in path.parts:
                if it.get("level") != subject:
                    print(f"ERROR {rel} {qid}: level {it.get('level')!r} does not match {subject}")
                    errors += 1
                if it.get("topic") not in BIBLE_TOPICS:
                    print(f"ERROR {rel} {qid}: bad topic {it.get('topic')!r}")
                    errors += 1
                if len(opts) != 4:
                    print(f"ERROR {rel} {qid}: Bible items need 4 options")
                    errors += 1
                ref = (it.get("ref") or "").strip()
                canon_count = re.match(r"^How many books are in\b", qtext)
                if not ref and not canon_count:
                    print(f"ERROR {rel} {qid}: missing ESV reference")
                    errors += 1
                elif ref:
                    for segment in re.split(r"\s*;\s*", ref):
                        if not BIBLE_BOOK_RE.match(segment.strip()):
                            print(f"ERROR {rel} {qid}: bad reference {segment!r}")
                            errors += 1
                            break
                if re.search(r"\b(ESV|NIV|KJV|NLT|NASB)\b", f"{qtext} {fact}"):
                    print(f"ERROR {rel} {qid}: translation name inside question or fact")
                    errors += 1

            stems.append(stem(qtext))

            if LABEL_FACT.match(fact):
                print(f"WARN  {rel} {qid}: label-like fun fact {fact!r}")
                warnings += 1
            for o in opts:
                if o != correct and LAME_RE.search(str(o)):
                    print(f"WARN  {rel} {qid}: lame distractor {o!r}")
                    warnings += 1
                    break

        c = Counter(stems)
        dups = [s for s, n in c.items() if n > 1 and s]
        if dups:
            print(f"ERROR {rel}: {len(dups)} duplicate stem(s) e.g. {dups[0]!r}")
            errors += len(dups)

    print("=" * 60)
    print(f"Files: {files}  Questions: {questions}")
    print(f"Errors: {errors}  Warnings: {warnings}")
    if errors:
        print("FAILED")
        return 1
    print("PASSED (warnings are non-blocking)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
