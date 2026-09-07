#!/usr/bin/env python3
"""Dump every g2/g3 item compactly + automated red flags."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUT = Path("/tmp/g2-g3-dump.txt")
AUTO = Path("/tmp/g2-g3-auto.txt")

FILES = [
    DATA / "grade2" / "math.json",
    DATA / "grade2" / "reading.json",
    DATA / "grade2" / "english.json",
    DATA / "grade2" / "science.json",
    DATA / "grade2" / "history.json",
    DATA / "grade3" / "math.json",
    DATA / "grade3" / "reading.json",
    DATA / "grade3" / "english.json",
    DATA / "grade3" / "science.json",
    DATA / "grade3" / "history.json",
]

JUNK = re.compile(
    r"^(a noun|an adjective|a verb|a naming word|a type of fruit|"
    r"a single house|a country made of states|arctic as sole answer|"
    r"just rocks|letters are sentences|words are made of letters|"
    r"the page number( only)?|Odd-?|Metal|a preposition|a comma|"
    r"a question mark|a fragment|a run-on|an adverb|a pronoun|"
    r"a contraction|the title|the cover color|the book's weight|"
    r"the printer's name|the printer|the barcode|the font|"
    r"a magnet|dry sand|Candy and toys|a sports team|"
    r"a weather report|a grocery list)$",
    re.I,
)
LEFTOVER_LETTER = re.compile(r"^(t|s|C|Z|Y|I|A|An|M)$")
LEFTOVER_DIGIT = re.compile(r"^\d{1,2}$")
SILLY = re.compile(
    r"class pets?|fluffy pillows?|unicorn|superhero|"
    r"magic socks|invisible dragon|video game|"
    r"they stop earth|they make gravity|they create new sunlight|"
    r"they turn us into plants|they remove all oxygen|"
    r"they change the seasons instantly|they make water float|"
    r"they grow rocks|they turn night into day|they erase gravity|"
    r"they stop page numbers|wrong mid|wrong here|placeholder|"
    r"TODO|FIXME|lorem ipsum|set \d+|practice \d+|"
    r"tooth fairy|juice rivers?|bake pies|fly kites|"
    r"cotton candy|bake cookies|wizard|dinosaur|"
    r"books melt|covers get dusty|tax forms|"
    r"a type of dragon|lunch menu|bus route|"
    r"definitely a tree|definitely invisible|"
    r"animals may vote|robots may talk|robots voting|"
    r"candy and toys|eating rocks|burning books|"
    r"writer.?note|NOTE:|FIXME|XXX",
    re.I,
)
ARITH = re.compile(r"What is\s+(\d+)\s*([+\-−×*÷xX/])\s*(\d+)\s*\??", re.I)
WRITER = re.compile(r"writer.?note|NOTE:|FIXME|TODO|XXX|\[fill|placeholder|lorem", re.I)

def arith_expected(a, op, b):
    if op == "+":
        return a + b
    if op in ("-", "−"):
        return a - b
    if op in ("×", "*", "x", "X"):
        return a * b
    if op in ("÷", "/"):
        if b == 0 or a % b != 0:
            return None
        return a // b
    return None

lines = []
auto = []
total = 0
counts = {}

for path in FILES:
    items = json.loads(path.read_text(encoding="utf-8"))
    rel = path.relative_to(ROOT)
    counts[str(rel)] = len(items)
    lines.append(f"\n{'='*80}\nFILE {rel}  n={len(items)}\n{'='*80}")
    for it in items:
        total += 1
        qid = it.get("id", "?")
        q = (it.get("question") or "").strip()
        opts = [str(o) for o in (it.get("options") or [])]
        correct = str(it.get("correct") or it.get("answer") or "")
        fact = (it.get("fact") or it.get("funFact") or "").strip()
        lines.append(f"\n[{qid}] {q}")
        for i, o in enumerate(opts):
            mark = " <<" if o == correct else ""
            lines.append(f"  {chr(65+i)}. {o}{mark}")
        if correct not in opts:
            lines.append(f"  !! CORRECT NOT IN OPTIONS: {correct!r}")
            auto.append((str(rel), qid, "correct_missing", correct, q[:100]))
        low = [o.strip().lower() for o in opts]
        if len(low) != len(set(low)):
            auto.append((str(rel), qid, "dup_options", str(opts), q[:100]))
        for o in opts:
            if o != correct and JUNK.match(o.strip()):
                auto.append((str(rel), qid, "junk_option", o, q[:100]))
            if SILLY.search(o):
                auto.append((str(rel), qid, "silly_option", o, q[:100]))
            if o != correct and LEFTOVER_LETTER.fullmatch(o.strip()):
                auto.append((str(rel), qid, "leftover_letter", o, q[:100]))
            if o != correct and LEFTOVER_DIGIT.fullmatch(o.strip()) and "math" not in str(rel):
                auto.append((str(rel), qid, "leftover_digit", o, q[:100]))
        if SILLY.search(q):
            auto.append((str(rel), qid, "silly_q", q[:100], ""))
        if WRITER.search(q) or WRITER.search(fact) or any(WRITER.search(o) for o in opts):
            auto.append((str(rel), qid, "writer_note", fact[:80], q[:80]))
        m = ARITH.search(q)
        if m:
            a, op, b = int(m.group(1)), m.group(2), int(m.group(3))
            exp = arith_expected(a, op, b)
            if exp is not None:
                try:
                    got = int(str(correct).replace(",", "").split()[0])
                except ValueError:
                    got = None
                if got is not None and got != exp:
                    auto.append((str(rel), qid, "wrong_math_key", f"got {got} exp {exp}", q))
        for o in opts:
            if o != correct and re.fullmatch(r"[A-Z][a-z]+-?", o) and len(o) <= 8:
                auto.append((str(rel), qid, "short_label", o, q[:100]))
        lines.append(f"  FACT: {fact}")

lines.append(f"\n\n{'='*80}\nAUTO FLAGS ({len(auto)})  TOTAL ITEMS {total}\n{'='*80}")
for row in auto:
    lines.append(" | ".join(row))

OUT.write_text("\n".join(lines), encoding="utf-8")
AUTO.write_text("\n".join(" | ".join(r) for r in auto), encoding="utf-8")
print(f"Wrote {OUT} items={total} auto={len(auto)}")
print("COUNTS:")
for k, v in counts.items():
    print(f"  {k}: {v}")
print("\nAUTO FLAGS by type:")
from collections import Counter
c = Counter(r[2] for r in auto)
for k, v in c.most_common():
    print(f"  {k}: {v}")
