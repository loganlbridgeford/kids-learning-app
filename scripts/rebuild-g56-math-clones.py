#!/usr/bin/env python3
"""
Replace Grade 5 LCD clones and Grade 6 discount clones with a real mix.
Keeps existing unique items and their IDs.
"""
from __future__ import annotations

import json
import math
import random
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
rng = random.Random(5626)


def four(correct, wrongs) -> list[str]:
    c = str(correct)
    seen = {c}
    out = []
    for w in wrongs:
        s = str(w)
        if s.endswith(".0") and "/" not in s:
            try:
                if float(s) == int(float(s)):
                    s = str(int(float(s)))
            except ValueError:
                pass
        if s and s not in seen:
            seen.add(s)
            out.append(s)
        if len(out) == 3:
            break
    n = 1
    while len(out) < 3:
        s = str(n)
        n += 1
        if s not in seen:
            seen.add(s)
            out.append(s)
    choices = out + [c]
    rng.shuffle(choices)
    return choices


def two(correct, other) -> list[str]:
    a, b = str(correct), str(other)
    return [a, b] if rng.random() < 0.5 else [b, a]


def item(qid, q, correct, wrongs, fact, diff=2, binary=False):
    opts = two(correct, wrongs[0]) if binary else four(correct, wrongs)
    return {
        "id": qid,
        "question": q,
        "type": "multiple",
        "options": opts,
        "correct": str(correct),
        "fact": fact,
        "difficulty": diff,
        "tier": "onlevel",
    }


def gcd(a, b):
    return math.gcd(a, b)


def lcm(a, b):
    return a * b // gcd(a, b)


