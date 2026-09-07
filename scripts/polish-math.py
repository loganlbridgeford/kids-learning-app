#!/usr/bin/env python3
"""Math 6→K fact polish. Keep good G5/G6 fraction/percent facts; pull K stems from G2."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

G2_REP = {
    "g2-math-001": (
        "Is 17 even or odd?",
        ["Odd", "Even", "Both", "Neither"],
        "Odd",
        "Even numbers split into two equal groups (they end in 0, 2, 4, 6, or 8). 17 ends in 7, so it is odd.",
    ),
    "g2-math-009": (
        "What is 10 more than 34?",
        ["44", "24", "35", "340"],
        "44",
        "Ten more means add one ten. The tens digit goes up by 1: 34 → 44. The ones digit stays 4.",
    ),
    "g2-math-013": (
        "What is 10 less than 50?",
        ["40", "49", "60", "5"],
        "40",
        "Ten less means subtract one ten. 50 has 5 tens; take one ten away and you have 4 tens: 40.",
    ),
    "g2-math-015": (
        "Which is greater: 47 or 74?",
        ["74", "47", "They are equal", "0"],
        "74",
        "Compare tens first. 74 has 7 tens; 47 has 4 tens. More tens means greater, so 74 > 47.",
    ),
    "g2-math-024": (
        "What is 53 in expanded form?",
        ["50 + 3", "5 + 3", "500 + 3", "53 + 0 only"],
        "50 + 3",
        "53 is 5 tens and 3 ones. Expanded form writes the value of each digit: 50 + 3.",
    ),
    "g2-math-026": (
        "How many tens are in 80?",
        ["8", "80", "0", "10"],
        "8",
        "80 is 8 tens and 0 ones. Each ten is 10, and 8 × 10 = 80.",
    ),
    "g2-math-030": (
        "Skip-count by 5s: what comes after 15?",
        ["20", "16", "25", "10"],
        "20",
        "Skip-counting by 5s is 0, 5, 10, 15, 20… Each jump adds 5. After 15 comes 20.",
    ),
    "g2-math-032": (
        "3 groups of 4 is the same as…",
        ["3 × 4 = 12", "3 + 4 = 7", "4 − 3 = 1", "34"],
        "3 × 4 = 12",
        "Equal groups are multiplication: 3 groups of 4 is 4 + 4 + 4 = 12, or 3 × 4.",
    ),
    "g2-math-037": (
        "A dime is worth how many cents?",
        ["10", "5", "25", "1"],
        "10",
        "A dime is 10¢. Two dimes make 20¢; ten dimes make a dollar (100¢).",
    ),
    "g2-math-045": (
        "A quarter is worth how many cents?",
        ["25", "10", "5", "50"],
        "25",
        "A quarter is 25¢ — one-fourth of a dollar. Four quarters make 100¢, or $1.",
    ),
    "g2-math-051": (
        "Half past 3 on a clock is…",
        ["3:30", "3:00", "3:15", "2:30"],
        "3:30",
        "Half past means 30 minutes after the hour. The minute hand points at 6; the hour hand sits halfway to 4.",
    ),
    "g2-math-053": (
        "An array with 2 rows of 6 shows…",
        ["2 × 6 = 12", "2 + 6 = 8", "6 − 2 = 4", "26"],
        "2 × 6 = 12",
        "An array is equal rows. 2 rows of 6 is 12 in all — that’s why we write 2 × 6.",
    ),
    "g2-math-054": (
        "Even numbers always end with…",
        ["0, 2, 4, 6, or 8", "1, 3, 5, 7, or 9", "Only 0", "Only 5"],
        "0, 2, 4, 6, or 8",
        "If you can split a number into two equal teams with none left over, it is even. Those ones-digits are the even club.",
    ),
    "g2-math-055": (
        "How many tens are in 100?",
        ["10", "100", "1", "0"],
        "10",
        "100 is 10 tens (or 1 hundred). 10 × 10 = 100.",
    ),
    "g2-math-063": (
        "A pencil is best measured in…",
        ["Centimeters", "Kilometers", "Tons", "Hours"],
        "Centimeters",
        "Pick a unit that fits the object. A pencil is a few centimeters long — not kilometers (too big) or hours (that’s time).",
    ),
    "g2-math-075": (
        "A rectangle has how many vertices (corners)?",
        ["4", "3", "5", "0"],
        "4",
        "A rectangle has 4 sides and 4 square corners (vertices). A triangle has 3; a circle has none.",
    ),
    "g2-math-077": (
        "Which fact belongs in the family for 3, 5, and 8?",
        ["3 + 5 = 8", "3 × 5 = 8", "8 + 5 = 3", "3 − 8 = 5"],
        "3 + 5 = 8",
        "A fact family uses the same three numbers. 3 + 5 = 8, 5 + 3 = 8, 8 − 5 = 3, and 8 − 3 = 5 all belong together.",
    ),
    "g2-math-082": (
        "About how much is 29 + 31?",
        ["60", "10", "100", "2"],
        "60",
        "Estimate by rounding: 29 is about 30, 31 is about 30, and 30 + 30 = 60. Estimation checks whether an exact answer is reasonable.",
    ),
    "g2-math-087": (
        "5 + 5 + 5 is the same as…",
        ["5 × 3 = 15", "5 + 3 = 8", "53", "5 − 3"],
        "5 × 3 = 15",
        "Three fives added is repeated addition, which is multiplication: 5 × 3 = 15.",
    ),
    "g2-math-090": (
        "On a number line, 40 + 10 lands on…",
        ["50", "41", "30", "400"],
        "50",
        "Start at 40 and jump one ten to the right. You land on 50. Number lines make tens jumps easy to see.",
    ),
    "g2-math-103": (
        "A shape with a line of symmetry…",
        ["Can fold so both sides match", "Has no sides", "Must be a circle only", "Cannot be a square"],
        "Can fold so both sides match",
        "A line of symmetry is a fold line. A square has several; the letter A has one down the middle.",
    ),
    "g2-math-111": (
        "What is 1 more than 99?",
        ["100", "98", "990", "109"],
        "100",
        "99 + 1 makes the next hundred. The ones and tens fill up, so you write 1 hundred: 100.",
    ),
}

G2_FACTS = {
    "g2-math-018": "Look at the ones digit of 32. It is 2 (less than 5), so 32 rounds down to 30.",
    "g2-math-028": "Look at the ones digit of 47. It is 7 (5 or more), so 47 rounds up to 50.",
    "g2-math-038": "Area of a rectangle is length × width. 6 × 3 = 18 square units — that is the space inside.",
    "g2-math-041": "Half of 16 means 16 ÷ 2. Two equal groups of 8 make 16, so 1/2 of 16 is 8.",
    "g2-math-112": "Perimeter is the distance around. A square with side 5 has four sides: 5 + 5 + 5 + 5 = 20.",
}

ADD2 = re.compile(r"What is\s+(\d+)\s*\+\s*(\d+)\s*\??", re.I)
SUB2 = re.compile(r"What is\s+(\d+)\s*[−\-]\s*(\d+)\s*\??", re.I)
LCD = re.compile(r"least common denominator of 1/(\d+) and 1/(\d+)", re.I)


def two_digit_add_fact(a: int, b: int, c: int) -> str | None:
    if a < 10 or b < 10:
        return None
    ao, bo = a % 10, b % 10
    at, bt = a // 10, b // 10
    if ao + bo >= 10:
        return (
            f"{a} + {b} = {c}. Add ones first: {ao}+{bo} = {ao+bo}, write { (ao+bo)%10 } and carry 1 ten. "
            f"Then tens: {at}+{bt}+1 = {at+bt+1}."
        )
    return (
        f"{a} + {b} = {c}. Add ones ({ao}+{bo}={ao+bo}), then tens ({at}+{bt}={at+bt}). No regrouping needed."
    )


def two_digit_sub_fact(a: int, b: int, c: int) -> str | None:
    if a < 10 or b < 10:
        return None
    ao, bo = a % 10, b % 10
    if ao < bo:
        return (
            f"{a} − {b} = {c}. The ones digit {ao} is smaller than {bo}, so regroup: borrow 1 ten, then subtract."
        )
    return f"{a} − {b} = {c}. Subtract ones, then tens. Start with {a} and take away {b}."


def lcd_fact(q: str, correct: str) -> str | None:
    m = LCD.search(q)
    if not m:
        return None
    a, b = int(m.group(1)), int(m.group(2))
    return (
        f"The LCD of 1/{a} and 1/{b} is {correct} — the smallest number both {a} and {b} divide evenly. "
        f"Rewrite both fractions with denominator {correct} before you add or subtract."
    )


def polish_file(rel: str, reps: dict, extra_facts: dict, upgrade_place: bool, upgrade_lcd: bool) -> str:
    path = ROOT / "data" / rel
    data = json.loads(path.read_text(encoding="utf-8"))
    nr = nf = nu = 0
    for it in data:
        iid = it["id"]
        q = it.get("question") or ""
        c = str(it.get("correct") or "")
        if iid in reps:
            qq, opts, cc, fact = reps[iid]
            it.update(question=qq, options=opts, correct=cc, fact=fact, type="multiple",
                      difficulty=2, tier="onlevel")
            nr += 1
            continue
        if iid in extra_facts:
            it["fact"] = extra_facts[iid]
            nf += 1
            continue
        if upgrade_lcd:
            lf = lcd_fact(q, c)
            if lf:
                it["fact"] = lf
                nu += 1
                continue
        if upgrade_place:
            m = ADD2.search(q)
            if m:
                a, b = int(m.group(1)), int(m.group(2))
                try:
                    cv = int(float(c))
                except ValueError:
                    cv = a + b
                f = two_digit_add_fact(a, b, cv)
                if f:
                    it["fact"] = f
                    nu += 1
                    continue
            m = SUB2.search(q)
            if m:
                a, b = int(m.group(1)), int(m.group(2))
                try:
                    cv = int(float(c))
                except ValueError:
                    cv = a - b
                f = two_digit_sub_fact(a, b, cv)
                if f:
                    it["fact"] = f
                    nu += 1
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return f"{rel}: replaced {nr}, extra-facts {nf}, upgraded {nu}, n={len(data)}"


def main() -> int:
    print(polish_file("grade2/math.json", G2_REP, G2_FACTS, True, False))
    print(polish_file("grade3/math.json", {}, {}, True, False))
    print(polish_file("grade4/math.json", {}, {}, True, False))
    print(polish_file("grade5/math.json", {}, {}, False, True))
    print(polish_file("grade6/math.json", {}, {}, False, False))
    # K–1: leave number-specific facts; they already explain count-on / take-away
    print("grade1/prek: left number-specific teaching facts as-is")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
