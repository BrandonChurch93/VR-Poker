#!/bin/bash
# SCRATCH q25.sh (B3334 (3)): my tip's unit rows mouth-rim, mouth-rows, mouth-inside, mouth-speech (and mouth-neck, red on the join's tip) in /tmp/wtJ at ac1222c5
# with the join's built rough 93f15389 laid as public/assets/men/donnie-head.rough.glb (nothing else laid) -> /tmp/s69/rows_lay.log, .json
C=ac1222c5748d2cf1084e1977d3fd47c7f3989143; rm -f /tmp/s69/q25.done; cd /tmp/wtJ; git checkout -q --detach $C || exit 1
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/mb/public/assets/men/donnie-head.rough.glb public/assets/men/donnie-head.rough.glb
echo "tree $(git rev-parse HEAD) rough laid $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/rows_lay.log
npx vitest run --project unit tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-speech.test.ts tests/scene.donnie.mouth-neck.test.ts --reporter=default --reporter=json --outputFile=/tmp/s69/rows_lay.json 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' >> /tmp/s69/rows_lay.log
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "RDONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/q25.done
