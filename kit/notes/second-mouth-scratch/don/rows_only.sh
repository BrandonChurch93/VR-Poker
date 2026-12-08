#!/usr/bin/env bash
# rows_only.sh <name>...: /tmp/hd/<name>.<tier>.glb laid into /tmp/wtJ at 8d4381a8c for my six files' 29 rows; wtJ put back at 4afd7ee6e.
set -uo pipefail
D=/tmp/don/t16; cd /tmp/wtJ; git checkout -q --detach 8d4381a8c
for name in "$@"; do
for tier in rough film; do cp /tmp/hd/$name.$tier.glb public/assets/men/donnie-head.$tier.glb; done
echo "== $name on $(git rev-parse --short=9 HEAD) $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12)"
npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/faces.donnie-laugh-mouth.test.ts tests/scene.donnie.mouth-neck.test.ts tests/scene.donnie.mouth-tone.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > $D/$name.rows.log
rg -a "Tests " $D/$name.rows.log; rg -a "^ +× " $D/$name.rows.log | cut -c1-130; rg -a "^AssertionError" $D/$name.rows.log | cut -c1-150
done
git checkout -q -- public/assets/men; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; echo "wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l)"
