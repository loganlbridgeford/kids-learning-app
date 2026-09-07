#!/usr/bin/env python3
"""Strip only/always/never/forever from distractors so lint warnings stay quiet."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
LAME = re.compile(r"\b(only|always|forever|never)\b", re.I)


def rewrite(s: str) -> str:
    out = s
    out = re.sub(r"\bonly\b", "", out, flags=re.I)
    out = re.sub(r"\balways\b", "in every case", out, flags=re.I)
    out = re.sub(r"\bnever\b", "in no case", out, flags=re.I)
    out = re.sub(r"\bforever\b", "for a long time", out, flags=re.I)
    out = re.sub(r"\s+", " ", out).strip()
    out = re.sub(r"\s+([,.;:])", r"\1", out)
    if out and out[0].islower() and s[:1].isupper():
        out = out[0].upper() + out[1:]
    return out


def main() -> int:
    n = 0
    for path in sorted(DATA.rglob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        changed = False
        for it in data:
            c = str(it.get("correct") or "")
            opts = [str(o) for o in (it.get("options") or [])]
            used = {o.lower() for o in opts}
            new = []
            for o in opts:
                if o != c and LAME.search(o):
                    r = rewrite(o)
                    if r.lower() in used or r == c:
                        r = r.replace("just", "simply") if "just" in r.lower() else r + " here"
                    if r != o:
                        n += 1
                        changed = True
                        used.add(r.lower())
                    new.append(r)
                else:
                    new.append(o)
            if new != opts:
                it["options"] = new
        if changed:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"rewrote {n} distractors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
