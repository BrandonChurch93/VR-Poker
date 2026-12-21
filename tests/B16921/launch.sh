#!/usr/bin/env bash
# Only after independent approval on a GPU host. No provider or billing command here.
set -euo pipefail
cd "$(dirname "$0")"
test -n "${1:-}" && test ! -e "$1"
test "$(df -B1 --output=avail . |tail -1)" -ge 5368709120
test -x node_modules/.bin/playwright-core
node --check run.mjs
date -Is
time timeout -k 5 415 node run.mjs "$PWD/site" "$1"
date -Is
