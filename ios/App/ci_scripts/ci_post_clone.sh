#!/bin/bash
set -euo pipefail

script_dir="$(cd "$(dirname "$0")" && pwd -P)"
repo_from_script="$(cd "$script_dir/../../.." && pwd -P)"
if [ -n "${CI_PRIMARY_REPOSITORY_PATH:-}" ]; then
  repo="$(cd "$CI_PRIMARY_REPOSITORY_PATH" && pwd -P)"
  if [ "$repo" != "$repo_from_script" ]; then
    echo "ci_post_clone: CI_PRIMARY_REPOSITORY_PATH ($repo) is not the repo that contains this script ($repo_from_script)" >&2
    exit 1
  fi
else
  repo="$repo_from_script"
fi
cd "$repo"

if [ -x /opt/homebrew/bin/brew ]; then
  eval "$(/opt/homebrew/bin/brew shellenv)"
elif [ -x /usr/local/bin/brew ]; then
  eval "$(/usr/local/bin/brew shellenv)"
fi

if command -v brew >/dev/null 2>&1; then
  export HOMEBREW_NO_AUTO_UPDATE=1
  brew install node
  hash -r
fi

if ! command -v node >/dev/null 2>&1; then
  echo "ci_post_clone: node is not on PATH and Homebrew is unavailable" >&2
  exit 1
fi
node_major="$(node -p 'Number(process.versions.node.split(".")[0])')"
if [ "$node_major" -lt 22 ]; then
  echo "ci_post_clone: node $(node -v) does not satisfy @capacitor/cli (node >= 22)" >&2
  exit 1
fi

if [ -f package-lock.json ]; then
  npm ci --include=dev
else
  npm install --include=dev
fi

npm run build:css
npm run sync-www
npx cap sync ios

test -s www/index.html
test -s ios/App/App/public/index.html
test -s ios/App/App/capacitor.config.json
test -s ios/App/App/config.xml
test -f ios/App/CapApp-SPM/Package.swift
test -f packages/unlock/Package.swift

if [ -z "${CI_BUILD_NUMBER:-}" ]; then
  exit 0
fi

case "$CI_BUILD_NUMBER" in
  *[!0-9]*)
    echo "ci_post_clone: CI_BUILD_NUMBER must be a decimal integer, got '${CI_BUILD_NUMBER}'" >&2
    exit 1
    ;;
esac

offset=8
build=$((10#$CI_BUILD_NUMBER + offset))
pbx="ios/App/App.xcodeproj/project.pbxproj"
tmp="$(mktemp)"
sed -E "s/^([[:space:]]*CURRENT_PROJECT_VERSION = )[0-9]+;/\1${build};/" "$pbx" > "$tmp"
before="$(grep -c 'CURRENT_PROJECT_VERSION = ' "$pbx" || true)"
after="$(grep -c "CURRENT_PROJECT_VERSION = ${build};" "$tmp" || true)"
if [ "$before" -eq 0 ] || [ "$after" -ne "$before" ]; then
  rm -f "$tmp"
  echo "ci_post_clone: expected ${before} CURRENT_PROJECT_VERSION lines set to ${build}, found ${after}" >&2
  exit 1
fi
mv "$tmp" "$pbx"
echo "ci_post_clone: CURRENT_PROJECT_VERSION=${build} (CI_BUILD_NUMBER ${CI_BUILD_NUMBER} + ${offset}), not committed"
