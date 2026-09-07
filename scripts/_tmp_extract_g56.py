#!/usr/bin/env python3
"""Extract G5/G6 items for QA review + run heuristic checks."""
from __future__ import annotations

import json
import re
from collections import Counter
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUT = ROOT / "scripts" / "_tmp_g56_dump.txt"

WRITER_NOTE = re.compile(
    r"near-miss|students often|writer.?note|placeholder|TODO|FIXME|"
    r"wrong mid|wrong here|not quite$|something else$|a different answer$|"
    r"nearby calculation error|off-by-one mistake|inverse operation result|"
    r"place-value mix-up|nearby concept that is not the best fit|"
    r"incomplete scientific description|true statement that answers a different|"
    r"result mistaken for a cause|related science term from another unit|"
    r"common mix-up with a similar|familiar word used in the wrong context|"
    r"neighboring concept on the same unit|another grade-level topic|"
    r"partial answer missing|is already fixed|if all students meant|"
    r"informal option presented as best academic|"
    r"a rule that applies in another sentence type|"
    r"^Not the answer$|^wrong$|^incorrect$|"
    r"keep this|do not use|internal note|draft option",
    re.I,
)

JOKE = re.compile(
    r"banana|pizza|unicorn|dragon|dinosaur|alien|spaceship|superhero|"
    r"my dog|my cat|because I said|magic|wizard|fairy|chocolate|"
    r"ice cream|video game|youtube|tiktok|minecraft|fortnite|"
    r"they turn us into|they erase gravity|they stop Earth|"
    r"they grow rocks|they make water float|they turn night into day|"
    r"a type of fruit|just rocks|letters are sentences|"
    r"the book's weight|the printer's name|cover art|"
    r"a grocery list|a sports team|a holiday meal|"
    r"they stop page numbers|they create new sunlight|"
    r"purple|because it's fun|lol |haha|joke",
    re.I,
)

# Fraction-division false-fact patterns: 1÷2=2 style
FALSE_DIV = re.compile(
    r"1\s*÷\s*2\s*=\s*2|1\s*/\s*2\s*=\s*2(?!\s*/)|"
    r"keep.?change.?flip|"
    r"1\div2=2",
    re.I,
)

NUM_RE = re.compile(r"^-?\d+(\.\d+)?$")
FRAC_RE = re.compile(r"^(-?\d+)\s*/\s*(-?\d+)$")
MIXED_RE = re.compile(r"^(-?\d+)\s+(\d+)\s*/\s*(\d+)$")


def parse_num(s: str):
    s = str(s).strip().replace(",", "").replace("×", "*").replace("÷", "/")
    s = s.replace("−", "-")
    # strip trailing units / words if the whole thing is a number-ish
    if NUM_RE.match(s):
        return float(s)
    m = FRAC_RE.match(s)
    if m:
        den = int(m.group(2))
        if den == 0:
            return None
        return float(int(m.group(1)) / den)
    m = MIXED_RE.match(s)
    if m:
        den = int(m.group(3))
        if den == 0:
            return None
        return float(int(m.group(1)) + int(m.group(2)) / den)
    return None


def try_frac(s: str):
    s = str(s).strip().replace("−", "-")
    m = FRAC_RE.match(s)
    if m:
        den = int(m.group(2))
        if den == 0:
            return None
        return Fraction(int(m.group(1)), den)
    m = MIXED_RE.match(s)
    if m:
        den = int(m.group(3))
        if den == 0:
            return None
        return Fraction(int(m.group(1))) + Fraction(int(m.group(2)), den)
    if NUM_RE.match(s.replace(",", "")):
        try:
            return Fraction(s.replace(",", ""))
        except Exception:
            return None
    return None


