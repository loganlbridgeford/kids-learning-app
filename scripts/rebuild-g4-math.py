#!/usr/bin/env python3
"""Rebuild Grade 4 math: keep 2-digit×2-digit; replace the times-table grind."""
from __future__ import annotations

import json
import math
import random
import re
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PATH = ROOT / "data" / "grade4" / "math.json"
rng = random.Random(44)
TARGET = 170


def four(correct, wrongs):
    c = str(correct)
    seen = {c}
    out = []
    for w in wrongs:
        s = str(w)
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


def two(a, b):
    a, b = str(a), str(b)
    return [a, b] if rng.random() < 0.5 else [b, a]


def item(qid, q, correct, wrongs, fact, diff=2, binary=False):
    return {
        "id": qid,
        "question": q,
        "type": "multiple",
        "options": two(correct, wrongs[0]) if binary else four(correct, wrongs),
        "correct": str(correct),
        "fact": fact,
        "difficulty": diff,
        "tier": "onlevel",
    }


def is_keeper(q: str) -> bool:
    m = re.search(r"What is\s+(\d+)\s*([+\-−×x*÷/])\s*(\d+)", q)
    if not m:
        return False
    a, op, b = int(m.group(1)), m.group(2), int(m.group(3))
    return op in "×x*" and a >= 10 and b >= 10