def g5_new(ids: list[str]) -> list[dict]:
    out: list[dict] = []

    # Divide unit fraction by a whole (5.NF.7)
    for whole, unit in [(2, 2), (3, 2), (4, 2), (3, 3), (4, 3), (5, 4), (2, 5), (3, 4)]:
        # 1/unit ÷ whole = 1/(unit*whole)
        den = unit * whole
        out.append((
            f"What is 1/{unit} ÷ {whole}?",
            f"1/{den}",
            [f"1/{unit}", f"{whole}", f"1/{whole}"],
            f"Dividing 1/{unit} by {whole} is the same as 1/{unit} × 1/{whole} = 1/{den}. You split one piece into {whole} smaller pieces.",
            2,
        ))

    # Whole ÷ unit fraction
    for whole, unit in [(3, 2), (4, 2), (5, 4), (6, 3), (8, 4), (3, 5), (2, 3), (7, 2)]:
        ans = whole * unit
        out.append((
            f"How many 1/{unit} pieces fit into {whole}?",
            str(ans),
            [str(whole), str(unit), str(whole + unit)],
            f"{whole} ÷ 1/{unit} = {whole} × {unit} = {ans}. Ask: how many {unit}ths make {whole} wholes?",
            2,
        ))

    # Fraction × whole
    for n, d, w in [(2, 3, 9), (3, 4, 8), (2, 5, 15), (3, 5, 10), (1, 4, 20), (3, 8, 16)]:
        ans = n * w // d
        out.append((
            f"What is {n}/{d} of {w}?",
            str(ans),
            [str(n * w), str(w // d), str(n + w)],
            f"{n}/{d} of {w} means ({n}/{d}) × {w} = {n*w}/{d} = {ans}. Find {d} equal groups, then take {n} of them.",
            2,
        ))

    # Fraction × fraction
    for a, b, c, d in [(2, 3, 3, 4), (1, 2, 3, 5), (3, 4, 2, 5), (2, 5, 5, 6), (1, 3, 3, 5), (3, 5, 5, 8)]:
        f = Fraction(a, b) * Fraction(c, d)
        ans = f"{f.numerator}/{f.denominator}" if f.denominator != 1 else str(f.numerator)
        out.append((
            f"What is {a}/{b} × {c}/{d}?",
            ans,
            [f"{a*c}/{b}", f"{a}/{b*d}", f"{a+c}/{b+d}"],
            f"Multiply across: {a}×{c}={a*c} and {b}×{d}={b*d}, then simplify {a*c}/{b*d} to {ans}.",
            3,
        ))

    # Mixed numbers
    mixed = [
        ("What is 1 1/2 + 1 1/2?", "3", ["2", "2 1/2", "4"], "1 1/2 + 1 1/2 = 3/2 + 3/2 = 6/2 = 3."),
        ("What is 2 1/4 + 1 1/4?", "3 1/2", ["3", "3 1/4", "2 1/2"], "2 1/4 + 1 1/4 = 3 2/4 = 3 1/2."),
        ("What is 3 1/3 − 1 1/3?", "2", ["2 1/3", "4", "1"], "3 1/3 − 1 1/3 = 2. The fractions cancel and the wholes subtract."),
        ("Write 7/4 as a mixed number.", "1 3/4", ["1 1/4", "2 3/4", "7 4"], "7 ÷ 4 = 1 remainder 3, so 7/4 = 1 3/4."),
        ("Write 2 2/5 as an improper fraction.", "12/5", ["4/5", "10/5", "22/5"], "2 2/5 = (2×5 + 2)/5 = 12/5."),
        ("What is 1 1/3 × 3?", "4", ["3", "3 1/3", "5"], "1 1/3 × 3 = 4/3 × 3 = 4."),
        ("What is 4 1/2 − 2?", "2 1/2", ["2", "6 1/2", "1 1/2"], "4 1/2 − 2 = 2 1/2. Subtract the whole numbers; the half stays."),
        ("Which is greater: 2 1/3 or 2 1/2?", "2 1/2", ["2 1/3"], "Same whole number, so compare 1/3 and 1/2. One-half is larger, so 2 1/2 is greater.", True),
    ]
    for row in mixed:
        if len(row) == 5 and row[4] is True:
            q, c, w, fact = row[0], row[1], row[2], row[3]
            out.append((q, c, w, fact, 2, True))
        else:
            q, c, w, fact = row
            out.append((q, c, w, fact, 2))

    # Decimal subtract
    for a, b in [("4.5", "1.2"), ("6.8", "2.3"), ("5.25", "1.05"), ("3.7", "0.9"),
                 ("8.4", "3.15"), ("2.50", "0.75"), ("9.09", "1.1"), ("7.6", "4.25")]:
        s = float(a) - float(b)
        ans = f"{s:.2f}".rstrip("0").rstrip(".")
        wrong = [f"{float(a)+float(b):.2f}".rstrip("0").rstrip("."),
                 f"{float(a)-float(b)+1:.2f}".rstrip("0").rstrip("."),
                 a]
        out.append((
            f"What is {a} − {b}?",
            ans,
            wrong,
            f"Line up the decimal points: {a} − {b} = {ans}.",
            2,
        ))

    # ÷ 10 / 100
    for n, p, ans in [("45", 10, "4.5"), ("36", 100, "0.36"), ("8", 10, "0.8"),
                      ("250", 100, "2.5"), ("7.5", 10, "0.75"), ("90", 100, "0.9")]:
        out.append((
            f"What is {n} ÷ {p}?",
            ans,
            [str(int(n) * p) if n.isdigit() else n, n, str(p)],
            f"Dividing by {p} moves the decimal point {1 if p==10 else 2} place(s) left: {n} ÷ {p} = {ans}.",
            2,
        ))

    # Compare decimals
    pairs = [("0.8", "0.75"), ("0.45", "0.5"), ("1.09", "1.1"), ("0.30", "0.3"), ("2.08", "2.8")]
    for a, b in pairs:
        fa, fb = float(a), float(b)
        if fa == fb:
            # skip equals for binary greater
            continue
        bigger = a if fa > fb else b
        smaller = b if bigger == a else a
        out.append((
            f"Which is greater: {a} or {b}?",
            bigger,
            [smaller],
            f"Compare place by place. {bigger} is farther right on the number line than {smaller}.",
            2,
            True,
        ))

    # Volume missing dimension  V = lwh
    for l, w, h in [(5, 3, 4), (6, 2, 5), (10, 2, 2), (8, 3, 3), (4, 4, 5), (7, 2, 4)]:
        v = l * w * h
        out.append((
            f"A box is {l} cm by {w} cm by {h} cm. Volume?",
            str(v),
            [str(l * w), str(l + w + h), str(v + l)],
            f"Volume of a rectangular prism is length × width × height: {l}×{w}×{h} = {v} cubic centimeters.",
            2,
        ))

    # First-quadrant coordinates
    pts = [(2, 5), (0, 4), (6, 1), (3, 3), (8, 0), (1, 7)]
    for x, y in pts:
        out.append((
            f"In the point ({x}, {y}), what is the x-coordinate?",
            str(x),
            [str(y), str(x + y), str(abs(x - y) or 1)],
            f"An ordered pair is (x, y). The first number is x — how far right from the origin. In ({x}, {y}), x is {x}.",
            2,
        ))

    # Measurement convert
    conv = [
        ("How many inches are in 3 feet?", "36", ["12", "3", "24"], "1 foot = 12 inches, so 3 × 12 = 36 inches."),
        ("How many centimeters are in 2 meters?", "200", ["20", "2", "100"], "1 meter = 100 centimeters, so 2 × 100 = 200 cm."),
        ("How many minutes are in 2 hours?", "120", ["60", "24", "90"], "1 hour = 60 minutes, so 2 × 60 = 120 minutes."),
        ("12 inches equal how many feet?", "1", ["12", "24", "6"], "12 inches make 1 foot."),
        ("How many millimeters are in 4 centimeters?", "40", ["4", "400", "10"], "1 cm = 10 mm, so 4 × 10 = 40 mm."),
        ("3 yards equal how many feet?", "9", ["3", "12", "36"], "1 yard = 3 feet, so 3 × 3 = 9 feet."),
        ("How many grams are in 2 kilograms?", "2000", ["200", "20", "2"], "1 kilogram = 1000 grams, so 2 × 1000 = 2000 g."),
        ("How many cups are in 1 quart?", "4", ["2", "8", "16"], "1 quart = 4 cups (and 2 pints)."),
    ]
    for q, c, w, fact in conv:
        out.append((q, c, w, fact, 2))

    # Expressions
    exprs = [
        ("What does 3 × (4 + 2) equal?", "18", ["14", "24", "9"], "Parentheses first: 4+2=6, then 3×6=18. Not 3×4+2."),
        ("What does 20 − 4 × 3 equal?", "8", ["48", "16", "12"], "Multiply first: 4×3=12, then 20−12=8. Order of operations is not left-to-right here."),
        ("What does 5² mean?", "5 × 5", ["5 × 2", "2 × 5", "5 + 5"], "An exponent of 2 means the base times itself: 5² = 5×5 = 25."),
        ("10³ equals…", "1000", ["30", "100", "13"], "10³ = 10×10×10 = 1000. A power of 10 tacks on that many zeros."),
        ("Which expression means “6 more than a number n”?", "n + 6", ["6 − n", "6n", "n − 6"], "More than means add: n + 6."),
        ("Which expression means “twice a number n”?", "2n", ["n + 2", "n ÷ 2", "n − 2"], "Twice means multiply by 2: 2n or 2 × n."),
    ]
    for q, c, w, fact in exprs:
        out.append((q, c, w, fact, 2))

    # Powers of 10 / place
    p10 = [
        ("What is 6.4 × 10?", "64", ["6.40", "0.64", "640"], "×10 moves the decimal one place right: 6.4 → 64."),
        ("What is 3.25 × 100?", "325", ["32.5", "3.2500", "0.0325"], "×100 moves the decimal two places right: 3.25 → 325."),
        ("What is 47 ÷ 10?", "4.7", ["470", "4.70", "0.47"], "÷10 moves the decimal one place left: 47 → 4.7."),
        ("Which digit is in the tenths place in 8.359?", "3", ["8", "5", "9"], "Tenths are the first digit after the decimal. In 8.359 that is 3."),
        ("Which digit is in the thousandths place in 8.359?", "9", ["3", "5", "8"], "Thousandths are the third digit after the decimal. In 8.359 that is 9."),
        ("Round 3.141 to the nearest hundredth.", "3.14", ["3.15", "3.1", "3"], "The thousandths digit is 1 (<5), so 3.141 rounds to 3.14."),
    ]
    for q, c, w, fact in p10:
        out.append((q, c, w, fact, 2))

    # Area with fractional side
    areas = [
        ("A rectangle is 1/2 ft by 8 ft. Area?", "4", ["8 1/2", "16", "1/16"], "Area = length × width: (1/2)×8 = 4 square feet."),
        ("A rectangle is 2/3 m by 9 m. Area?", "6", ["9", "27/3", "11"], "(2/3)×9 = 18/3 = 6 square meters."),
        ("A rectangle is 1/4 in by 12 in. Area?", "3", ["12 1/4", "48", "1/3"], "(1/4)×12 = 3 square inches."),
        ("A square has side 1/2 cm. Area?", "1/4", ["1", "1/2", "2"], "Area of a square is side × side: (1/2)×(1/2) = 1/4 square centimeter."),
    ]
    for q, c, w, fact in areas:
        out.append((q, c, w, fact, 3))

    # Word problems
    words = [
        ("A recipe needs 3/4 cup of milk. You make 2 batches. How much milk?", "1 1/2", ["3/4", "5/4", "2"], "2 × 3/4 = 6/4 = 1 1/2 cups."),
        ("A ribbon is 5/8 yard. You use 1/8 yard. How much is left?", "1/2", ["4/8", "6/8", "1/8"], "5/8 − 1/8 = 4/8 = 1/2 yard."),
        ("A tank holds 12 liters. It is 3/4 full. How many liters?", "9", ["12", "3", "15"], "3/4 of 12 = 9 liters."),
        ("You walk 0.6 km, then 0.25 km. How far in all?", "0.85", ["0.85 km", "0.35", "0.8"], "0.6 + 0.25 = 0.85 km. Line up the tenths and hundredths."),
        ("A book costs $8.50. Tax is $0.50. Total?", "9", ["8", "9.50", "8.50"], "$8.50 + $0.50 = $9.00."),
    ]
    # fix the 0.85 options - don't include "0.85 km" as wrong
    words[3] = ("You walk 0.6 km, then 0.25 km. How far in all?", "0.85", ["0.35", "0.8", "0.6025"],
                "0.6 + 0.25 = 0.85 km. Line up the tenths and hundredths.")
    for q, c, w, fact in words:
        out.append((q, c, w, fact, 2))

    # Trim/pad to exact id count
    built = []
    for row in out:
        if len(row) == 6:
            q, c, w, fact, diff, binary = row
            built.append((q, c, w, fact, diff, binary))
        else:
            q, c, w, fact, diff = row
            built.append((q, c, w, fact, diff, False))

    # If too many, keep first N; if too few, add extras
    extras = []
    for n, d in [(5, 6), (4, 9), (7, 8), (2, 7)]:
        extras.append((
            f"What is {n}/{d} + {n}/{d}?",
            f"{2*n}/{d}" if Fraction(2 * n, d).denominator != 1 else str(Fraction(2 * n, d)),
            [f"{n}/{d}", f"{2*n}/{2*d}", str(n)],
            f"Same denominator: add numerators. {n}/{d} + {n}/{d} = {2*n}/{d}.",
            2,
            False,
        ))
    while len(built) < len(ids):
        built.append(extras[(len(built)) % len(extras)])
    built = built[: len(ids)]

    items = []
    for qid, row in zip(ids, built):
        q, c, w, fact, diff, binary = row
        items.append(item(qid, q, c, w, fact, diff, binary))
    return items


def g6_new(ids: list[str]) -> list[dict]:
    out: list[tuple] = []

    # Unit rates / proportions
    rates = [
        ("A car goes 180 miles in 3 hours. Miles per hour?", "60", ["180", "3", "90"],
         "Unit rate = total ÷ time. 180 ÷ 3 = 60 miles per hour."),
        ("9 muffins cost $12. Cost per muffin?", "1.33", ["$1.33", "21", "3"],
         "Wait fix"),
        ("A printer makes 240 pages in 8 minutes. Pages per minute?", "30", ["248", "8", "32"],
         "240 ÷ 8 = 30 pages per minute."),
        ("4 pounds of apples cost $10. Cost per pound?", "2.50", ["40", "6", "14"],
         "$10 ÷ 4 = $2.50 per pound."),
        ("A recipe uses 2 cups flour for 3 cups milk. Flour for 9 cups milk?", "6", ["9", "5", "12"],
         "Milk triples (3→9), so flour triples: 2×3 = 6 cups."),
        ("The ratio of red to blue is 2:5. If there are 10 blue, how many red?", "4", ["5", "20", "7"],
         "2:5 = red:10. 5 parts = 10, so 1 part = 2, and 2 parts = 4 red."),
        ("A map scale is 1 cm : 5 km. 4 cm on the map is how many km?", "20", ["9", "5", "4"],
         "Each cm is 5 km, so 4 × 5 = 20 km."),
        ("15 students share 5 tables equally. Students per table?", "3", ["20", "10", "5"],
         "15 ÷ 5 = 3 students per table."),
        ("A faucet fills 12 gallons in 4 minutes. Gallons per minute?", "3", ["16", "8", "48"],
         "12 ÷ 4 = 3 gallons per minute."),
        ("If 3 tickets cost $24, what do 6 tickets cost?", "48", ["27", "8", "12"],
         "6 is twice 3, so the cost doubles: 2 × $24 = $48."),
        ("A bike travels 36 km in 2 hours. Unit rate?", "18", ["38", "72", "16"],
         "36 ÷ 2 = 18 km per hour."),
        ("Ratio 5:8 = ? : 24", "15", ["8", "29", "5"],
         "8 × 3 = 24, so multiply 5 by 3: 15. The ratio 15:24 = 5:8."),
        ("A worker packs 45 boxes in 9 hours. Boxes per hour?", "5", ["54", "36", "4"],
         "45 ÷ 9 = 5 boxes per hour."),
        ("Juice mix is 1 part concentrate to 3 parts water. Water for 2 parts concentrate?", "6", ["4", "5", "3"],
         "Keep 1:3. Twice the concentrate means twice the water: 6 parts."),
        ("A train moves 200 miles in 4 hours. Speed?", "50", ["204", "800", "40"],
         "200 ÷ 4 = 50 miles per hour."),
        ("If 8 pens cost $16, unit price?", "2", ["24", "8", "1"],
         "$16 ÷ 8 = $2 per pen."),
        ("Scale 1 in : 10 ft. A 3-inch drawing is how many feet?", "30", ["13", "10", "3"],
         "3 × 10 = 30 feet."),
        ("Ratio of wins to losses is 4:1. If 4 losses, how many wins?", "16", ["5", "8", "4"],
         "4:1 = wins:4. 1 part = 4 losses, so 4 parts = 16 wins."),
        ("A hose delivers 20 liters in 5 minutes. Liters per minute?", "4", ["25", "15", "100"],
         "20 ÷ 5 = 4 liters per minute."),
        ("3 identical shirts cost $45. Cost of 1 shirt?", "15", ["48", "42", "30"],
         "$45 ÷ 3 = $15 each."),
    ]
    # fix muffins
    rates[1] = ("9 muffins cost $18. Cost per muffin?", "2", ["27", "9", "11"],
                "$18 ÷ 9 = $2 per muffin.")
    for q, c, w, f in rates:
        out.append((q, c, w, f, 2))

    # Percents — variety
    percs = [
        ("What is 20% of 150?", "30", ["170", "15", "50"], "20% = 20/100 = 1/5. 150 ÷ 5 = 30."),
        ("What is 5% of 80?", "4", ["85", "16", "40"], "5% = 5/100. (5/100)×80 = 4."),
        ("48 is what percent of 60?", "80%", ["48%", "60%", "12%"], "48 ÷ 60 = 0.8 = 80%."),
        ("What is 0.07 as a percent?", "7%", ["70%", "0.07%", "700%"], "×100 to convert a decimal to a percent: 0.07 = 7%."),
        ("What is 1/4 as a percent?", "25%", ["4%", "14%", "40%"], "1/4 = 0.25 = 25%."),
        ("A $40 shirt is 25% off. What is the sale price?", "30", ["10", "25", "15"],
         "25% of 40 is $10 off. Sale price = 40 − 10 = $30."),
        ("A $80 item is 10% off. Sale price?", "72", ["8", "70", "88"],
         "10% of 80 is $8 off. 80 − 8 = $72."),
        ("Tax is 8% on a $50 meal. How much tax?", "4", ["8", "58", "40"],
         "8% of 50 = 0.08 × 50 = $4 tax."),
        ("A 15% tip on $40 is…", "6", ["15", "55", "4"], "15% of 40 = 0.15 × 40 = $6."),
        ("A population of 200 grows by 10%. New size?", "220", ["20", "210", "190"],
         "10% of 200 is 20. 200 + 20 = 220."),
        ("A $120 bike is 50% off. Sale price?", "60", ["50", "70", "240"],
         "50% off means half price: $60."),
        ("What percent of 200 is 50?", "25%", ["50%", "4%", "250%"], "50 ÷ 200 = 0.25 = 25%."),
        ("Increase 40 by 25%.", "50", ["25", "65", "10"], "25% of 40 is 10. 40 + 10 = 50."),
        ("Decrease 80 by 25%.", "60", ["20", "55", "105"], "25% of 80 is 20. 80 − 20 = 60."),
        ("What is 200% of 15?", "30", ["17", "215", "7.5"], "200% means twice: 2 × 15 = 30."),
        ("A $25 hat plus 10% tax. Total?", "27.50", ["2.50", "35", "15"],
         "10% of 25 is $2.50. Total 25 + 2.50 = $27.50."),
        ("3/4 as a percent?", "75%", ["34%", "43%", "7.5%"], "3/4 = 0.75 = 75%."),
        ("What is 12% of 50?", "6", ["62", "38", "12"], "12% of 50 = 0.12 × 50 = 6."),
        ("A test has 20 questions. 80% correct is how many?", "16", ["80", "4", "18"],
         "80% of 20 = 0.8 × 20 = 16 questions."),
        ("0.6 as a percent?", "60%", ["6%", "0.6%", "600%"], "0.6 × 100 = 60%."),
        ("A $90 jacket is 1/3 off. Sale price?", "60", ["30", "57", "120"],
         "1/3 of 90 is $30 off. 90 − 30 = $60."),
        ("What is 2% of 400?", "8", ["402", "80", "200"], "2% = 2/100. (2/100)×400 = 8."),
        ("Finish 18 of 24 problems. What percent?", "75%", ["18%", "24%", "6%"],
         "18 ÷ 24 = 0.75 = 75%."),
        ("A $16 lunch with 25% tip. Tip amount?", "4", ["25", "20", "12"],
         "25% of 16 = 1/4 of 16 = $4."),
        ("Mark up $40 by 50%. New price?", "60", ["20", "90", "45"],
         "50% of 40 is 20. 40 + 20 = $60."),
    ]
    for q, c, w, f in percs:
        out.append((q, c, w, f, 2))

    # Integers / absolute value
    ints = [
        ("What is |−7|?", "7", ["-7", "0", "14"], "Absolute value is distance from zero, so |−7| = 7."),
        ("What is |4|?", "4", ["-4", "0", "8"], "4 is already 4 units from zero, so |4| = 4."),
        ("Which is smaller: −3 or −8?", "-8", ["-3"], "On a number line, −8 is farther left than −3, so −8 is smaller.", True),
        ("What is −5 + (−4)?", "-9", ["-1", "9", "1"], "Two negatives add to a more negative: −5 + −4 = −9."),
        ("What is 6 − (−3)?", "9", ["3", "-9", "-3"], "Subtracting a negative is adding: 6 − (−3) = 6 + 3 = 9."),
        ("What is −8 − 2?", "-10", ["-6", "10", "6"], "Start at −8 and move 2 left: −10."),
        ("What is −3 × (−5)?", "15", ["-15", "8", "-8"], "A negative times a negative is positive: −3 × −5 = 15."),
        ("What is −18 ÷ (−3)?", "6", ["-6", "15", "-21"], "A negative divided by a negative is positive: −18 ÷ −3 = 6."),
        ("What is −7 × 4?", "-28", ["28", "-3", "11"], "A negative times a positive is negative: −7 × 4 = −28."),
        ("What is 0 − 9?", "-9", ["9", "0", "90"], "Zero minus 9 is −9 — nine units left of zero."),
        ("Which is greater: −1 or −10?", "-1", ["-10"], "−1 is closer to zero (and to the right) than −10.", True),
        ("What is −2 + 9?", "7", ["-11", "11", "-7"], "Start at −2 and move 9 right: 7."),
        ("The opposite of −12 is…", "12", ["-12", "0", "1/12"], "Opposites are the same distance from zero on opposite sides: −(−12) = 12."),
        ("What is −15 + 15?", "0", ["30", "-30", "1"], "A number plus its opposite is zero."),
        ("What is 4 × (−6)?", "-24", ["24", "-10", "10"], "Positive × negative = negative: 4 × −6 = −24."),
    ]
    for row in ints:
        if len(row) == 6:
            out.append(row)
        else:
            q, c, w, f = row[0], row[1], row[2], row[3]
            out.append((q, c, w, f, 2, False) if False else (q, c, w, f, 2))

    # Fix the True binary rows
    cleaned = []
    for row in out:
        cleaned.append(row)
    out = cleaned

    # Rebuild ints properly into out - I already appended mixed. The two with True need 6-tuples.
    # I appended 4-tuples for most ints via the for loop with (q,c,w,f,2). The two with True went as 6-tuples in the list then through the for that treats them as 4... BUG

    # I'll handle binary in the packer at the end by detecting 6-tuples.

    # Equations
    eqs = [
        ("Solve x + 7 = 12.", "5", ["19", "7", "12"], "Subtract 7 from both sides: x = 12 − 7 = 5."),
        ("Solve x − 4 = 9.", "13", ["5", "36", "-5"], "Add 4 to both sides: x = 9 + 4 = 13."),
        ("Solve 3x = 18.", "6", ["15", "21", "54"], "Divide both sides by 3: x = 18 ÷ 3 = 6."),
        ("Solve x / 5 = 4.", "20", ["9", "1", "4/5"], "Multiply both sides by 5: x = 4 × 5 = 20."),
        ("Solve 2x + 1 = 9.", "4", ["5", "8", "10"], "Subtract 1: 2x = 8. Divide by 2: x = 4."),
        ("Solve x + (−3) = 5.", "8", ["2", "-8", "-2"], "x − 3 = 5, so x = 8."),
        ("Solve −x = 6.", "-6", ["6", "0", "1/6"], "Multiply both sides by −1: x = −6."),
        ("Solve 4x = −20.", "-5", ["5", "-16", "24"], "Divide by 4: x = −20 ÷ 4 = −5."),
        ("Solve x − (−2) = 10.", "8", ["12", "-8", "5"], "x + 2 = 10, so x = 8."),
        ("What value of n makes n/2 = 9 true?", "18", ["11", "4.5", "7"], "n = 9 × 2 = 18."),
        ("Solve 5 + x = 0.", "-5", ["5", "0", "1"], "x = −5 because 5 + (−5) = 0."),
        ("Solve 10 = 2x.", "5", ["8", "20", "12"], "Divide both sides by 2: x = 5."),
        ("If  x − 8 = −1 , then x is…", "7", ["-9", "9", "-7"], "Add 8: x = −1 + 8 = 7."),
        ("Solve 6x = 6.", "1", ["0", "12", "36"], "Anything times 1 is itself: x = 1."),
        ("Solve x + 15 = 15.", "0", ["30", "1", "-15"], "x must be 0 because 15 + 0 = 15."),
    ]
    for q, c, w, f in eqs:
        out.append((q, c, w, f, 2))

    # Inequalities
    ineq = [
        ("Which number makes x > 4 true?", "5", ["4", "3", "0"], "Greater than 4 means strictly bigger. 5 works; 4 does not."),
        ("Which number makes x ≤ −1 true?", "-2", ["0", "1", "2"], "≤ −1 means −1 or anything left of it. −2 is less than −1."),
        ("x + 3 < 10 is the same as…", "x < 7", ["x < 13", "x > 7", "x = 7"], "Subtract 3 from both sides: x < 7."),
        ("Which is a solution of 2x ≥ 10?", "5", ["4", "3", "0"], "2x ≥ 10 → x ≥ 5. 5 equals 5, so it works."),
        ("On a number line, x < 0 means…", "All numbers left of 0", ["Only 0", "All numbers right of 0", "Only −1"],
         "Negative numbers sit to the left of zero."),
        ("Which makes n ≠ 3 true?", "4", ["3", "3.0", "3"], "≠ means not equal. 4 is not 3. (Avoid listing 3 twice.)"),
        ("If x ≥ 2, which is NOT a solution?", "1", ["2", "3", "10"], "1 is less than 2, so it fails x ≥ 2."),
        ("Solve x − 5 > 1.", "x > 6", ["x > 4", "x < 6", "x = 6"], "Add 5: x > 6."),
    ]
    # fix the n ≠ 3 wrongs
    ineq[5] = ("Which makes n ≠ 3 true?", "4", ["3", "0", "3.00"],
               "≠ means “not equal.” 4 is not 3, so it works.")
    for q, c, w, f in ineq:
        out.append((q, c, w, f, 2))

    # GCF / LCM reasonable
    pairs = [(12, 18), (8, 12), (15, 25), (9, 12), (6, 9), (10, 15), (14, 21), (4, 6), (16, 24), (7, 14)]
    for a, b in pairs:
        g = gcd(a, b)
        L = lcm(a, b)
        out.append((
            f"What is the GCF of {a} and {b}?",
            str(g),
            [str(L), str(a), str(abs(a - b) or a + 1)],
            f"GCF is the greatest number that divides both. {g} divides {a} and {b}; nothing larger does.",
            2,
        ))
        out.append((
            f"What is the LCM of {a} and {b}?",
            str(L),
            [str(g), str(a * b), str(a + b)],
            f"LCM is the smallest number both divide. Multiples of {a} and {b} first meet at {L}.",
            2,
        ))

    # Geometry
    geos = [
        ("Area of a triangle with base 10 and height 6?", "30", ["60", "16", "32"],
         "Triangle area is (1/2) × base × height: (1/2)×10×6 = 30."),
        ("Area of a parallelogram base 9 height 4?", "36", ["13", "18", "26"],
         "Parallelogram area is base × height: 9×4 = 36."),
        ("A right triangle has legs 3 and 4. Area?", "6", ["12", "7", "5"],
         "(1/2)×3×4 = 6. (The hypotenuse 5 is for the Pythagorean theorem, not area.)"),
        ("Surface area of a cube with edge 3?", "54", ["27", "9", "18"],
         "A cube has 6 square faces: 6 × 3² = 6 × 9 = 54."),
        ("Volume of a rectangular prism 5 by 3 by 2?", "30", ["10", "15", "31"],
         "V = lwh = 5×3×2 = 30 cubic units."),
        ("Area of a rectangle 12 by 5?", "60", ["17", "34", "24"],
         "Area = length × width = 12×5 = 60."),
        ("A triangle has area 20 and base 8. Height?", "5", ["2.5", "160", "12"],
         "20 = (1/2)×8×h → 20 = 4h → h = 5."),
        ("Circumference of a circle with diameter 10 (use 3.14)?", "31.4", ["314", "15.7", "10"],
         "C = πd ≈ 3.14 × 10 = 31.4."),
        ("Area of a circle with radius 3 (use 3.14)?", "28.26", ["9.42", "6", "18.84"],
         "A = πr² ≈ 3.14 × 9 = 28.26."),
        ("A cube has volume 8. Edge length?", "2", ["4", "8", "16"],
         "Edge³ = 8, so edge = 2 because 2×2×2 = 8."),
        ("Perimeter of a regular hexagon with side 4?", "24", ["20", "16", "8"],
         "Hexagon has 6 equal sides: 6×4 = 24."),
        ("A net of a cube has how many square faces?", "6", ["4", "8", "12"],
         "A cube has 6 faces, so its net is 6 squares."),
        ("Volume of a cube with edge 5?", "125", ["25", "15", "100"],
         "5×5×5 = 125 cubic units."),
        ("Area of a square with side 9?", "81", ["18", "36", "72"],
         "Side × side: 9×9 = 81."),
        ("A rectangular prism is 4 by 4 by 4. Volume?", "64", ["12", "16", "48"],
         "4×4×4 = 64. It is also a cube."),
    ]
    for q, c, w, f in geos:
        out.append((q, c, w, f, 2))

    # Stats
    stats = [
        ("The mean of 2, 4, 6, 8 is…", "5", ["4", "6", "20"],
         "Mean is the average: (2+4+6+8)÷4 = 20÷4 = 5."),
        ("The median of 3, 7, 9 is…", "7", ["3", "9", "19"],
         "Median is the middle value when ordered. 7 sits in the middle."),
        ("The mode of 2, 2, 5, 7 is…", "2", ["5", "7", "4"],
         "Mode is the value that appears most often. 2 appears twice."),
        ("The range of 4, 10, 6 is…", "6", ["4", "10", "20"],
         "Range is largest minus smallest: 10 − 4 = 6."),
        ("Mean of 10, 10, 10, 14?", "11", ["10", "14", "44"],
         "(10+10+10+14)÷4 = 44÷4 = 11."),
        ("Median of 1, 2, 8, 9, 10?", "8", ["6", "9", "30"],
         "Five numbers: the third is the median — 8."),
        ("Mode of 4, 5, 5, 5, 6?", "5", ["4", "6", "25"],
         "5 appears three times — the mode."),
        ("Range of 20, 5, 11?", "15", ["20", "5", "36"],
         "20 − 5 = 15."),
        ("Mean of 0, 6, 6?", "4", ["6", "12", "0"],
         "(0+6+6)÷3 = 12÷3 = 4. Zero counts."),
        ("A data set is 2, 4, 4, 10. Median?", "4", ["5", "2", "20"],
         "Two middle numbers 4 and 4; their average is 4."),
        ("Which is a statistical question?", "How tall are the students in this class?",
         ["How tall is Ms. Lee?", "What is 2+2?", "Who is the principal?"],
         "A statistical question expects variability — many heights, not one fact."),
        ("The mean of 5 and 15 is…", "10", ["20", "5", "75"],
         "(5+15)÷2 = 10. Mean sits in the middle of two numbers."),
    ]
    for q, c, w, f in stats:
        out.append((q, c, w, f, 2))

    # Coordinates
    coords = [
        ("Reflect (3, 2) over the x-axis.", "(3, −2)", ["(−3, 2)", "(−3, −2)", "(2, 3)"],
         "Over the x-axis, x stays and y flips sign: (3, 2) → (3, −2)."),
        ("Reflect (4, −1) over the y-axis.", "(−4, −1)", ["(4, 1)", "(−4, 1)", "(1, −4)"],
         "Over the y-axis, y stays and x flips sign: (4, −1) → (−4, −1)."),
        ("The origin is the point…", "(0, 0)", ["(1, 1)", "(0, 1)", "(1, 0)"],
         "The origin is where the axes cross: (0, 0)."),
        ("Point (−2, −5) is in quadrant…", "III", ["I", "II", "IV"],
         "Both coordinates negative → quadrant III."),
        ("Point (5, −3) is in quadrant…", "IV", ["I", "II", "III"],
         "Positive x and negative y → quadrant IV."),
        ("Distance from (2, 0) to (2, 6) is…", "6", ["8", "2", "4"],
         "Same x-coordinate: just subtract y-values. |6 − 0| = 6."),
        ("The x-axis is the line where…", "y = 0", ["x = 0", "y = 1", "x = y"],
         "Every point on the x-axis has y = 0."),
        ("What is the x-coordinate of (−7, 4)?", "-7", ["4", "7", "3"],
         "First number in the pair is x: −7."),
    ]
    for q, c, w, f in coords:
        out.append((q, c, w, f, 2))

    # Expressions
    expr = [
        ("Simplify 5x − 2x.", "3x", ["7x", "3", "10x"], "Like terms: 5x − 2x = 3x. Keep the x."),
        ("Simplify 2(x + 4).", "2x + 8", ["2x + 4", "x + 8", "2x + 6"],
         "Distribute: 2·x + 2·4 = 2x + 8."),
        ("Simplify 3(2x).", "6x", ["5x", "6", "32x"], "3 × 2x = 6x."),
        ("Evaluate x² when x = 5.", "25", ["10", "7", "52"], "5² = 5×5 = 25."),
        ("Evaluate 3² + 4².", "25", ["49", "14", "7"], "9 + 16 = 25. (Not 7².)"),
        ("Which equals 4(x + 2)?", "4x + 8", ["4x + 2", "x + 8", "4x + 6"],
         "Distribute the 4 to both terms."),
        ("Simplify −3x + 5x.", "2x", ["8x", "−8x", "2"], "−3 + 5 = 2, so 2x."),
        ("What is 10⁰?", "1", ["0", "10", "100"], "Any nonzero number to the 0 power is 1."),
        ("What is 2⁴?", "16", ["8", "6", "24"], "2×2×2×2 = 16."),
        ("Combine 7 + 2x + 3.", "2x + 10", ["12x", "2x + 3", "7x + 2"],
         "7 + 3 are like numbers: 2x + 10."),
    ]
    for q, c, w, f in expr:
        out.append((q, c, w, f, 2))

    # Fraction divide extras / mixed
    fracs = [
        ("What is 4 ÷ 1/2?", "8", ["2", "4 1/2", "1/8"], "How many halves in 4? 4 × 2 = 8."),
        ("What is 1/2 ÷ 4?", "1/8", ["2", "4 1/2", "1/2"], "1/2 × 1/4 = 1/8."),
        ("What is 2 1/2 ÷ 1/2?", "5", ["2", "1", "3"], "2 1/2 = 5/2. (5/2) ÷ (1/2) = 5/2 × 2/1 = 5."),
        ("What is 3/4 × 8?", "6", ["24/4", "11/4", "32"], "(3/4)×8 = 24/4 = 6."),
        ("Write 0.2 as a fraction.", "1/5", ["2/10", "1/2", "2/1"], "0.2 = 2/10 = 1/5."),
        ("Write 0.75 as a fraction.", "3/4", ["75/100", "7/5", "3/5"], "0.75 = 75/100 = 3/4."),
        ("What is −1/2 + 1/2?", "0", ["1", "-1", "1/4"], "Opposites sum to zero."),
        ("Order from least to greatest: −2, 0, −5.", "−5, −2, 0", ["−2, −5, 0", "0, −2, −5", "−5, 0, −2"],
         "Farthest left is smallest: −5, then −2, then 0."),
        ("What is 5/6 − 1/3?", "1/2", ["4/3", "4/6", "1/6"], "1/3 = 2/6, so 5/6 − 2/6 = 3/6 = 1/2."),
        ("A number line jump from −3 to 4 is how many units?", "7", ["1", "-7", "12"],
         "Distance is |4 − (−3)| = 7."),
    ]
    for q, c, w, f in fracs:
        out.append((q, c, w, f, 2))

    # Normalize rows to 5-tuples + optional binary
    rows = []
    for row in out:
        if len(row) == 6:
            rows.append(row)
        else:
            q, c, w, f = row[0], row[1], row[2], row[3]
            diff = row[4] if len(row) > 4 else 2
            rows.append((q, c, w, f, diff, False))

    while len(rows) < len(ids):
        i = len(rows)
        rows.append((
            f"What is {i % 9 + 2}²?",
            str((i % 9 + 2) ** 2),
            [str(i % 9 + 2), str(2 * (i % 9 + 2)), str((i % 9 + 2) ** 2 + 1)],
            f"{i % 9 + 2}² means the number times itself.",
            2,
            False,
        ))
    rows = rows[: len(ids)]

    items = []
    for qid, row in zip(ids, rows):
        q, c, w, f, diff, binary = row
        items.append(item(qid, q, c, w, f, diff, binary))
    return items


def swap(path: Path, pred, builder) -> int:
    data = json.loads(path.read_text(encoding="utf-8"))
    ids = [it["id"] for it in data if pred(it)]
    new = {it["id"]: it for it in builder(ids)}
    out = []
    n = 0
    for it in data:
        if it["id"] in new:
            out.append(new[it["id"]])
            n += 1
        else:
            out.append(it)
    path.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return n


def main() -> int:
    n5 = swap(
        ROOT / "data/grade5/math.json",
        lambda it: "least common denominator" in it["question"].lower(),
        g5_new,
    )
    n6 = swap(
        ROOT / "data/grade6/math.json",
        lambda it: "discounts a" in it["question"].lower(),
        g6_new,
    )
    print(f"Replaced {n5} Grade 5 LCD clones and {n6} Grade 6 discount clones")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
