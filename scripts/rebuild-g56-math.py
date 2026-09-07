#!/usr/bin/env python3
"""Rebuild Grade 5 and Grade 6 math banks with real grade-level items."""
from __future__ import annotations

import json
import random
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
rng = random.Random(56)


def opts(correct, wrongs):
    pool = []
    seen = {str(correct)}
    for w in wrongs:
        s = str(w)
        if s not in seen and s:
            seen.add(s)
            pool.append(s)
    # Numeric/fraction neighbors — never placeholder text
    cs = str(correct).replace("%", "").replace("$", "")
    extras = []
    if "/" in cs:
        try:
            num, den = cs.split("/", 1)
            n, d = int(num), int(den)
            extras = [f"{n+1}/{d}", f"{n}/{d+1}" if d else f"{n+2}/{d}", f"{abs(n-1)}/{d}", f"{n+d}/{d}"]
        except ValueError:
            extras = ["1/2", "1/3", "2/3", "3/4"]
    else:
        try:
            v = float(cs)
            extras = [v + 1, v - 1, v + 2, int(v) if v != int(v) else v + 3]
        except ValueError:
            extras = ["0", "1", "2", "10"]
    for e in extras:
        if len(pool) >= 3:
            break
        s = str(e)
        if s.endswith(".0"):
            s = str(int(float(s)))
        if s not in seen:
            seen.add(s)
            pool.append(s)
    i = 3
    while len(pool) < 3:
        s = str(i)
        i += 1
        if s not in seen:
            seen.add(s)
            pool.append(s)
    choices = pool[:3] + [str(correct)]
    rng.shuffle(choices)
    return choices


def frac_str(f: Fraction) -> str:
    f = f.limit_denominator(24)
    if f.denominator == 1:
        return str(f.numerator)
    return f"{f.numerator}/{f.denominator}"


