#!/bin/bash
# SCRATCH unit.sh <commit> <log> <test files...> (B5753): the unit project in /tmp/wtJ at <commit>, each row to the log as it ends; wtJ put back at 4afd7ee6e.
# No file of the browser list is run (the unit project leaves them out). One run at a time.
C=$1; L=$2; shift 2; cd /tmp/wtJ; rm -f $L $L.done; git checkout -q --detach $C || { echo NOCHECKOUT > $L.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) sal film $(sha256sum public/assets/men/sal-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/sal-head.rough.glb | cut -c1-8) start $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | awk 'NR==2{print $4}')" > $L
npx vitest run --project unit "$@" --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' >> $L
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p') disk $(df -m / | awk 'NR==2{print $4}')" > $L.done
