#!/usr/bin/env python3
"""Remove duplicate options introduced by cleanup; pick unused generic distractors."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

EXTRA_POOL = [
    "Not quite",
    "Something else",
    "A different answer",
    "Try another",
    "None of these",
]


def dedupe_options(opts: list[str]) -> list[str]:
    seen: set[str] = set()
    out: list[str] = []
    pool_i = 0
    for o in opts:
        if o not in seen:
            seen.add(o)
            out.append(o)
            continue
        # duplicate — substitute
        replacement = None
        while pool_i < len(EXTRA_POOL):
            candidate = EXTRA_POOL[pool_i]
            pool_i += 1
            if candidate not in seen:
                replacement = candidate
                break
        if replacement is None:
            replacement = f"Something else ({len(seen)})"
        seen.add(replacement)
        out.append(replacement)
    return out


def main() -> int:
    fixed = 0
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        changed = False
        for it in data:
            opts = it.get("options")
            if not isinstance(opts, list):
                continue
            str_opts = [str(o) for o in opts]
            if len(str_opts) == len(set(str_opts)):
                continue
            it["options"] = dedupe_options(str_opts)
            changed = True
            fixed += 1
        if changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Fixed duplicate options in {fixed} questions")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
