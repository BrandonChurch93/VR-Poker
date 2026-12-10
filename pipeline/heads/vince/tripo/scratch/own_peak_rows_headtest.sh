#!/bin/bash
# own_peak_rows_headtest.sh: P1 to P5 of own_peak_rows.bars.txt. The files of 85a2bb58 itself (git show, not /tmp) are laid over the
# game tree (the placed pair), then the test file of the trial branch agent/head-vince-own-peak-rows (git show) over
# tests/faces.head.vince.test.ts in that tree alone; the head's test is run once; the tree is put back. Nothing may run beside it.
# No timeout is touched.
C=85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7; T=refs/heads/agent/head-vince-own-peak-rows; G=/home/user/workspace/VR-Poker/.git; L=/tmp/vh/ownpeak/headtest.log
if pgrep -f 'chrome|vitest|vite |tsc|gate5' >/dev/null; then echo "something runs; refused" > $L; exit 1; fi
cd /tmp/vh/game || exit 1
{ echo "tree $(git rev-parse HEAD); status before: $(git status --porcelain | tr '\n' ' ')"
for p in public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/vince-head.film.glb pipeline/heads/vince/tripo/built/vince-head.rough.glb pipeline/heads/vince/tripo/built/fit_head.json pipeline/heads/vince/tripo/shape_pins.json pipeline/heads/vince/tripo/shape_pins.points.json; do
  git --git-dir=$G show $C:$p > $p; echo "laid $p $(git hash-object $p) commit's $(git --git-dir=$G rev-parse $C:$p)"; done
t=tests/faces.head.vince.test.ts; git --git-dir=$G show $T:$t > $t; echo "laid the trial's $t $(git hash-object $t) branch's $(git --git-dir=$G rev-parse $T:$t) at $(git --git-dir=$G rev-parse $T)"
echo "== $t, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); NO_COLOR=1 npx vitest run $t > /tmp/vh/ownpeak/headtest.head.log 2>&1; echo "$t exit $? in $(( $(date +%s)-s )) s"; tail -6 /tmp/vh/ownpeak/headtest.head.log
git checkout -q -- public tests pipeline
echo "status after: $(git status --porcelain | tr '\n' ' '); film back $(git hash-object public/assets/men/vince-head.film.glb); end $(TZ=America/Boise date '+%-I:%M:%S %p')"; echo DONE; } > $L 2>&1
