#!/usr/bin/env python3
"""Audit question banks for junk distractors and weak fun facts."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

JUNK_PHRASES = [
    "They stop Earth from spinning",
    "They make gravity stronger",
    "They create new sunlight",
    "They turn us into plants",
    "They remove all oxygen",
    "They change the seasons instantly",
    "They make water float upward",
    "They grow rocks into trees",
    "They turn night into day",
    "They erase gravity completely",
    "They stop page numbers",
]

WEAK_FACT_RE = re.compile(
    r"Connect the science idea|^Remember: [^.]+\.\s*$|Language tip:|Reading tip:|History fact:",
    re.I,
)

BIGGER_RE = re.compile(r"Which is (bigger|larger|smaller):\s*\d+\s+or\s*\d+", re.I)


def main() -> int:
    issues = []
    for path in sorted(DATA.rglob("*.json")):
        rel = str(path.relative_to(ROOT))
        for it in json.loads(path.read_text(encoding="utf-8")):
            qid = it.get("id", "?")
            q = it.get("question") or ""
            opts = [str(o) for o in (it.get("options") or [])]
            fact = (it.get("fact") or "").strip()

            for o in opts:
                if o in JUNK_PHRASES:
                    issues.append((rel, qid, "junk_option", o, q[:60]))

            if BIGGER_RE.search(q) and len(opts) != 2:
                issues.append((rel, qid, "binary_not_two", str(len(opts)), q[:60]))

            if WEAK_FACT_RE.search(fact):
                issues.append((rel, qid, "weak_fact", fact[:50], q[:60]))

    print(f"Audit issues: {len(issues)}")
    for row in issues[:30]:
        print("  ", row)
    if len(issues) > 30:
        print(f"  ... and {len(issues) - 30} more")
    return 1 if issues else 0


if __name__ == "__main__":
    sys.exit(main())
