#!/bin/bash
# SCRATCH rows_unit.sh <commit> <tag>: my rows of the unit project with their whole prints, in /tmp/wtJ at <commit> -> /tmp/s69/rows_<tag>.log and .json
C=$1; T=$2; rm -f /tmp/s69/rows_$T.done; cd /tmp/wtJ; git checkout -q --detach $C || exit 1
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
npx vitest run --project unit tests/talk.mouth-drawn.test.ts tests/scene.donnie.*.test.ts tests/scene.men.*.test.ts --reporter=default --reporter=json --outputFile=/tmp/s69/rows_$T.json 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > /tmp/s69/rows_$T.log
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "RDONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/rows_$T.done
