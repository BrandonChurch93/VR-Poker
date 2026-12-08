#!/bin/bash
# SCRATCH oneb.sh (the browser project) <commit> <log> <test files...>: test files of the unit project in /tmp/wtJ at <commit>; extra files laid in from /tmp/lay (if any); wtJ put back at 4afd7ee6e.
C=$1; L=$2; shift 2; cd /tmp/wtJ; rm -f $L $L.done; git checkout -q --detach $C || { echo NOCHECKOUT > $L.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
LAID=""; if [ -d /tmp/lay ]; then for f in $(cd /tmp/lay && find . -type f | sed 's|^\./||'); do [ -e "$f" ] || LAID="$LAID $f"; cp /tmp/lay/$f $f; done; fi
echo "tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12) sal film $(sha256sum public/assets/men/sal-head.film.glb | cut -c1-12) rough $(sha256sum public/assets/men/sal-head.rough.glb | cut -c1-12)" > $L
env $ENVV npx vitest run --project browser "$@" --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' >> $L
for f in $LAID; do rm -f $f; done; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L.done
