#!/bin/bash
# SCRATCH headrows.sh <log>: the head's builder's own rows (pipeline/heads/donnie/tripo/shapes.test.mjs of f2e2a6041, his folder laid whole) in /tmp/wtJ at bab8e9dfc; wtJ put back.
L=$1; cd /tmp/wtJ; rm -f $L $L.done; git checkout -q --detach bab8e9dfc || exit 1
git -C /home/user/workspace/vr-poker archive bab8e9dfc pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
[ -e pipeline/heads/donnie ] && { echo HASFOLDER > $L.done; exit 1; }
git -C /home/user/workspace/vr-poker archive f2e2a6041 pipeline/heads/donnie/tripo | tar -x -C /tmp/wtJ
echo "tree $(git rev-parse HEAD) + his folder of f2e2a6041: rough $(sha256sum pipeline/heads/donnie/tripo/donnie-head.rough.glb | cut -c1-12) film $(sha256sum pipeline/heads/donnie/tripo/donnie-head.film.glb | cut -c1-12)" > $L
npx vitest run --project unit pipeline/heads/donnie/tripo/shapes.test.mjs --reporter=default --reporter=json --outputFile=/tmp/don/headrows.json 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' >> $L
rm -rf pipeline/heads/donnie; rmdir -p pipeline/heads 2>/dev/null; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L.done
