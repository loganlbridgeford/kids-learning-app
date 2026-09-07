#!/bin/bash
# Copy the static web app into www/ for Capacitor (no node_modules, no unused fight variants).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/www"

rm -rf "$DEST"
mkdir -p "$DEST"

copy_tree() {
  local src="$1"
  local name
  name="$(basename "$src")"
  if [ -d "$src" ]; then
    mkdir -p "$DEST/$name"
    rsync -a --delete \
      --exclude '.DS_Store' \
      --exclude '_original_opaque' \
      --exclude 'keyframes' \
      --exclude 'video/knight_b' \
      --exclude 'video/knight_n' \
      --exclude 'app.txt' \
      --exclude 'tailwind-input.css' \
      "$src/" "$DEST/$name/"
  else
    cp "$src" "$DEST/$name"
  fi
}

for item in index.html privacy.html manifest.webmanifest favicon.png apple-touch-icon.png css js data assets vendor; do
  if [ -e "$ROOT/$item" ]; then
    copy_tree "$ROOT/$item"
  fi
done

echo "www ready ($(du -sh "$DEST" | awk '{print $1}'))"
