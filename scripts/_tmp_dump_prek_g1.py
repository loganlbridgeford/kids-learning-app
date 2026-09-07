#!/usr/bin/env python3
"""Dump every prek/g1 item compactly + automated red flags."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUT = Path("/tmp/prek-g1-dump.txt")

FILES = [
    DATA / "prek" / "math.json",
    DATA / "prek" / "reading.json",
    DATA / "prek" / "english.json",
    DATA / "prek" / "science.json",
    DATA / "prek" / "history.json",
    DATA / "grade1" / "math.json",
    DATA / "grade1" / "reading.json",
    DATA / "grade1" / "english.json",
    DATA / "grade1" / "science.json",
    DATA / "grade1" / "history.json",
]

JUNK = re.compile(
    r"^(a noun|an adjective|a verb|a naming word|a type of fruit|"
    r"a single house|a country made of states|arctic as sole answer|"
    r"just rocks|letters are sentences|words are made of letters|"
    r"the page number( only)?|Odd-?|Metal|a preposition|a comma|"
    r"a question mark|a fragment|a run-on|an adverb|a pronoun|"
    r"a contraction)$",
    re.I,
)
SILLY = re.compile(
    r"class pets?|fluffy pillows?|pizza|unicorn|superhero|"
    r"magic|invisible dragon|chocolate|candy|video game|"
    r"they stop earth|they make gravity|they create new sunlight|"
    r"they turn us into plants|they remove all oxygen|"
    r"they change the seasons instantly|they make water float|"
    r"they grow rocks|they turn night into day|they erase gravity|"
    r"they stop page numbers|wrong mid|wrong here|placeholder|"
    r"TODO|FIXME|lorem ipsum|set \d+|practice \d+",
    re.I,
)
ARITH = re.compile(r"What is\s+(\d+)\s*([+\-−×*÷xX])\s*(\d+)\s*\??", re.I)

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

for path in FILES:
    items = json.loads(path.read_text(encoding="utf-8"))
    rel = path.relative_to(ROOT)
    lines.append(f"\n{'='*80}\nFILE {rel}  n={len(items)}\n{'='*80}")
    for it in items:
        total += 1
        qid = it.get("id", "?")
        q = (it.get("question") or "").strip()
        opts = [str(o) for o in (it.get("options") or [])]
        correct = str(it.get("correct") or "")
        fact = (it.get("fact") or "").strip()
        lines.append(f"\n[{qid}] {q}")
        for i, o in enumerate(opts):
            mark = " <<" if o == correct else ""
            lines.append(f"  {chr(65+i)}. {o}{mark}")
        if correct not in opts:
            lines.append(f"  !! CORRECT NOT IN OPTIONS: {correct!r}")
            auto.append((str(rel), qid, "correct_missing", correct, q[:80]))
        # dup options
        low = [o.strip().lower() for o in opts]
        if len(low) != len(set(low)):
            auto.append((str(rel), qid, "dup_options", str(opts), q[:80]))
        for o in opts:
            if o != correct and JUNK.match(o.strip()):
                auto.append((str(rel), qid, "junk_option", o, q[:80]))
            if SILLY.search(o):
                auto.append((str(rel), qid, "silly_option", o, q[:80]))
        if SILLY.search(q):
            auto.append((str(rel), qid, "silly_q", q[:80], ""))
        # math key check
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
                if exp is not None and str(exp) not in [str(o).strip() for o in opts] and str(exp) != str(correct).strip():
                    auto.append((str(rel), qid, "math_ans_not_in_opts", f"exp {exp} opts {opts}", q))
        # short options that look like labels
        for o in opts:
            if o != correct and re.fullmatch(r"[A-Z][a-z]+-?", o) and len(o) <= 8:
                auto.append((str(rel), qid, "short_label", o, q[:80]))
        lines.append(f"  FACT: {fact}")

lines.append(f"\n\n{'='*80}\nAUTO FLAGS ({len(auto)})  TOTAL ITEMS {total}\n{'='*80}")
for row in auto:
    lines.append(" | ".join(row))

OUT.write_text("\n".join(lines), encoding="utf-8")
print(f"Wrote {OUT} items={total} auto={len(auto)}")
for row in auto:
    print(" ", row)