def new_items(ids: list[str]) -> list[dict]:
    rows = []

    # Place value / rounding
    place = [
        ("What is the value of the 7 in 47,205?", "7,000", ["7", "70", "700"],
         "The 7 is in the thousands place, so it is worth 7,000."),
        ("What is the value of the 4 in 84,316?", "4,000", ["4", "40", "400"],
         "The 4 sits in the thousands place: 4 × 1,000 = 4,000."),
        ("What is the value of the 2 in 5,280?", "200", ["2", "20", "2,000"],
         "The 2 is in the hundreds place, so it is worth 200."),
        ("Round 3,682 to the nearest hundred.", "3,700", ["3,680", "3,600", "4,000"],
         "Look at the tens digit (8 ≥ 5), so 3,682 rounds up to 3,700."),
        ("Round 5,249 to the nearest hundred.", "5,200", ["5,250", "5,300", "5,000"],
         "The tens digit is 4 (<5), so 5,249 rounds down to 5,200."),
        ("Round 18,460 to the nearest thousand.", "18,000", ["18,500", "19,000", "18,400"],
         "The hundreds digit is 4 (<5), so 18,460 rounds to 18,000."),
        ("Round 6,850 to the nearest hundred.", "6,900", ["6,800", "7,000", "6,850"],
         "The tens digit is 5, so we round up: 6,850 → 6,900."),
        ("Which is greater: 8,099 or 8,109?", "8,109", ["8,099"],
         "Same thousands; compare hundreds. 8,109 has 1 hundred; 8,099 has 0.", True),
        ("1,000 more than 4,560 is…", "5,560", ["4,660", "14,560", "4,561"],
         "Adding 1,000 bumps the thousands digit: 4,560 + 1,000 = 5,560."),
        ("10,000 less than 32,100 is…", "22,100", ["32,000", "31,100", "22,000"],
         "Subtract one ten-thousand: 32,100 − 10,000 = 22,100."),
        ("How many thousands are in 6,000?", "6", ["60", "600", "6,000"],
         "6,000 = 6 × 1,000, so there are 6 thousands."),
        ("Which digit is in the ten-thousands place in 35,812?", "3", ["5", "8", "1"],
         "35,812: 3 is ten-thousands, 5 thousands, 8 hundreds."),
        ("Round 99 to the nearest ten.", "100", ["90", "99", "110"],
         "The ones digit is 9, so 99 rounds up to 100."),
        ("What is 400 + 70 + 5 in standard form?", "475", ["400705", "47.5", "4,705"],
         "400 + 70 + 5 is expanded form of 475."),
        ("Compare 0.40 and 0.4. Which is true?", "They are equal", ["0.40 is greater", "0.4 is greater", "They cannot be compared"],
         "0.40 and 0.4 are the same amount — the extra zero is just another hundredths place."),
        ("Round 7,151 to the nearest ten.", "7,150", ["7,160", "7,200", "7,100"],
         "The ones digit is 1 (<5), so 7,151 rounds to 7,150."),
        ("What is 3,000 + 200 + 40?", "3,240", ["3,000240", "5,240", "324"],
         "Place values add: 3 thousands + 2 hundreds + 4 tens = 3,240."),
        ("Which is less: 12,050 or 12,005?", "12,005", ["12,050"],
         "After 12,000, compare tens: 12,005 has 0 tens; 12,050 has 5 tens.", True),
    ]
    for row in place:
        rows.append(row)

    # Factors / multiples / prime
    factors = [
        ("Which number is a factor of 24?", "8", ["5", "7", "9"],
         "24 ÷ 8 = 3 with no remainder, so 8 is a factor. 5, 7, and 9 do not divide 24 evenly."),
        ("Which number is a factor of 18?", "6", ["5", "8", "7"],
         "18 ÷ 6 = 3. Factors of 18 include 1, 2, 3, 6, 9, and 18."),
        ("Which is a multiple of 7?", "28", ["27", "16", "15"],
         "7 × 4 = 28, so 28 is a multiple of 7."),
        ("Which is a multiple of 9?", "36", ["34", "26", "19"],
         "9 × 4 = 36. Multiples of 9 are 9, 18, 27, 36…"),
        ("Is 17 prime or composite?", "Prime", ["Composite", "Even", "Neither"],
         "17 has only two factors: 1 and 17. That makes it prime."),
        ("Is 21 prime or composite?", "Composite", ["Prime", "Neither", "Odd-only"],
         "21 = 3 × 7, so it has factors besides 1 and itself. Composite."),
        ("Is 2 prime or composite?", "Prime", ["Composite", "Neither", "Even so not prime"],
         "2 is the only even prime — its only factors are 1 and 2."),
        ("The first four multiples of 5 are…", "5, 10, 15, 20", ["1, 2, 3, 5", "5, 6, 7, 8", "10, 20, 30, 50"],
         "Count by 5s: 5, 10, 15, 20."),
        ("How many factors does a prime number have?", "2", ["1", "3", "infinitely many"],
         "A prime has exactly two factors: 1 and itself."),
        ("Which list is all factors of 12?", "1, 2, 3, 4, 6, 12", ["1, 12, 24", "2, 4, 8", "3, 6, 9"],
         "Numbers that divide 12 evenly: 1, 2, 3, 4, 6, 12."),
        ("Which number is composite?", "15", ["13", "11", "17"],
         "15 = 3 × 5. 13, 11, and 17 are prime."),
        ("A common factor of 8 and 12 is…", "4", ["5", "3", "7"],
         "4 divides both 8 and 12. 4 is their greatest common factor."),
        ("The least common multiple of 4 and 6 is…", "12", ["2", "24", "10"],
         "Multiples of 4: 4, 8, 12… Multiples of 6: 6, 12… First shared is 12."),
        ("Which is NOT a factor of 20?", "6", ["4", "5", "10"],
         "20 ÷ 6 is not a whole number. 4, 5, and 10 all divide 20."),
        ("Which is a multiple of 8?", "32", ["18", "20", "28"],
         "8 × 4 = 32."),
        ("Is 9 prime or composite?", "Composite", ["Prime", "Neither", "Even"],
         "9 = 3 × 3, so it is composite (a square number, not prime)."),
    ]
    for row in factors:
        rows.append(row)

    # Equivalent / compare fractions
    fracs = [
        ("Which fraction equals 1/2?", "2/4", ["1/3", "2/3", "3/5"],
         "2/4 means 2 of 4 equal parts — that is the same as half. Multiply 1/2 by 2/2."),
        ("Which fraction equals 1/3?", "2/6", ["1/2", "3/4", "2/5"],
         "2/6 simplifies: divide top and bottom by 2 to get 1/3."),
        ("Which fraction equals 3/5?", "6/10", ["3/10", "5/3", "4/5"],
         "Multiply 3/5 by 2/2: 6/10. Same amount, more pieces."),
        ("Which is greater: 3/5 or 2/5?", "3/5", ["2/5"],
         "Same denominator: the larger numerator is more of the whole. 3/5 > 2/5.", True),
        ("Which is greater: 1/4 or 1/5?", "1/4", ["1/5"],
         "Same numerator: the smaller denominator means bigger pieces. Fourths are larger than fifths.", True),
        ("Which is less: 3/8 or 5/8?", "3/8", ["5/8"],
         "Same denominator: 3 pieces is less than 5 pieces of the same size.", True),
        ("2/3 is equivalent to…", "4/6", ["3/2", "2/6", "5/6"],
         "2/3 × 2/2 = 4/6."),
        ("Simplify 8/12.", "2/3", ["3/4", "8/4", "1/3"],
         "Divide 8 and 12 by 4: 2/3."),
        ("Simplify 6/8.", "3/4", ["2/4", "6/4", "4/8"],
         "Divide 6 and 8 by 2: 3/4."),
        ("Which pair is equivalent?", "3/6 and 1/2", ["1/3 and 1/2", "2/5 and 3/5", "1/4 and 1/3"],
         "3/6 ÷ 3/3 = 1/2. The others are different amounts."),
        ("On a number line, 1/2 is the same as…", "4/8", ["1/8", "3/4", "2/3"],
         "4 of 8 equal jumps is halfway. 4/8 = 1/2."),
        ("Which is closest to 1?", "7/8", ["1/8", "2/8", "3/8"],
         "7/8 is only one eighth away from a whole."),
        ("1 = ? / 5", "5/5", ["1/5", "0/5", "10/5"],
         "Any number over itself is 1. Five fifths make one whole."),
        ("0 = ? / 8", "0/8", ["8/8", "1/8", "8/0"],
         "Zero pieces of anything is 0. 0/8 = 0."),
        ("Which is greater: 5/6 or 4/6?", "5/6", ["4/6"],
         "Same-size sixths: 5 pieces beat 4.", True),
        ("2/8 in simplest form is…", "1/4", ["2/4", "4/8", "1/8"],
         "Divide 2 and 8 by 2: 1/4."),
    ]
    for row in fracs:
        rows.append(row)

    # Add/sub like denominators
    like = [
        ("What is 3/8 + 2/8?", "5/8", ["5/16", "1/8", "6/8"],
         "Same denominator: add numerators. 3+2=5, keep 8: 5/8."),
        ("What is 1/6 + 4/6?", "5/6", ["5/12", "4/6", "1"],
         "1/6 + 4/6 = 5/6."),
        ("What is 5/8 − 2/8?", "3/8", ["3/0", "7/8", "3/16"],
         "Subtract numerators, keep 8: 5−2=3, so 3/8."),
        ("What is 7/10 − 3/10?", "2/5", ["3/10", "10/10", "1/10"],
         "7/10 − 3/10 = 4/10, which simplifies to 2/5."),
        ("What is 2/5 + 2/5?", "4/5", ["4/10", "1", "2/5"],
         "2/5 + 2/5 = 4/5."),
        ("What is 5/6 − 1/6?", "2/3", ["1/6", "6/6", "4/5"],
         "5/6 − 1/6 = 4/6 = 2/3."),
        ("What is 1/4 + 2/4?", "3/4", ["3/8", "2/4", "1"],
         "1/4 + 2/4 = 3/4."),
        ("What is 9/10 − 4/10?", "1/2", ["3/10", "13/10", "4/10"],
         "9/10 − 4/10 = 5/10 = 1/2."),
        ("What is 3/7 + 3/7?", "6/7", ["6/14", "1", "9/7"],
         "3/7 + 3/7 = 6/7."),
        ("What is 4/5 − 1/5?", "3/5", ["3/0", "5/5", "3/10"],
         "4/5 − 1/5 = 3/5."),
        ("3/8 + 3/8 =", "3/4", ["6/16", "9/8", "1/8"],
         "3/8 + 3/8 = 6/8 = 3/4."),
        ("What is 1/3 + 1/3?", "2/3", ["2/6", "1", "1/6"],
         "1/3 + 1/3 = 2/3."),
        ("A pizza has 8 slices. You eat 3, then 2. What fraction is left?", "3/8", ["5/8", "8/8", "1/8"],
         "5 eaten, 3 left: 3/8 of the pizza."),
        ("What is 8/8 − 3/8?", "5/8", ["5/0", "11/8", "1"],
         "8/8 is one whole. 1 − 3/8 = 5/8."),
    ]
    for row in like:
        rows.append(row)

    # Fraction × whole
    fwh = [
        ("What is 3 × 1/4?", "3/4", ["3/12", "4/3", "1"],
         "3 × 1/4 means three fourths: 3/4."),
        ("What is 5 × 1/5?", "1", ["1/25", "6/5", "5"],
         "5 × 1/5 = 5/5 = 1 whole."),
        ("What is 2 × 2/3?", "4/3", ["4/6", "2/3", "1"],
         "2 × 2/3 = 4/3, or 1 1/3."),
        ("What is 4 × 1/8?", "1/2", ["5/8", "1/8", "4/32"],
         "4/8 simplifies to 1/2."),
        ("What is 3 × 2/5?", "6/5", ["5/5", "6/15", "1"],
         "3 × 2/5 = 6/5, or 1 1/5."),
        ("What is 6 × 1/3?", "2", ["1/18", "7/3", "3"],
         "6 thirds make 2 wholes: 6/3 = 2."),
        ("What is 1/2 × 8?", "4", ["16", "4/2", "9/2"],
         "Half of 8 is 4. (1/2)×8 = 8/2 = 4."),
        ("What is 1/4 × 12?", "3", ["16", "48", "8"],
         "A fourth of 12 is 3."),
        ("3 groups of 1/6 is…", "1/2", ["1/18", "4/6", "2/6"],
         "3/6 = 1/2."),
        ("What is 2/3 × 6?", "4", ["12", "8/3", "2"],
         "(2/3)×6 = 12/3 = 4."),
    ]
    for row in fwh:
        rows.append(row)

    # Decimals
    dec = [
        ("0.4 is the same as…", "4/10", ["4/100", "1/4", "40/10"],
         "The first digit after the decimal is tenths. 0.4 = 4 tenths = 4/10."),
        ("0.07 is the same as…", "7/100", ["7/10", "70/100", "7"],
         "The second digit is hundredths. 0.07 = 7 hundredths."),
        ("Which is greater: 0.7 or 0.65?", "0.7", ["0.65"],
         "0.7 = 0.70, and 70 hundredths is more than 65 hundredths.", True),
        ("Which is greater: 0.09 or 0.2?", "0.2", ["0.09"],
         "0.2 = 0.20, which is 20 hundredths. 0.09 is only 9 hundredths.", True),
        ("Write 3/10 as a decimal.", "0.3", ["0.03", "3.10", "0.13"],
         "3 tenths is 0.3."),
        ("Write 25/100 as a decimal.", "0.25", ["2.5", "0.025", "25"],
         "25 hundredths is 0.25."),
        ("0.5 + 0.2 =", "0.7", ["0.07", "0.52", "7"],
         "5 tenths + 2 tenths = 7 tenths = 0.7."),
        ("0.8 − 0.3 =", "0.5", ["0.11", "1.1", "5"],
         "8 tenths − 3 tenths = 5 tenths = 0.5."),
        ("Which digit is in the tenths place in 6.48?", "4", ["6", "8", "0"],
         "Right after the decimal: 4 is tenths, 8 is hundredths."),
        ("Which digit is in the hundredths place in 6.48?", "8", ["4", "6", "0"],
         "Second digit after the decimal is hundredths: 8."),
        ("0.10 is equal to…", "0.1", ["0.01", "1.0", "10"],
         "0.10 is 10 hundredths, which is the same as 1 tenth: 0.1."),
        ("Write 0.09 as a fraction.", "9/100", ["9/10", "90/100", "1/9"],
         "0.09 = 9 hundredths = 9/100."),
        ("1.4 means…", "1 and 4 tenths", ["14 tenths only", "1 and 4 hundredths", "4 and 1 tenth"],
         "The 1 is a whole; the 4 is 4 tenths."),
        ("Which is less: 0.8 or 0.79?", "0.79", ["0.8"],
         "0.8 = 0.80 > 0.79.", True),
        ("0.25 + 0.25 =", "0.5", ["0.50", "0.4", "2.5"],
         "25 hundredths + 25 hundredths = 50 hundredths = 0.5. Wait 0.50 is equivalent — avoid."),
        ("Money $0.45 is how many cents?", "45", ["4.5", "450", "0.45"],
         "One dollar is 100 cents, so $0.45 is 45 cents."),
    ]
    # fix 0.25+0.25 options
    dec[14] = ("0.25 + 0.25 =", "0.5", ["0.4", "2.5", "0.025"],
               "25 hundredths + 25 hundredths = 50 hundredths = 0.5.")
    # 0.10 = 0.1 might be two correct if both listed - we have 0.1 as correct only
    for row in dec:
        rows.append(row)

    # Area / perimeter
    shapes = [
        ("Area of a rectangle 8 by 5?", "40", ["13", "26", "35"],
         "Area = length × width: 8 × 5 = 40 square units."),
        ("Area of a rectangle 12 by 3?", "36", ["15", "30", "18"],
         "12 × 3 = 36 square units."),
        ("Perimeter of a rectangle 8 by 5?", "26", ["40", "13", "18"],
         "Perimeter = 2 × (length + width) = 2 × 13 = 26."),
        ("Perimeter of a square with side 6?", "24", ["36", "12", "18"],
         "Four sides of 6: 6 + 6 + 6 + 6 = 24."),
        ("Area of a square with side 7?", "49", ["28", "14", "21"],
         "Side × side: 7 × 7 = 49 square units."),
        ("A rectangle has area 36 and width 4. Length?", "9", ["32", "40", "8"],
         "Area = l × w, so l = 36 ÷ 4 = 9."),
        ("A rectangle has perimeter 20 and length 6. Width?", "4", ["8", "14", "10"],
         "2(l + w) = 20 → l + w = 10 → 6 + w = 10 → w = 4."),
        ("Area of a rectangle 9 by 6?", "54", ["15", "30", "48"],
         "9 × 6 = 54 square units."),
        ("Perimeter of a rectangle 10 by 2?", "24", ["20", "12", "22"],
         "2 × (10 + 2) = 24."),
        ("A square has area 16. Side length?", "4", ["8", "2", "32"],
         "Side × side = 16, so side = 4 because 4 × 4 = 16."),
        ("Which formula is area of a rectangle?", "length × width", ["2 × (l + w)", "l + w", "l − w"],
         "Area is the space inside: multiply the two side lengths."),
        ("Which formula is perimeter of a rectangle?", "2 × (length + width)", ["l × w", "l + w", "4 × l × w"],
         "Perimeter walks all the way around: two lengths and two widths."),
        ("A garden is 15 ft by 4 ft. Area?", "60", ["19", "38", "45"],
         "15 × 4 = 60 square feet."),
        ("A square patio has side 9 m. Perimeter?", "36", ["81", "18", "27"],
         "4 × 9 = 36 meters around."),
    ]
    for row in shapes:
        rows.append(row)

    # Angles
    angles = [
        ("A right angle measures…", "90°", ["45°", "180°", "360°"],
         "A right angle is a square corner: exactly 90 degrees."),
        ("An angle less than 90° is…", "Acute", ["Obtuse", "Straight", "Right"],
         "Acute means sharp — smaller than a right angle."),
        ("An angle greater than 90° but less than 180° is…", "Obtuse", ["Acute", "Right", "Straight"],
         "Obtuse is a wide-open angle, but not a straight line."),
        ("A straight angle measures…", "180°", ["90°", "360°", "0°"],
         "A straight angle is a straight line: 180°."),
        ("A full turn around a point is…", "360°", ["180°", "90°", "100°"],
         "A full circle is 360 degrees."),
        ("Two right angles make…", "180°", ["90°", "45°", "270°"],
         "90 + 90 = 180 — a straight line."),
        ("Which tool measures angles in degrees?", "Protractor", ["Ruler", "Compass rose", "Thermometer"],
         "A protractor is the half-circle tool marked in degrees."),
        ("An angle of 30° is…", "Acute", ["Obtuse", "Right", "Straight"],
         "30° is less than 90°, so it is acute."),
        ("An angle of 120° is…", "Obtuse", ["Acute", "Right", "Straight"],
         "120° is between 90° and 180°, so obtuse."),
        ("An angle of 90° is…", "Right", ["Acute", "Obtuse", "Straight"],
         "Exactly 90° is a right angle — think of a book corner."),
        ("The four angles of a rectangle are each…", "90°", ["45°", "60°", "180°"],
         "A rectangle has four right angles."),
        ("How many degrees in a triangle’s angles together?", "180°", ["90°", "360°", "270°"],
         "The three interior angles of any triangle add to 180°."),
    ]
    for row in angles:
        rows.append(row)

    # Measurement
    meas = [
        ("How many inches are in 2 feet?", "24", ["12", "36", "20"],
         "1 foot = 12 inches, so 2 × 12 = 24 inches."),
        ("How many feet are in 3 yards?", "9", ["3", "12", "36"],
         "1 yard = 3 feet, so 3 × 3 = 9 feet."),
        ("How many centimeters in 1 meter?", "100", ["10", "1,000", "12"],
         "1 meter = 100 centimeters."),
        ("How many meters in 2 kilometers?", "2,000", ["200", "20", "2"],
         "1 km = 1,000 m, so 2 km = 2,000 m."),
        ("How many minutes in 3 hours?", "180", ["60", "90", "120"],
         "1 hour = 60 minutes, so 3 × 60 = 180."),
        ("How many ounces in 1 pound?", "16", ["8", "12", "10"],
         "1 pound = 16 ounces."),
        ("2 gallons equal how many quarts?", "8", ["4", "2", "16"],
         "1 gallon = 4 quarts, so 2 × 4 = 8 quarts."),
        ("How many millimeters in 5 centimeters?", "50", ["5", "500", "15"],
         "1 cm = 10 mm, so 5 × 10 = 50 mm."),
        ("1 kilogram is how many grams?", "1,000", ["100", "10", "10,000"],
         "1 kg = 1,000 g."),
        ("How many cups in 2 pints?", "4", ["2", "8", "16"],
         "1 pint = 2 cups, so 2 pints = 4 cups."),
    ]
    for row in meas:
        rows.append(row)

    # Multi-digit word / extra ×÷
    words = [
        ("A crate holds 24 boxes of 12 pencils. How many pencils?", "288", ["36", "240", "212"],
         "24 × 12 = 288 pencils."),
        ("168 books are packed 12 to a box. How many boxes?", "14", ["180", "12", "16"],
         "168 ÷ 12 = 14 boxes."),
        ("What is 23 × 11?", "253", ["34", "230", "213"],
         "23 × 10 = 230, plus one more 23 is 253."),
        ("What is 25 × 16?", "400", ["41", "250", "80"],
         "25 × 16 = 25 × (10 + 6) = 250 + 150 = 400."),
        ("What is 144 ÷ 12?", "12", ["132", "16", "10"],
         "12 × 12 = 144, so 144 ÷ 12 = 12."),
        ("What is 18 × 15?", "270", ["33", "180", "225"],
         "18 × 10 = 180 and 18 × 5 = 90; 180 + 90 = 270."),
        ("What is 96 ÷ 8?", "12", ["88", "8", "16"],
         "8 × 12 = 96."),
        ("A baker makes 15 trays of 18 cookies. How many cookies?", "270", ["33", "150", "180"],
         "15 × 18 = 270."),
    ]
    for row in words:
        rows.append(row)

    # Normalize and assign ids
    built = []
    for row in rows:
        if len(row) == 5 and row[4] is True:
            q, c, w, fact = row[0], row[1], row[2], row[3]
            built.append((q, c, w, fact, 2, True))
        else:
            q, c, w, fact = row[0], row[1], row[2], row[3]
            built.append((q, c, w, fact, 2, False))

    # If we have more than ids, trim; if fewer, that's ok if we append extra ids
    return built


def main() -> int:
    data = json.loads(PATH.read_text(encoding="utf-8"))
    keepers = [it for it in data if is_keeper(it["question"])]
    drop_ids = [it["id"] for it in data if not is_keeper(it["question"])]
    print(f"Keepers: {len(keepers)}  Drop ids: {len(drop_ids)}")

    built = new_items([])
    need = TARGET - len(keepers)
    if len(built) < need:
        raise SystemExit(f"Only generated {len(built)} new items; need {need}")
    built = built[:need]

    new_objs = []
    extra_n = 201
    for i, row in enumerate(built):
        q, c, w, fact, diff, binary = row
        qid = drop_ids[i] if i < len(drop_ids) else f"g4-math-{extra_n:03d}"
        if i >= len(drop_ids):
            extra_n += 1
        new_objs.append(item(qid, q, c, w, fact, diff, binary))

    out = keepers + new_objs
    # stable-ish: keepers first then new
    PATH.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(out)} items ({len(keepers)} kept, {len(new_objs)} new)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
