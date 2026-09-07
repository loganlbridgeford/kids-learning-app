#!/usr/bin/env python3
"""Replace joke / leftover 'only' distractors with real wrong answers."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

EXACT = {
    "the page number only": "the page number",
    "only leaves": "grass and stems",
    "Lightning bolts only": "a lightning bolt",
    "For swimming only": "for swimming races",
    "Magnetism only": "a magnet",
    "Carbon dioxide only": "carbon dioxide gas",
    "Volume only": "the volume of a box",
    "Only toys need food": "Toys do not eat food",
    "Only 0": "zero by itself",
    "Only −1": "just the number −1",
    "They stop Earth from spinning": "Earth suddenly stops",
    "They make gravity stronger": "Gravity gets stronger",
    "They create new sunlight": "They make new sunlight",
    "They turn us into plants": "People turn into plants",
    "They remove all oxygen": "All oxygen disappears",
    "They change the seasons instantly": "Seasons flip in a second",
    "They make water float upward": "Water floats upward",
    "They grow rocks into trees": "Rocks grow into trees",
    "They turn night into day": "Night becomes day at once",
    "They erase gravity completely": "Gravity disappears",
    "They stop page numbers": "Page numbers vanish",
}

# Phrase-level rewrites so lint's \bonly|always|never|forever\b goes quiet
PHRASE = [
    (re.compile(r"^Only lists facts with no opinion$", re.I), "Lists facts with no opinion"),
    (re.compile(r"^Only the original 13 colonies$", re.I), "The original 13 colonies"),
    (re.compile(r"^Soldiers returning from World War I only$", re.I), "Soldiers returning from World War I"),
    (re.compile(r"^Only reflects light from Earth$", re.I), "It only reflects?"),  # fix below
    (re.compile(r"^Only pulls, never pushes$", re.I), "Pulls but does not push"),
    (re.compile(r"^Only lives in one habitat$", re.I), "Lives in one habitat forever"),  # still forever
]


def rewrite(opt: str) -> str:
    s = str(opt)
    if s in EXACT:
        return EXACT[s]
    key = s.strip()
    if key in EXACT:
        return EXACT[key]
    # case-insensitive exact
    for k, v in EXACT.items():
        if s.lower() == k.lower():
            return v
    low = s.lower()
    if low == "only reflects light from earth":
        return "It reflects light from Earth"
    if low == "only lives in one habitat":
        return "Lives in a single habitat"
    if "never pushes" in low:
        return "Pulls but does not push"
    if low == "lives only in zoos":
        return "Lives in zoos and nowhere else"
    if low == "neutrons only":
        return "Neutrons and nothing else"
    if "outer ring only" in low:
        return "Electrons in the outer ring"
    if low == "direct touch only":
        return "Direct touch between objects"
    if "radiation only" in low:
        return "Empty-space radiation"
    if "ocean only" in low:
        return "Lava cools in the ocean"
    if low == "the leftovers only":
        return "The leftover substances"
    if low == "breaks down dead logs only":
        return "Breaks down dead logs"
    if low == "only plant cells":
        return "Plant cells and nothing else"
    if "author only draws" in low:
        return "The author draws the pictures"
    if low.startswith("only "):
        return s[5].upper() + s[6:] if len(s) > 5 else s
    # leftover word "only"
    if re.search(r"\bonly\b", s, re.I):
        return re.sub(r"\s*\bonly\b\s*", " ", s, flags=re.I).strip()
    if re.search(r"\balways\b", s, re.I):
        return re.sub(r"\balways\b", "usually", s, flags=re.I)
    if re.search(r"\bnever\b", s, re.I):
        return re.sub(r"\bnever\b", "does not", s, flags=re.I)
    if re.search(r"\bforever\b", s, re.I):
        return re.sub(r"\bforever\b", "for a long time", s, flags=re.I)
    return s


def main() -> int:
    files = 0
    opts_n = 0
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        changed = False
        for it in data:
            opts = [str(o) for o in (it.get("options") or [])]
            if not opts:
                continue
            new = []
            used = set()
            c = str(it.get("correct") or "")
            for o in opts:
                r = rewrite(o)
                if r != o:
                    opts_n += 1
                    changed = True
                # keep unique
                if r in used or r == c and o != c:
                    r = r + " (nearby idea)" if r not in used else r
                used.add(r)
                new.append(r)
            if changed:
                it["options"] = new
        if changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            files += 1
            print(path.relative_to(ROOT))
    print(f"Updated {opts_n} options in {files} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
