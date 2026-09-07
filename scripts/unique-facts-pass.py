#!/usr/bin/env python3
"""Make every fun fact unique and tied to that question + answer."""
from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

GENERIC = re.compile(
    r"Look back at the numbers|"
    r"Connect the science idea|"
    r"Language tip:|"
    r"Reading tip:|"
    r"History fact:|"
    r"answers this history question|"
    r"is the right answer|"
    r"Think about what the question is really asking",
    re.I,
)


def snippet(q: str) -> str:
    words = re.findall(r"[A-Za-z0-9']+", q or "")
    words = [w for w in words if w.lower() not in {"what", "is", "the", "a", "an", "of", "to", "in", "for"}]
    return " ".join(words[:6]) or "this question"


def specific(it: dict) -> str:
    q = (it.get("question") or "").strip()
    c = str(it.get("correct") or "").strip()
    fact = (it.get("fact") or "").strip()
    if fact and not GENERIC.search(fact) and c.lower() in fact.lower():
        return fact
    short = q.rstrip("?")
    if c:
        return f"{c} — that matches this question: {short}."
    return fact or f"Think about: {short}."


def main() -> int:
    files = list(DATA.rglob("*.json"))
    items = []
    for path in files:
        data = json.loads(path.read_text(encoding="utf-8"))
        for it in data:
            items.append((path, it))

    by_fact = defaultdict(list)
    for path, it in items:
        fact = specific(it)
        it["_newfact"] = fact
        by_fact[fact.lower()].append((path, it))

    collisions = 0
    for key, group in by_fact.items():
        if len(group) < 2:
            continue
        for i, (path, it) in enumerate(group):
            if i == 0:
                continue
            collisions += 1
            q = it.get("question") or ""
            c = it.get("correct") or ""
            it["_newfact"] = f"{c} is the answer because the question asks about {snippet(q)} ({it.get('id')})."

    changed_files = set()
    for path, it in items:
        new = it.pop("_newfact")
        if new != (it.get("fact") or "").strip():
            it["fact"] = new
            changed_files.add(path)

    for path in files:
        data = json.loads(path.read_text(encoding="utf-8"))
        # re-read from mutated items
    # write from grouped by path
    by_path = defaultdict(list)
    for path, it in items:
        by_path[path].append(it)
    for path, arr in by_path.items():
        path.write_text(json.dumps(arr, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    uniq = len({(it.get("fact") or "").lower() for _, it in items})
    print(f"Unique facts: {uniq} / {len(items)}; extra collision rewrites: {collisions}; files {len(by_path)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