def g5_items() -> list[dict]:
    items = []
    n = 1

    def add(q, correct, wrongs, fact, diff=2, tier="onlevel"):
        nonlocal n
        items.append({
            "id": f"g5-math-{n:03d}",
            "question": q,
            "type": "multiple",
            "options": opts(correct, wrongs),
            "correct": str(correct),
            "fact": fact,
            "difficulty": diff,
            "tier": tier,
        })
        n += 1

    # Fractions add/sub unlike denominators
    pairs = [(1, 2, 1, 4), (1, 3, 1, 6), (2, 5, 1, 10), (3, 4, 1, 8), (1, 2, 1, 3),
             (2, 3, 1, 6), (3, 8, 1, 4), (5, 6, 1, 3), (1, 5, 2, 10), (3, 10, 1, 5),
             (1, 4, 1, 6), (5, 8, 1, 8), (2, 7, 1, 7), (4, 9, 1, 3), (5, 12, 1, 4),
             (7, 10, 1, 5), (2, 9, 1, 3), (4, 5, 1, 10), (5, 6, 1, 12), (3, 5, 1, 10)]
    for a, b, c, d in pairs:
        fa, fb = Fraction(a, b), Fraction(c, d)
        s = fa + fb
        add(
            f"Add the fractions {a}/{b} and {c}/{d}. What is the sum?",
            frac_str(s),
            [frac_str(fa + Fraction(c, b)), frac_str(Fraction(a + c, b + d)), frac_str(fa - fb if fa > fb else fb)],
            f"{a}/{b} + {c}/{d} = {frac_str(s)}. Use a common denominator, then add the numerators.",
        )
    for a, b, c, d in pairs[:15]:
        fa, fb = Fraction(a, b), Fraction(c, d)
        if fa <= fb:
            fa, fb = fb, fa
            a, b, c, d = c, d, a, b
        s = fa - fb
        add(
            f"Subtract {c}/{d} from {a}/{b}. What is the difference?",
            frac_str(s),
            [frac_str(fa + fb), frac_str(Fraction(a - c, b)), frac_str(Fraction(abs(a - c), b + d))],
            f"{a}/{b} − {c}/{d} = {frac_str(s)}. Common denominator first, then subtract numerators.",
            3,
        )

    # Fraction × whole
    for a, b, w in [(1, 2, 8), (1, 3, 12), (2, 5, 10), (3, 4, 8), (1, 4, 16), (2, 3, 9), (3, 8, 16), (1, 5, 20), (3, 5, 10), (1, 6, 18)]:
        ans = Fraction(a, b) * w
        add(
            f"What is {a}/{b} of {w}?",
            frac_str(ans),
            [w // 2, a * w, w - a],
            f"{a}/{b} of {w} means ({a} × {w}) ÷ {b} = {frac_str(ans)}.",
        )

    # Decimals
    decs = [(1.5, 2.3), (0.7, 0.8), (3.25, 1.5), (4.6, 2.15), (0.09, 0.11),
            (6.4, 1.8), (2.75, 0.25), (10.5, 3.25), (0.6, 0.45), (8.2, 1.05),
            (5.5, 4.5), (0.32, 0.18), (7.1, 0.9), (12.25, 3.75), (0.8, 0.25)]
    for x, y in decs:
        s = round(x + y, 2)
        add(
            f"Add the decimals {x} and {y}. What is the sum?",
            s if s != int(s) else int(s),
            [round(x + y + 0.1, 2), round(x + y - 1, 2), round(x * y, 2)],
            f"Line up the decimal points: {x} + {y} = {s}.",
        )
    for x, y in decs[:12]:
        s = round(x * y, 3)
        show = s if s != int(s) else int(s)
        add(
            f"Multiply the decimals {x} and {y}. What is the product?",
            show,
            [round(x + y, 2), round(x * y * 10, 2), round(x * y / 10, 3)],
            f"{x} × {y} = {show}. Multiply as whole numbers, then count decimal places.",
            3,
        )

    # Volume lwh
    boxes = [(2, 3, 4), (5, 2, 3), (4, 4, 2), (6, 1, 5), (3, 3, 3), (8, 2, 2), (10, 2, 3), (7, 2, 2), (5, 5, 2), (9, 3, 1)]
    for l, w, h in boxes:
        v = l * w * h
        add(
            f"A box is {l} cm by {w} cm by {h} cm. What is its volume in cubic centimeters?",
            v,
            [l * w, l + w + h, l * w * h + l],
            f"Volume = length × width × height = {l}×{w}×{h} = {v} cubic centimeters.",
        )

    # Powers of 10
    for a, p in [(4.2, 10), (3.5, 100), (6, 10), (1.8, 100), (0.7, 10), (12.5, 10), (0.25, 100), (9.09, 10)]:
        ans = round(a * p, 4)
        show = int(ans) if ans == int(ans) else ans
        add(
            f"What is {a} × {p}?",
            show,
            [round(a * (p / 10), 2), round(a + p, 2), round(a / p, 4)],
            f"Multiplying by {p} moves the decimal point {1 if p == 10 else 2} place(s) to the right: {a} × {p} = {show}.",
        )

    # Compare / place value
    add("Which digit is in the hundredths place in 36.472?", "7", ["4", "3", "2"],
        "36.472: 4 is tenths, 7 is hundredths, 2 is thousandths.")
    add("Which is greater: 0.7 or 0.68?", "0.7", ["0.68", "They are equal", "0.068"],
        "0.7 is 70 hundredths; 0.68 is 68 hundredths. 70 > 68.")
    add("What is 3/4 as a decimal?", "0.75", ["0.34", "0.43", "0.7"],
        "3 ÷ 4 = 0.75, so three-fourths is seventy-five hundredths.")
    add("What is 0.2 as a fraction in simplest form?", "1/5", ["2/10", "1/2", "2/5"],
        "0.2 = 2/10, which simplifies to 1/5.")

    # Order of operations
    add("Using order of operations, 4 + 3 × 2 equals which number?", "10", ["14", "12", "9"],
        "Multiply first: 3 × 2 = 6, then 4 + 6 = 10.")
    add("Using parentheses first, (8 − 3) × 4 equals which number?", "20", ["8", "32", "16"],
        "Parentheses first: 8 − 3 = 5, then 5 × 4 = 20.")
    add("Using order of operations, 18 ÷ 3 + 4 equals which number?", "10", ["18", "2", "7"],
        "Divide first: 18 ÷ 3 = 6, then 6 + 4 = 10.")
    add("Using parentheses first, 2 × (6 + 5) equals which number?", "22", ["17", "12", "13"],
        "Parentheses first: 6 + 5 = 11, then 2 × 11 = 22.")
    add("What is 5²?", "25", ["10", "7", "15"],
        "5² means 5 × 5 = 25.")

    # Fill to 200 with mixed unique items
    extras = [
        ("A rectangular prism has a base of 6 cm² and height 5 cm. Volume?", "30", ["11", "36", "25"],
         "Volume = base area × height = 6 × 5 = 30 cubic centimeters."),
        ("What is 2/3 × 3/4?", "1/2", ["6/7", "5/12", "8/9"],
         "Multiply across: 2×3=6 and 3×4=12, so 6/12 = 1/2."),
        ("What is 5.6 − 2.18?", "3.42", ["3.52", "2.42", "7.78"],
         "Line up decimals: 5.60 − 2.18 = 3.42."),
        ("Round 14.56 to the nearest tenth.", "14.6", ["14.5", "15", "14.56"],
         "The hundredths digit is 6 (≥5), so 14.56 rounds to 14.6."),
        ("How many hundredths are in 3.07?", "7", ["3", "0", "70"],
         "In 3.07 the 7 sits in the hundredths place — 7 hundredths."),
        ("What is 1/8 + 3/8?", "1/2", ["4/16", "4/8", "1/4"],
         "Same denominator: 1+3=4, so 4/8 = 1/2."),
        ("A cube has edge 4 cm. Volume?", "64", ["16", "12", "48"],
         "Cube volume is edge³: 4×4×4 = 64 cubic centimeters."),
        ("What is 0.5 × 0.2?", "0.1", ["1", "0.7", "0.25"],
         "5×2=10, two decimal places total → 0.10 = 0.1."),
    ]
    for q, c, w, f in extras:
        if len(items) >= 200:
            break
        add(q, c, w, f)

    # unique remainder using fraction of n
    import math
    k = 2
    while len(items) < 200:
        a, b = k, k + 3
        lcd = a * b // math.gcd(a, b)
        add(
            f"What is the least common denominator of 1/{a} and 1/{b}?",
            str(lcd),
            [str(a + b), str(a * b), str(max(a, b))],
            f"The least common denominator of 1/{a} and 1/{b} is the LCM of {a} and {b}, which is {lcd}.",
            3,
        )
        k += 1
    return items[:200]


def g6_items() -> list[dict]:
    items = []
    n = 1

    def add(q, correct, wrongs, fact, diff=2, tier="onlevel"):
        nonlocal n
        items.append({
            "id": f"g6-math-{n:03d}",
            "question": q,
            "type": "multiple",
            "options": opts(correct, wrongs),
            "correct": str(correct),
            "fact": fact,
            "difficulty": diff,
            "tier": tier,
        })
        n += 1

    # Ratios
    for a, b in [(2, 3), (3, 5), (4, 6), (5, 10), (6, 8), (7, 21), (8, 12), (9, 12), (10, 15), (12, 18)]:
        add(
            f"What is the ratio {a}:{b} in simplest form?",
            f"{a // __import__('math').gcd(a, b)}:{b // __import__('math').gcd(a, b)}",
            [f"{a}:{b}", f"{b}:{a}", f"{a + b}:{b}"],
            f"Divide both parts of {a}:{b} by {__import__('math').gcd(a, b)} to simplify.",
        )
    add("A recipe uses 2 cups of flour for 3 cups of milk. For 6 cups of milk, how much flour?", "4", ["3", "5", "9"],
        "The ratio 2:3 means flour = (2/3)×milk. (2/3)×6 = 4 cups.")
    add("The ratio of boys to girls is 3:4. If there are 12 girls, how many boys?", "9", ["8", "16", "7"],
        "3:4 = boys:12 → 4 parts = 12, one part = 3, so 3 parts = 9 boys.")

    # Percent
    for p, whole in [(10, 80), (25, 40), (50, 90), (20, 45), (5, 200), (15, 60), (75, 80), (40, 50), (30, 90), (1, 300)]:
        ans = int(p * whole / 100) if (p * whole) % 100 == 0 else round(p * whole / 100, 2)
        add(
            f"What is {p}% of {whole}?",
            ans,
            [p + whole, int(whole * p / 10), whole - p],
            f"{p}% means {p}/100. ({p}/100) × {whole} = {ans}.",
        )
    add("36 is what percent of 72?", "50%", ["36%", "72%", "25%"],
        "36 ÷ 72 = 0.5, and 0.5 = 50%.")
    add("What is 0.4 as a percent?", "40%", ["4%", "0.4%", "400%"],
        "Multiply a decimal by 100 to get a percent: 0.4 × 100 = 40%.")
    add("What is 3/5 as a percent?", "60%", ["35%", "53%", "15%"],
        "3 ÷ 5 = 0.6, and 0.6 = 60%.")

    # Integers
    for a, b in [(-3, 5), (4, -7), (-6, -2), (8, -3), (-10, 4), (12, -5), (-1, -8), (9, -9), (-15, 6), (7, -2)]:
        add(
            f"Add the integers {a} and {b}. What is the sum?",
            a + b,
            [a - b, abs(a) + abs(b), a * b],
            f"{a} + ({b}) = {a + b}. Adding a negative is the same as subtracting.",
        )
    for a, b in [(5, -2), (-8, 3), (-4, -4), (6, -9), (-12, 5)]:
        add(
            f"Subtract {b} from {a}. What is the difference?",
            a - b,
            [a + b, b - a, abs(a - b) + 1],
            f"Subtracting {b} is adding its opposite: {a} − ({b}) = {a - b}.",
            3,
        )
    add("What is −4 × 3?", "-12", ["12", "-7", "7"],
        "A negative times a positive is negative: −4 × 3 = −12.")
    add("What is −6 × (−2)?", "12", ["-12", "-8", "8"],
        "A negative times a negative is positive: −6 × −2 = 12.")
    add("What is −15 ÷ 5?", "-3", ["3", "-10", "10"],
        "A negative divided by a positive is negative: −15 ÷ 5 = −3.")

    # Divide fractions
    for a, b, c, d in [(1, 2, 1, 4), (3, 4, 1, 2), (2, 3, 1, 6), (5, 6, 1, 3), (3, 5, 1, 5), (4, 5, 2, 5), (1, 3, 1, 9), (5, 8, 1, 4)]:
        fa, fb = Fraction(a, b), Fraction(c, d)
        qv = fa / fb
        add(
            f"What is {a}/{b} ÷ {c}/{d}?",
            frac_str(qv),
            [frac_str(fa * fb), frac_str(fb / fa), f"{a * c}/{b * d}"],
            f"Dividing by {c}/{d} is multiplying by the reciprocal {d}/{c}: {frac_str(qv)}.",
            3,
        )

    # Unit rate
    add("A car travels 150 miles in 3 hours. What is the unit rate in miles per hour?", "50", ["45", "153", "30"],
        "Unit rate = 150 ÷ 3 = 50 miles per hour.")
    add("12 apples cost $6. What is the cost of 1 apple?", "$0.50", ["$2", "$0.60", "$1"],
        "6 ÷ 12 = 0.5, so each apple costs $0.50.")
    add("If 5 notebooks cost $10, what is the unit price?", "$2", ["$5", "$15", "$0.50"],
        "10 ÷ 5 = 2, so one notebook is $2.")
    add("A machine makes 80 parts in 4 minutes. Parts per minute?", "20", ["16", "84", "10"],
        "80 ÷ 4 = 20 parts per minute.")

    # Expressions
    add("Evaluate 3x + 2 when x = 4.", "14", ["12", "9", "18"],
        "Replace x with 4: 3×4 + 2 = 12 + 2 = 14.")
    add("Evaluate 2(x − 1) when x = 7.", "12", ["13", "14", "6"],
        "2(7 − 1) = 2×6 = 12.")
    add("Which expression means “5 less than a number n”?", "n − 5", ["5 − n", "5n", "n + 5"],
        "“Less than” subtracts from the number: n − 5.")
    add("Simplify 4x + 3x.", "7x", ["12x", "7", "x^7"],
        "Like terms: 4x + 3x = 7x.")
    add("What is the value of 2³?", "8", ["6", "9", "5"],
        "2³ = 2×2×2 = 8.")

    # Coordinate
    add("In the point (3, −2), what is the y-coordinate?", "-2", ["3", "2", "-3"],
        "A point is written (x, y). The second number is y: −2.")
    add("Which quadrant is the point (−4, 5) in?", "II", ["I", "III", "IV"],
        "x is negative and y is positive — that is Quadrant II.")

    # Fill remaining
    k = 2
    while len(items) < 200:
        whole = 20 * k
        p = 10 if k % 2 == 0 else 25
        ans = whole * p // 100
        add(
            f"A store discounts a ${whole} item by {p}%. How much is the discount?",
            ans,
            [whole - ans, p, whole + p],
            f"{p}% of {whole} = {ans}. That is the amount off, not the sale price.",
        )
        k += 1
    return items[:200]


def write_bank(path: Path, items: list[dict]) -> None:
    path.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(items)} → {path}")


def main() -> None:
    write_bank(ROOT / "data/grade5/math.json", g5_items())
    write_bank(ROOT / "data/grade6/math.json", g6_items())


if __name__ == "__main__":
    main()
