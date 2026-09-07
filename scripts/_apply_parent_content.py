#!/usr/bin/env python3
"""Apply parent-reported content rewrites (K reading, G3 English, history)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save(path, items):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2, ensure_ascii=False)
        f.write("\n")


def apply(path, replacements):
    items = load(path)
    by_id = {q["id"]: i for i, q in enumerate(items)}
    applied, missing = [], []
    for obj in replacements:
        qid = obj["id"]
        if qid not in by_id:
            missing.append(qid)
            continue
        items[by_id[qid]] = obj
        applied.append(qid)
    save(path, items)
    return applied, missing


K_READING = json.loads(Path(__file__).with_name("_k_reading_rewrites.json").read_text())
G3_ENGLISH = json.loads(Path(__file__).with_name("_g3_english_rewrites.json").read_text())
HISTORY = json.loads(Path(__file__).with_name("_history_rewrites.json").read_text())


def main():
    a, m = apply(DATA / "prek/reading.json", K_READING)
    print(f"K reading applied {len(a)} missing {m}")

    a, m = apply(DATA / "grade3/english.json", G3_ENGLISH)
    print(f"G3 English applied {len(a)} missing {m}")

    # Clearer stem so text-speak options look intentional, not broken
    g3 = load(DATA / "grade3/english.json")
    for q in g3:
        if q["id"] == "g3-eng-024":
            q["question"] = "Which sentence is written in school English, not text-message shortcuts?"
            q["fact"] = (
                "School writing uses full words and polite sentences: "
                "“Please submit your homework tomorrow.” Text shortcuts like “plz” and “ur” are for messages, not classwork."
            )
    save(DATA / "grade3/english.json", g3)

    # Junk distractors still in KEEP K items
    k = load(DATA / "prek/reading.json")
    junk = {"the dedication page", "a random last sentence", "a random last sentence."}
    for q in k:
        opts = q.get("options") or []
        if any(str(o).strip().lower() in junk for o in opts):
            q["options"] = [
                "A talking dragon" if str(o).strip().lower() in junk else o
                for o in opts
            ]
            if q["options"].count("A talking dragon") > 1:
                # unique-ify extra junk slots
                seen = 0
                fixed = []
                extras = ["A blank page", "A lunchbox", "A parking lot"]
                ei = 0
                for o in q["options"]:
                    if o == "A talking dragon":
                        seen += 1
                        fixed.append(o if seen == 1 else extras[min(ei, len(extras) - 1)])
                        if seen > 1:
                            ei += 1
                    else:
                        fixed.append(o)
                q["options"] = fixed
    save(DATA / "prek/reading.json", k)

    hist_map = {}
    for obj in HISTORY:
        hist_map[obj["id"]] = obj
    files = {
        "prek": DATA / "prek/history.json",
        "grade1": DATA / "grade1/history.json",
        "grade2": DATA / "grade2/history.json",
        "grade3": DATA / "grade3/history.json",
        "grade4": DATA / "grade4/history.json",
        "grade5": DATA / "grade5/history.json",
        "grade6": DATA / "grade6/history.json",
    }
    remaining = dict(hist_map)
    for label, path in files.items():
        items = load(path)
        n = 0
        for i, q in enumerate(items):
            if q["id"] in remaining:
                items[i] = remaining.pop(q["id"])
                n += 1
        save(path, items)
        if n:
            print(f"{label} history applied {n}")
    if remaining:
        print("history missing", list(remaining))
    else:
        print("history all applied")


if __name__ == "__main__":
    main()
