#!/bin/bash
# laugh_peak.sh CHECKOUT OUT.txt : laugh_peak.probe.ts run in CHECKOUT (a scratch worktree with node_modules, nothing drawing in it) as
# tests/zz.laugh-peak.test.ts, then taken out. Prints the LAUGHPEAK lines, the checkout's commit and how many of its files differ after (0).
here=$(cd "$(dirname "$0")" && pwd)
cd "$1" || exit 1
before=$(git status --short | wc -l)
cp "$here/laugh_peak.probe.ts" tests/zz.laugh-peak.test.ts
npx vitest run tests/zz.laugh-peak.test.ts > "$2" 2>&1
rm -f tests/zz.laugh-peak.test.ts
sed 's/\x1b\[[0-9;]*m//g' "$2" | grep -E "^LAUGHPEAK|Tests |Error|error" | cut -c1-1500
echo "checkout $(git rev-parse HEAD), changed files before $before, after $(git status --short | wc -l)"
