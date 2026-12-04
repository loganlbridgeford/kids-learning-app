#!/bin/sh
# Turn assets/game-art/**/*.webp.b64 into binary .webp files and point
# manifest.json file fields at those binaries. A data URI that matches a
# decoded file in another folder becomes a relative path (Noah's knight
# points at ../knight/knight.webp). Safe to re-run.
set -eu
root=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
art="$root/assets/game-art"
if [ ! -d "$art" ]; then
  echo "no $art" >&2
  exit 1
fi

python3 - "$art" << 'PY'
import base64, hashlib, json, os, sys
from pathlib import Path

art = Path(sys.argv[1])
decoded = {}

for b64_path in sorted(art.rglob("*.webp.b64")):
    raw = b64_path.read_text().strip()
    if raw.startswith("data:"):
        raw = raw.split(",", 1)[1]
    data = base64.b64decode(raw)
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise SystemExit("not a webp: " + str(b64_path))
    dest = b64_path.with_suffix("")  # knight.webp.b64 -> knight.webp
    dest.write_bytes(data)
    decoded[hashlib.sha256(data).hexdigest()] = dest
    print("decoded", dest.relative_to(art.parent.parent), len(data))

def rel(from_dir, target):
    return Path(os.path.relpath(target, from_dir)).as_posix()

def rewrite(node, manifest_dir):
    changed = False
    if isinstance(node, dict):
        file_val = node.get("file")
        if isinstance(file_val, str) and file_val.startswith("data:"):
            payload = file_val.split(",", 1)[1]
            data = base64.b64decode(payload)
            digest = hashlib.sha256(data).hexdigest()
            target = decoded.get(digest)
            if target is None:
                raise SystemExit("data URI in " + str(manifest_dir) + " has no matching .b64")
            node["file"] = rel(manifest_dir, target)
            changed = True
        for value in node.values():
            if rewrite(value, manifest_dir):
                changed = True
    elif isinstance(node, list):
        for value in node:
            if rewrite(value, manifest_dir):
                changed = True
    return changed

for manifest_path in sorted(art.rglob("manifest.json")):
    if manifest_path.parent == art:
        continue
    data = json.loads(manifest_path.read_text())
    rewrite(data, manifest_path.parent)
    manifest_path.write_text(json.dumps(data, indent=2) + "\n")
    print("manifest", manifest_path.relative_to(art.parent.parent))

for b64_path in sorted(art.rglob("*.webp.b64")):
    b64_path.unlink()
    print("removed", b64_path.relative_to(art.parent.parent))
PY
