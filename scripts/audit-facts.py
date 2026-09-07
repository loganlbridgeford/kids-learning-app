#!/usr/bin/env python3
"""
Audit fun fact quality across all question banks.
Run: python3 scripts/audit-facts.py
Writes: scripts/audit-facts-report.json
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
REPORT = ROOT / "scripts" / "audit-facts-report.json"
SCRIPTS = ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS))
from answer_facts import is_generic_fact  # noqa: E402

WEAK_FACT_RE = re.compile(
    r"Connect the science idea|"
    r"Connect the .* idea|"
    r"^Remember: [^.]+\.\s*$|"
    r"Yes — \d+\. (Division|Subtraction|Multiplication|Addition) asks|"
    r"is the correct English choice for this grammar|"
    r"answers this science question about|"
    r"fits the reading idea asked|"
    r"is the answer because it matches the people|"
    r"best matches what the question is asking|"
    r"Look at the numbers in the question and check your work|"
    r"^The answer is \d+ for this math question\.?$",
    re.I | re.M,
)

ARITH_RE = re.compile(r"What is\s+(\d+)\s*([+\-−×*÷/])\s*(\d+)\s*\??", re.I)


def audit_item(path: Path, it: dict) -> list[dict]:
    issues = []
    qid = it.get("id", "?")
    q = it.get("question") or ""
    c = str(it.get("correct") or "")
    fact = (it.get("fact") or "").strip()
    subject = path.stem

    if not fact:
        issues.append({"reason": "missing fact", "severity": "error"})
        return issues

    if len(fact) < 24:
        issues.append({"reason": f"too short ({len(fact)} chars)", "severity": "error"})

    if WEAK_FACT_RE.search(fact) or is_generic_fact(fact):
        issues.append({"reason": "generic/weak pattern", "severity": "error"})

    if fact.lower() == c.lower():
        issues.append({"reason": "fact is only the correct answer", "severity": "warn"})

    if subject == "math":
        m = ARITH_RE.search(q)
        if m:
            a, op, b = m.group(1), m.group(2), m.group(3)
            if a not in fact and b not in fact and c not in fact:
                issues.append({"reason": "math fact missing operands/result", "severity": "error"})

    return issues


def main() -> int:
    rows = []
    errors = 0
    warnings = 0
    total = 0

    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for it in data:
            total += 1
            for issue in audit_item(path, it):
                row = {
                    "path": str(path.relative_to(ROOT)),
                    "id": it.get("id"),
                    "question": (it.get("question") or "")[:100],
                    "correct": it.get("correct"),
                    "fact": (it.get("fact") or "")[:120],
                    **issue,
                }
                rows.append(row)
                if issue["severity"] == "error":
                    errors += 1
                else:
                    warnings += 1

    REPORT.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Audit complete: {total} questions, {errors} errors, {warnings} warnings")
    print(f"Report: {REPORT.relative_to(ROOT)}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
