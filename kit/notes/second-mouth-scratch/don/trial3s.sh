#!/usr/bin/env bash
# trial3.sh <name> <fit.json>: both tiers built by the clone's tool on the head pair of 3304148b (/tmp/don/in2) to /tmp/hd/<name>.<tier>.glb,
# laid into /tmp/wtJ checked out at the branch's tip 8d4381a8c for my six files' 27 rows, then wtJ put back at 4afd7ee6e with no stray file.
set -uo pipefail
name="$1"; fit="$2"; D=/tmp/don/t16
for tier in rough film; do bash /tmp/don/build2s.sh $name $tier $fit; done
cd /tmp/wtJ; git checkout -q --detach 8d4381a8c; for tier in rough film; do cp /tmp/hd/$name.$tier.glb public/assets/men/donnie-head.$tier.glb; done
echo "== $name on $(git rev-parse --short HEAD)"
npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/faces.donnie-laugh-mouth.test.ts tests/scene.donnie.mouth-neck.test.ts tests/scene.donnie.mouth-tone.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > $D/$name.rows.log
rg -a "Tests " $D/$name.rows.log; rg -a "^ +× " $D/$name.rows.log | cut -c1-130; rg -a "^AssertionError" $D/$name.rows.log | cut -c1-150
git checkout -q -- public/assets/men; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; echo "wtJ $(git rev-parse --short HEAD) stray $(git status --short | wc -l)"
