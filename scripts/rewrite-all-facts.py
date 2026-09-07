#!/usr/bin/env python3
"""
Rewrite fun facts so every question has a specific teaching fact.
Run: python3 scripts/rewrite-all-facts.py
"""
from __future__ import annotations

import importlib.util
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SCRIPTS = ROOT / "scripts"

sys.path.insert(0, str(SCRIPTS))
from answer_facts import is_generic_fact, lookup_answer_fact, contextual_fact  # noqa: E402
from teaching_facts import best_teaching_fact, is_weak_fact, wrong_topic  # noqa: E402

_spec = importlib.util.spec_from_file_location(
    "phase_e_content", SCRIPTS / "phase-e-content.py"
)
_pec = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_pec)

ARITH_RE = _pec.ARITH_RE
STEM_FACTS = _pec.STEM_FACTS
arith_result = _pec.arith_result
normalize_stem = _pec.normalize_stem
teaching_fact = _pec.teaching_fact


def math_specific_fact(q: str, c: str) -> str | None:
    m = ARITH_RE.search(q)
    if not m:
        return None
    a, op, b = int(m.group(1)), m.group(2), int(m.group(3))
    r = arith_result(a, op, b)
    if r is None or str(r) != str(c).strip():
        return None
    if op == "+":
        if b == 0:
            return f"{a} plus 0 equals {c}. Adding zero does not change the amount."
        return f"{a} plus {b} equals {c}. Adding joins the two amounts together."
    if op in ("-", "−"):
        if b == 0:
            return f"{a} minus 0 equals {c}. Taking away zero leaves the number unchanged."
        return f"{a} minus {b} equals {c}. Start with {a}, take away {b}."
    if op in ("×", "*"):
        if a == 1 or b == 1:
            return f"{a} times {b} equals {c}. Multiplying by 1 keeps the number the same."
        return f"{a} times {b} equals {c}. That is {a} groups of {b}."
    if op in ("÷", "/"):
        if b == 1:
            return f"{a} divided by 1 equals {c}. Dividing by 1 leaves the number unchanged."
        return f"{a} divided by {b} equals {c}. {b} fits into {a} exactly {c} times."
    return None


def specific_fact(it: dict, subject: str) -> str:
    q = it.get("question") or ""
    c = str(it.get("correct") or "").strip()
    # Teaching-fact engine first — never STEM_FACTS wrappers
    taught = best_teaching_fact(subject, q, c)
    if taught and not is_weak_fact(taught):
        return taught

    if subject == "math":
        m = math_specific_fact(q, c)
        if m:
            return m

    answer_fact = lookup_answer_fact(subject, c, q)
    if answer_fact and not is_generic_fact(answer_fact) and not is_weak_fact(answer_fact):
        return answer_fact

    fact = teaching_fact(it, subject)
    if is_generic_fact(fact) or is_weak_fact(fact):
        return contextual_fact(q, c, subject)
    return fact


def needs_rewrite(fact: str, subject: str, q: str, c: str) -> bool:
    fl = (fact or "").lower()
    if "because the question asks" in fl or "that matches this question" in fl:
        return True
    if "is the answer because" in fl:
        return True
    if is_generic_fact(fact) or is_weak_fact(fact) or wrong_topic(q, fact):
        return True
    if subject == "math":
        m = ARITH_RE.search(q)
        if m:
            a, op, b = m.group(1), m.group(2), m.group(3)
            if a not in fact and b not in fact and str(c) not in fact:
                return True
    if len((fact or "").strip()) < 30:
        return True
    return False


def rewrite_item(it: dict, subject: str) -> bool:
    q = it.get("question") or ""
    c = str(it.get("correct") or "").strip()
    fact = it.get("fact") or ""

    if not needs_rewrite(fact, subject, q, c):
        return False

    new_fact = specific_fact(it, subject)
    if new_fact and new_fact.strip() and new_fact != fact:
        it["fact"] = new_fact.strip()
        return True
    return False


def main() -> int:
    total = 0
    changed = 0
    for path in sorted(DATA.rglob("*.json")):
        subject = path.stem
        data = json.loads(path.read_text(encoding="utf-8"))
        file_changed = 0
        for it in data:
            total += 1
            if rewrite_item(it, subject):
                file_changed += 1
        if file_changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"{path.relative_to(ROOT)}: {file_changed} facts rewritten")
            changed += file_changed
    print("=" * 60)
    print(f"Questions: {total}  Rewritten: {changed}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
