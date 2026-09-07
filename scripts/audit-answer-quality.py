#!/usr/bin/env python3
"""Audit question banks for silly/redundant answer options. Writes NDJSON debug logs."""
from __future__ import annotations

import json
import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
LOG_PATH = ROOT / ".cursor" / "debug-53fcb0.log"
SESSION = "53fcb0"

ARTIFACT_RE = re.compile(
    r"\bwrong mid\b|\bwrong here\b|\bwrong\b$|that is not a|inverted wrong",
    re.I,
)
HEAT_PHRASE = "They trap heat near our bodies"
QUALIFIED_SHAPE_RE = re.compile(r"rectangle that is not", re.I)


def log(hypothesis_id: str, location: str, message: str, data: dict) -> None:
    entry = {
        "sessionId": SESSION,
        "timestamp": int(time.time() * 1000),
        "hypothesisId": hypothesis_id,
        "location": location,
        "message": message,
        "data": data,
    }
    LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    with LOG_PATH.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry) + "\n")


def main() -> int:
    counts = {"H1": 0, "H2": 0, "H3": 0, "H4": 0}
    total = 0

    for path in sorted(DATA.rglob("*.json")):
        rel = str(path.relative_to(ROOT))
        for it in json.loads(path.read_text(encoding="utf-8")):
            qid = it.get("id", "?")
            q = it.get("question", "")
            correct = str(it.get("correct", ""))
            opts = [str(o) for o in (it.get("options") or [])]

            for o in opts:
                if ARTIFACT_RE.search(o):
                    counts["H1"] += 1
                    total += 1
                    log("H1", f"{rel}:{qid}", "generator artifact option", {
                        "file": rel, "id": qid, "question": q[:80], "option": o,
                    })

                if QUALIFIED_SHAPE_RE.search(o):
                    counts["H2"] += 1
                    total += 1
                    log("H2", f"{rel}:{qid}", "qualified shape distractor", {
                        "file": rel, "id": qid, "question": q, "option": o,
                    })

            if HEAT_PHRASE in opts and correct != HEAT_PHRASE:
                counts["H3"] += 1
                total += 1
                log("H3", f"{rel}:{qid}", "misused coat-heat distractor", {
                    "file": rel, "id": qid, "question": q[:80], "correct": correct,
                })

            if "inverted wrong" in " ".join(opts).lower():
                counts["H4"] += 1
                total += 1
                log("H4", f"{rel}:{qid}", "density placeholder distractor", {
                    "file": rel, "id": qid, "question": q[:80], "options": opts,
                })

    log("SUMMARY", "audit-answer-quality.py", "audit complete", {
        "counts": counts, "totalIssues": total,
    })
    print(f"Audit complete: {total} issues")
    for k, v in counts.items():
        print(f"  {k}: {v}")
    print(f"Log: {LOG_PATH}")
    return 0 if total == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
