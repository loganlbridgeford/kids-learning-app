#!/usr/bin/env python3
"""
Rewrite weak / wrapper fun facts into real teaching facts.

Run: python3 scripts/rewrite-teaching-facts.py
     python3 scripts/rewrite-teaching-facts.py --all   # also refresh already-ok facts
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SCRIPTS = ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS))

from teaching_facts import (  # noqa: E402
    best_teaching_fact,
    is_weak_fact,
    math_fact,
    wrong_topic,
)


def should_rewrite(old: str, question: str, correct: str, subject: str, force_all: bool) -> bool:
    if force_all:
        return True
    if is_weak_fact(old):
        return True
    if wrong_topic(question, old):
        return True
    if subject == "math":
        mf = math_fact(question, correct)
        if mf and mf != old:
            return True
    return False


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--all", action="store_true", help="Refresh every fact, not only weak ones")
    args = ap.parse_args()

    total = 0
    changed = 0
    still_weak = 0
    by_file: list[tuple[str, int]] = []

    for path in sorted(DATA.rglob("*.json")):
        subject = path.stem
        data = json.loads(path.read_text(encoding="utf-8"))
        file_changed = 0
        for it in data:
            total += 1
            q = it.get("question") or ""
            c = str(it.get("correct") or "").strip()
            old = it.get("fact") or ""
            if not should_rewrite(old, q, c, subject, args.all):
                if is_weak_fact(old):
                    still_weak += 1
                continue
            new = best_teaching_fact(subject, q, c).strip()
            if not new:
                still_weak += 1
                continue
            if new != old:
                it["fact"] = new
                file_changed += 1
            if is_weak_fact(new):
                still_weak += 1
        if file_changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            rel = str(path.relative_to(ROOT))
            print(f"{rel}: {file_changed} facts rewritten")
            by_file.append((rel, file_changed))
            changed += file_changed

    print("=" * 60)
    print(f"Questions: {total}  Rewritten: {changed}  Still-weak-new: {still_weak}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
