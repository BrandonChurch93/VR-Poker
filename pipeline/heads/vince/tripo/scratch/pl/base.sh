#!/usr/bin/env bash
# base.sh: after all.sh ends: the unit project whole on the placed commit, then on its parent f4a01da7, vitest's own
# json each; then the three page files that were red on the placed commit, each alone, on the parent; then back.
cd /tmp/vh/join
until [ -f /tmp/vh/pl/done ]; do sleep 5; done
[ "$(git status --porcelain | grep -v node_modules | wc -l)" = 0 ] || { echo dirty > /tmp/vh/pl/base.done; exit 1; }
git rev-parse HEAD > /tmp/vh/pl/U1.commit
mkdir -p /tmp/vh/pl/p1
for f in tests/faces.downward-head-cap.test.ts tests/faces.eye-disc-drawn.test.ts tests/faces.sal-laugh-eye-arch.test.ts; do
  s=$(date +%s); npx vitest run "$f" > /tmp/vh/pl/p1/log.$(basename $f).txt 2>&1; e=$?
  echo "$f | exit $e | $(sed 's/\x1b\[[0-9;]*m//g' /tmp/vh/pl/p1/log.$(basename $f).txt | rg '^\s*(Test Files|Tests)\s' | sed 's/^ *//; s/  */ /g' | tr '\n' ';') | $(( $(date +%s) - s )) s" >> /tmp/vh/pl/P1.txt
done
s=$(date +%s); npx vitest run --project unit --reporter=json --outputFile=/tmp/vh/pl/U1.json > /tmp/vh/pl/U1.log 2>&1; echo "exit $? in $(( $(date +%s) - s )) s" > /tmp/vh/pl/U1.txt
git checkout -q --detach f4a01da7e6992fd37b5ecf7b2c5b51cafe4bcb6c || { echo nocheckout > /tmp/vh/pl/base.done; exit 2; }
git rev-parse HEAD > /tmp/vh/pl/U0.commit
s=$(date +%s); npx vitest run --project unit --reporter=json --outputFile=/tmp/vh/pl/U0.json > /tmp/vh/pl/U0.log 2>&1; echo "exit $? in $(( $(date +%s) - s )) s" > /tmp/vh/pl/U0.txt
mkdir -p /tmp/vh/pl/p0
for f in tests/faces.downward-head-cap.test.ts tests/faces.eye-disc-drawn.test.ts tests/faces.sal-laugh-eye-arch.test.ts; do
  s=$(date +%s); npx vitest run "$f" > /tmp/vh/pl/p0/log.$(basename $f).txt 2>&1; e=$?
  echo "$f | exit $e | $(sed 's/\x1b\[[0-9;]*m//g' /tmp/vh/pl/p0/log.$(basename $f).txt | rg '^\s*(Test Files|Tests)\s' | sed 's/^ *//; s/  */ /g' | tr '\n' ';') | $(( $(date +%s) - s )) s" >> /tmp/vh/pl/P0.txt
done
git checkout -q agent/head-vince-on-upper; git rev-parse HEAD > /tmp/vh/pl/back.commit; git status --porcelain | grep -v node_modules | wc -l > /tmp/vh/pl/back.changes
touch /tmp/vh/pl/base.done