def equiv_pairs(opts):
    parsed = []
    for o in opts:
        v = try_frac(o)
        if v is None:
            v = parse_num(o)
        parsed.append((o, v))
    pairs = []
    for i in range(len(parsed)):
        for j in range(i + 1, len(parsed)):
            a, va = parsed[i]
            b, vb = parsed[j]
            if va is None or vb is None:
                continue
            try:
                if abs(float(va) - float(vb)) < 1e-9:
                    pairs.append((a, b, va))
            except Exception:
                pass
    # also string-normalize equivalents like 5×2 vs 2×5
    norm = []
    for o in opts:
        t = str(o).lower().replace(" ", "").replace("×", "*").replace("·", "*")
        # commute simple a*b
        m = re.fullmatch(r"(\d+)\*(\d+)", t)
        if m:
            x, y = sorted([m.group(1), m.group(2)])
            norm.append((o, f"{x}*{y}"))
        else:
            # tenths wording
            t2 = str(o).lower().strip()
            t2 = re.sub(r"\s+", " ", t2)
            norm.append((o, t2))
    for i in range(len(norm)):
        for j in range(i + 1, len(norm)):
            if norm[i][1] == norm[j][1] and norm[i][0] != norm[j][0]:
                pairs.append((norm[i][0], norm[j][0], "norm"))
    return pairs


def main():
    lines = []
    issues = []
    counts = {}
    for grade in ("grade5", "grade6"):
        for subj in ("math", "reading", "english", "science", "history"):
            path = DATA / grade / f"{subj}.json"
            items = json.loads(path.read_text(encoding="utf-8"))
            counts[f"{grade}/{subj}"] = len(items)
            lines.append("=" * 80)
            lines.append(f"{grade}/{subj}.json  n={len(items)}")
            lines.append("=" * 80)
            for it in items:
                qid = it.get("id", "?")
                q = (it.get("question") or "").replace("\n", " | ")
                opts = [str(o) for o in (it.get("options") or [])]
                correct = str(it.get("correct"))
                fact = (it.get("fact") or "").replace("\n", " ")
                lines.append(f"\n[{qid}]")
                lines.append(f"Q: {q}")
                for i, o in enumerate(opts):
                    mark = " *" if o == correct else ""
                    lines.append(f"  {i+1}.{mark} {o}")
                if correct not in opts:
                    lines.append(f"  !! CORRECT NOT IN OPTIONS: {correct!r}")
                    issues.append((qid, "correct_missing", correct))
                lines.append(f"F: {fact}")

                # writer notes
                for o in opts:
                    if WRITER_NOTE.search(o):
                        issues.append((qid, "writer_note", o))
                if WRITER_NOTE.search(q):
                    issues.append((qid, "writer_note_q", q[:80]))

                # joke
                for o in opts:
                    if JOKE.search(o):
                        issues.append((qid, "joke_opt", o))

                # false div fact
                if FALSE_DIV.search(fact):
                    issues.append((qid, "false_div_fact", fact[:120]))

                # equivalent options
                if subj == "math":
                    pairs = equiv_pairs(opts)
                    for a, b, v in pairs:
                        issues.append((qid, "equiv_opts", f"{a!r} == {b!r} ({v})"))

                # correct not matching simple arithmetic
                m = re.search(
                    r"What is\s+(\d+(?:\.\d+)?)\s*([+\-−×*÷/])\s*(\d+(?:\.\d+)?)\s*\??",
                    q,
                )
                if m and subj == "math":
                    a, op, b = float(m.group(1)), m.group(2), float(m.group(3))
                    exp = None
                    if op == "+":
                        exp = a + b
                    elif op in ("-", "−"):
                        exp = a - b
                    elif op in ("×", "*"):
                        exp = a * b
                    elif op in ("÷", "/"):
                        if b:
                            exp = a / b
                    if exp is not None:
                        try:
                            cval = parse_num(correct)
                            if cval is not None and abs(cval - exp) > 1e-6:
                                issues.append(
                                    (qid, "wrong_arith", f"got {correct} expected {exp}")
                                )
                        except Exception:
                            pass

    OUT.write_text("\n".join(lines), encoding="utf-8")
    print("COUNTS")
    total = 0
    for k, v in counts.items():
        print(f"  {k}: {v}")
        total += v
    print(f"  TOTAL: {total}")
    print(f"DUMP: {OUT} ({OUT.stat().st_size} bytes)")
    print(f"HEURISTIC ISSUES: {len(issues)}")
    by = Counter(k for _, k, _ in issues)
    print("  by type:", dict(by))
    for row in issues:
        print(" ", row)


if __name__ == "__main__":
    main()
