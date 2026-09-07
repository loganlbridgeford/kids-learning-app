#!/usr/bin/env python3
"""Comprehensive G5/G6 quiz QA dump + heuristics."""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUT = ROOT / "scripts" / "_tmp_g56_qa.txt"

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
    r"keep this|do not use|internal note|draft option|"
    r"^option [A-D]$|^choice [A-D]$|^distractor",
    re.I,
)

# leftover single-letter / dumped labels
LEFTOVER = re.compile(
    r"^(t|s|C|Z|Y|I|A|An|a noun|a verb|a period|the title|the book's weight|"
    r"the cover color|the printer's name|the printer|the font|the barcode|"
    r"the page number|the page corner|a sports team|a weather report|"
    r"a grocery list|a magnet|dry sand|Candy and toys|homework|"
    r"a holiday meal|cover art)$",
    re.I,
)

JOKE = re.compile(
    r"banana|pizza|unicorn|dragon|dinosaur|alien|spaceship|superhero|"
    r"my dog|my cat|because I said|wizard|fairy|chocolate|"
    r"ice cream|video game|youtube|tiktok|minecraft|fortnite|"
    r"they turn us into|they erase gravity|they stop Earth|"
    r"they grow rocks|they make water float|they turn night into day|"
    r"a type of fruit|just rocks|letters are sentences|"
    r"the book's weight|the printer's name|cover art|"
    r"a grocery list|a sports team|a holiday meal|"
    r"they stop page numbers|they create new sunlight|"
    r"because it's fun|lol |haha|joke|tooth fairy|"
    r"cotton candy|fluffy pillows|books melt|library late fee|"
    r"character.?s shoe|fly kites|bake pies|animals may vote|"
    r"animals vote|robots vote|stops time|creates planets|"
    r"turns off like a lamp|eating rocks|candy and toys|"
    r"because books melt|because covers get dusty",
    re.I,
)

# keep magic as separate — science/history can legitimately mention magic as wrong
JOKE_STRICT = re.compile(
    r"\b(unicorn|dragon|wizard|fairy|minecraft|fortnite|tiktok|youtube|"
    r"cotton candy|tooth fairy|fluffy pillows)\b",
    re.I,
)

FALSE_DIV = re.compile(
    r"1\s*÷\s*2\s*=\s*2|1\s*/\s*2\s*=\s*2(?!\s*/)|"
    r"1\div2=2",
    re.I,
)

NUM_RE = re.compile(r"^-?\d+(\.\d+)?$")
FRAC_RE = re.compile(r"^(-?\d+)\s*/\s*(-?\d+)$")
MIXED_RE = re.compile(r"^(-?\d+)\s+(\d+)\s*/\s*(\d+)$")
SHORT_OPT = re.compile(r"^.{1,2}$")


def parse_num(s: str):
    s = str(s).strip().replace(",", "").replace("×", "*").replace("÷", "/")
    s = s.replace("−", "-").replace("$", "").replace("%", "")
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
    s = str(s).strip().replace("−", "-").replace("$", "")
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
    if NUM_RE.match(s.replace(",", "").replace("%", "")):
        try:
            return Fraction(s.replace(",", "").replace("%", ""))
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
    # string-normalize
    seen_norm = {}
    for o in opts:
        t = re.sub(r"\s+", " ", str(o).lower().strip())
        t2 = t.replace(" ", "").replace("×", "*").replace("·", "*")
        m = re.fullmatch(r"(\d+)\*(\d+)", t2)
        key = None
        if m:
            x, y = sorted([m.group(1), m.group(2)])
            key = f"{x}*{y}"
        else:
            key = t
        if key in seen_norm and seen_norm[key] != o:
            pairs.append((seen_norm[key], o, "norm"))
        else:
            seen_norm[key] = o
    return pairs


def eval_simple_math(q, correct):
    """Return (expected, got, ok) or None if not a simple expression."""
    patterns = [
        r"What is\s+(-?\d+(?:\.\d+)?)\s*([+\-−×*÷/])\s*(-?\d+(?:\.\d+)?)\s*\??",
        r"What is\s+(−?\d+(?:\.\d+)?)\s*([+\-−×*÷/])\s*(−?\d+(?:\.\d+)?)\s*\??",
    ]
    for pat in patterns:
        m = re.search(pat, q)
        if m:
            a = float(m.group(1).replace("−", "-"))
            op = m.group(2)
            b = float(m.group(3).replace("−", "-"))
            if op == "+":
                exp = a + b
            elif op in ("-", "−"):
                exp = a - b
            elif op in ("×", "*"):
                exp = a * b
            elif op in ("÷", "/"):
                if not b:
                    return None
                exp = a / b
            else:
                return None
            cval = parse_num(correct)
            if cval is None:
                return (exp, correct, None)
            return (exp, cval, abs(cval - exp) < 1e-6)
    # fraction ops
    m = re.search(
        r"What is\s+(-?\d+\s*/\s*-?\d+)\s*([+\-−×*÷/])\s*(-?\d+\s*/\s*-?\d+)\s*\??",
        q,
    )
    if m:
        try:
            a = Fraction(m.group(1).replace(" ", ""))
            b = Fraction(m.group(3).replace(" ", ""))
            op = m.group(2)
            if op == "+":
                exp = a + b
            elif op in ("-", "−"):
                exp = a - b
            elif op in ("×", "*"):
                exp = a * b
            elif op in ("÷", "/"):
                if b == 0:
                    return None
                exp = a / b
            else:
                return None
            cval = try_frac(correct)
            if cval is None:
                cval = parse_num(correct)
                if cval is None:
                    return (float(exp), correct, None)
                return (float(exp), cval, abs(cval - float(exp)) < 1e-6)
            return (float(exp), float(cval), abs(cval - exp) < 1e-9)
        except Exception:
            return None
    # Add/subtract/multiply/divide the fractions X and Y
    m = re.search(
        r"(Add|Subtract|Multiply|Divide) the fractions\s+(\d+/\d+)\s+and\s+(\d+/\d+)",
        q,
        re.I,
    )
    if m:
        try:
            a = Fraction(m.group(2))
            b = Fraction(m.group(3))
            verb = m.group(1).lower()
            if verb == "add":
                exp = a + b
            elif verb == "subtract":
                exp = a - b
            elif verb == "multiply":
                exp = a * b
            else:
                if b == 0:
                    return None
                exp = a / b
            cval = try_frac(correct)
            if cval is None:
                cval = parse_num(correct)
                if cval is None:
                    return (float(exp), correct, None)
                return (float(exp), cval, abs(cval - float(exp)) < 1e-6)
            return (float(exp), float(cval), abs(cval - exp) < 1e-9)
        except Exception:
            return None
    return None


