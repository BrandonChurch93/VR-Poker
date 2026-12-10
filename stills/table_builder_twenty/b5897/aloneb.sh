#!/bin/bash
# aloneb.sh <tag> <file...>: each browser test file alone, one after another, on the tree as it stands. One run at a time.
cd /home/user/wt || exit 9
T=$1; shift
for f in "$@"; do
  n=$(basename $f .test.ts); L=/home/user/see/b5897/alone/$n.$T.browser.log
  { echo "HEAD $(git rev-parse HEAD) changes: $(git status --short | wc -l)"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $L
  NO_COLOR=1 npx vitest run --project browser $f >> $L 2>&1
  { echo "EXIT $?"; echo "END $(TZ=America/Denver date '+%-I:%M:%S %p') status $(git status --short | wc -l) disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "Headset: UNKNOWN"; } >> $L
done
