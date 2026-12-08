#!/bin/bash
# SCRATCH headrows2.sh <commit> <name>: pipeline/heads/donnie/tripo/shapes.test.mjs in /tmp/wtJ checked out at the head's builder's own <commit>; wtJ put back at 4afd7ee6e.
C=$1; N=$2; L=/tmp/don/headrows.$N.log; cd /tmp/wtJ; rm -f $L $L.done; git checkout -q --detach $C || { echo NOCHECKOUT > $L.done; exit 1; }
echo "tree $(git rev-parse HEAD) stray $(git status --short | wc -l) rough $(sha256sum pipeline/heads/donnie/tripo/donnie-head.rough.glb | cut -c1-12) film $(sha256sum pipeline/heads/donnie/tripo/donnie-head.film.glb | cut -c1-12)" > $L
npx vitest run --project unit pipeline/heads/donnie/tripo/shapes.test.mjs --reporter=default --reporter=json --outputFile=/tmp/don/headrows.$N.json 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' >> $L
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L.done