def main():
    lines = []
    issues = []
    counts = {}
    all_opts = Counter()
    short_opts = []
    fact_mismatch = []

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
                    all_opts[o] += 1
                    if SHORT_OPT.match(o.strip()) and subj != "math":
                        short_opts.append((qid, o, q[:70]))
                if correct not in opts:
                    lines.append(f"  !! CORRECT NOT IN OPTIONS: {correct!r}")
                    issues.append((qid, "correct_missing", correct))
                if len(opts) != len(set(opts)):
                    issues.append((qid, "dup_opts", str(opts)))
                lines.append(f"F: {fact}")

                for o in opts:
                    if WRITER_NOTE.search(o):
                        issues.append((qid, "writer_note", o))
                    if LEFTOVER.search(o.strip()):
                        issues.append((qid, "leftover", o))
                    if JOKE.search(o):
                        issues.append((qid, "joke_opt", o))
                    if JOKE_STRICT.search(o):
                        issues.append((qid, "joke_strict", o))
                    if re.fullmatch(r"[A-Za-z]", o.strip()):
                        issues.append((qid, "single_letter", o))
                    if re.fullmatch(r"\d{1,2}", o.strip()) and subj not in ("math",):
                        # lone digit on non-math
                        issues.append((qid, "lone_digit", o))
                    if "/0" in o.replace(" ", "") or o.strip().endswith("÷0"):
                        issues.append((qid, "zero_den", o))
                if WRITER_NOTE.search(q):
                    issues.append((qid, "writer_note_q", q[:80]))

                if FALSE_DIV.search(fact):
                    issues.append((qid, "false_div_fact", fact[:140]))
                if FALSE_DIV.search(q):
                    issues.append((qid, "false_div_q", q[:80]))

                pairs = equiv_pairs(opts)
                for a, b, v in pairs:
                    issues.append((qid, "equiv_opts", f"{a!r} == {b!r} ({v})"))

                if subj == "math":
                    chk = eval_simple_math(q, correct)
                    if chk is not None:
                        exp, got, ok = chk
                        if ok is False:
                            issues.append((qid, "wrong_arith", f"got {got} expected {exp}"))
                        elif ok is None:
                            issues.append((qid, "arith_unparsed_correct", f"exp {exp} correct={correct}"))

                # fact that quotes a different computation
                if subj == "math":
                    mfact = re.search(r"(-?\d+(?:\.\d+)?(?:\s*/\s*-?\d+)?)\s*([+\-−×*÷/])\s*(-?\d+(?:\.\d+)?(?:\s*/\s*-?\d+)?)\s*=\s*(-?\d+(?:\.\d+)?(?:\s*/\s*-?\d+)?)", fact)
                    if mfact:
                        try:
                            left = mfact.group(1).replace(" ", "")
                            op = mfact.group(2)
                            right = mfact.group(3).replace(" ", "")
                            res = mfact.group(4).replace(" ", "")
                            def tof(s):
                                if "/" in s:
                                    return float(Fraction(s))
                                return float(s.replace("−", "-"))
                            a, b, c = tof(left), tof(right), tof(res)
                            if op == "+":
                                exp = a + b
                            elif op in ("-", "−"):
                                exp = a - b
                            elif op in ("×", "*"):
                                exp = a * b
                            elif op in ("÷", "/"):
                                exp = a / b if b else None
                            else:
                                exp = None
                            if exp is not None and abs(exp - c) > 1e-6:
                                issues.append((qid, "false_fact_arith", f"{left}{op}{right}!={res} (exp {exp})"))
                        except Exception:
                            pass

    # frequent recycled options
    lines.append("\n\n" + "=" * 80)
    lines.append("FREQUENT OPTIONS (count>=8, non-numeric-ish)")
    lines.append("=" * 80)
    for o, c in all_opts.most_common():
        if c >= 8 and not re.fullmatch(r"-?\d+(\.\d+)?", o) and not FRAC_RE.match(o):
            lines.append(f"  {c:3d}  {o}")

    lines.append("\n\n" + "=" * 80)
    lines.append("SHORT NON-MATH OPTIONS")
    lines.append("=" * 80)
    for row in short_opts:
        lines.append(f"  {row}")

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
    # group by type
    grouped = defaultdict(list)
    for qid, k, extra in issues:
        grouped[k].append((qid, extra))
    for k, rows in grouped.items():
        print(f"\n=== {k} ({len(rows)}) ===")
        for qid, extra in rows[:80]:
            print(f"  {qid}: {extra}")
        if len(rows) > 80:
            print(f"  ... +{len(rows)-80} more")


if __name__ == "__main__":
    main()
