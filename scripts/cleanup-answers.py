#!/usr/bin/env python3
"""Fix known silly/redundant answer options across question banks."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

HEAT_PHRASE = "They trap heat near our bodies"
GENERIC_WRONG_POOL = [
    "They stop Earth from spinning",
    "They make gravity stronger",
    "They turn us into plants",
    "They create new sunlight",
]

REPLACEMENTS = {
    "Rectangle that is not a square": "Rectangle",
    "She is my Friend wrong mid": "She is My friend.",
    "I likes apples wrong": "I likes apples.",
    "Volume per unit mass inverted wrong here": "Volume per unit mass",
}

FACT_FIXES = {
    ("data/prek/math.json", "prek-math-011"): (
        "Yes — Square. A square has four equal sides and four equal corners."
    ),
}


def fix_file(path: Path) -> int:
    rel = str(path.relative_to(ROOT))
    data = json.loads(path.read_text(encoding="utf-8"))
    changed = 0
    pool_i = 0

    for it in data:
        qid = it.get("id", "")
        opts = it.get("options")
        if not isinstance(opts, list):
            continue
        correct = str(it.get("correct", ""))

        new_opts = []
        for o in opts:
            s = str(o)
            if s in REPLACEMENTS:
                candidate = REPLACEMENTS[s]
            elif s == HEAT_PHRASE and correct != HEAT_PHRASE:
                candidate = None
                for j in range(len(GENERIC_WRONG_POOL)):
                    pick = GENERIC_WRONG_POOL[(pool_i + j) % len(GENERIC_WRONG_POOL)]
                    if pick not in opts and pick not in new_opts:
                        candidate = pick
                        pool_i += j + 1
                        break
                if candidate is None:
                    candidate = "They remove all oxygen"
                pool_i += 1
            else:
                candidate = s
            new_opts.append(candidate)

        if new_opts != opts:
            it["options"] = new_opts

        key = (rel, qid)
        if key in FACT_FIXES and it.get("fact") != FACT_FIXES[key]:
            it["fact"] = FACT_FIXES[key]
            changed += 1

        # Density questions: replace off-topic coat phrase after generic pool pass
        if qid in ("g5-sci-114", "g6-sci-026") and correct == "Mass per unit volume":
            opts2 = it.get("options") or []
            if "They trap heat near our bodies" in opts2 or any(
                x in opts2 for x in GENERIC_WRONG_POOL[:2]
            ):
                it["options"] = [
                    "Volume per unit mass",
                    "How much space something takes up",
                    "Mass per unit volume",
                    "Temperature",
                ]
                changed += 1

    if changed:
        path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return changed


def main() -> int:
    total = 0
    for path in sorted(DATA.rglob("*.json")):
        n = fix_file(path)
        if n:
            print(f"{path.relative_to(ROOT)}: {n} fixes")
            total += n
    print(f"Total fixes: {total}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
