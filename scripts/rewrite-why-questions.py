#!/usr/bin/env python3
"""
Reword soft/opinion-leaning "why" questions toward factual, checkable answers.
Keeps solid science/civics cause-effect items.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

# Map by question stem (normalized) → new question, correct, options, fact
# Applied when question matches (case-insensitive exact after strip)

REWRITES = {
    "why recycle?": {
        "question": "What is one useful result of recycling?",
        "correct": "Materials can be reused and less trash goes to landfills",
        "options": [
            "Materials can be reused and less trash goes to landfills",
            "Toys disappear into space",
            "Trash is required to grow",
            "Recycling erases maps",
        ],
        "fact": "Recycling means sorting used materials so factories can make new products and less waste piles up.",
    },
    "why is recycling a civic habit?": {
        "question": "What does recycling do for shared community resources?",
        "correct": "It reuses materials and reduces waste",
        "options": [
            "It reuses materials and reduces waste",
            "It erases history books",
            "It bans all helpers",
            "It creates more pollution on purpose",
        ],
        "fact": "When communities recycle, materials like paper and metal can be used again instead of being thrown away.",
    },
    "why do we study history?": {
        "question": "What can studying history help us understand?",
        "correct": "What happened in the past and how it shaped today",
        "options": [
            "What happened in the past and how it shaped today",
            "How to forget every map",
            "How to stop asking questions",
            "How to erase all records",
        ],
        "fact": "History is the record of past events — learning it explains how people, places, and rules changed over time.",
    },
    "why do we read?": {
        "question": "What are two common reasons people read?",
        "correct": "To learn information and enjoy stories",
        "options": [
            "To learn information and enjoy stories",
            "To hide from letters",
            "To make books angry",
            "To avoid pictures",
        ],
        "fact": "Reading can teach facts from nonfiction and also let you enjoy characters and plots in stories.",
    },
    "why do good readers ask questions while reading?": {
        "question": "What can asking questions while reading help a reader do?",
        "correct": "Notice details and understand the text more clearly",
        "options": [
            "Notice details and understand the text more clearly",
            "Skip the meaning on purpose",
            "Ignore every picture on purpose",
            "Stop thinking about the story",
        ],
        "fact": "Questions like “Who is this?” or “Why did that happen?” keep your mind active and focused on the text.",
    },
    "why save money (kid idea)?": {
        "question": "What does saving money allow someone to do later?",
        "correct": "Pay for a need or goal in the future",
        "options": [
            "Pay for a need or goal in the future",
            "Throw money away",
            "End every kind of trade",
            "Hide learning from others",
        ],
        "fact": "Saving means keeping some money now so you can use it later for something you need or want.",
    },
    "why do communities have laws?": {
        "question": "What is one purpose of community laws?",
        "correct": "To help keep people safe and treat others fairly",
        "options": [
            "To help keep people safe and treat others fairly",
            "To create chaos on purpose",
            "To hide all maps",
            "To stop all learning",
        ],
        "fact": "Laws are written rules. Communities use them so people know what is allowed and how to treat others.",
    },
    "why do towns have local rules?": {
        "question": "What is one purpose of a town’s local rules?",
        "correct": "To help people stay safe and get along",
        "options": [
            "To help people stay safe and get along",
            "To ban all helpers",
            "To cause confusion on purpose",
            "To stop all learning",
        ],
        "fact": "Local rules cover everyday places like parks and roads so neighbors can share the community safely.",
    },
    "why local rules?": {
        "question": "What is one purpose of local rules?",
        "correct": "Keep people safe and help them get along",
        "options": [
            "Keep people safe and help them get along",
            "Ban helpers",
            "Stop learning",
            "Cause confusion on purpose",
        ],
        "fact": "Local rules are community guidelines for shared places and daily life.",
    },
}


def norm(q: str) -> str:
    return " ".join((q or "").strip().lower().split())


def main() -> int:
    changed_n = 0
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        file_changed = False
        for it in data:
            key = norm(it.get("question") or "")
            if key not in REWRITES:
                continue
            rw = REWRITES[key]
            it["question"] = rw["question"]
            it["correct"] = rw["correct"]
            it["options"] = list(rw["options"])
            it["fact"] = rw["fact"]
            file_changed = True
            changed_n += 1
        if file_changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"updated {path.relative_to(ROOT)}")
    print(f"Rewrote {changed_n} soft why-questions toward factual wording")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
