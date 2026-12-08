#!/bin/bash
# SCRATCH merge_rows.sh <merge commit>: the joiner's ask of 3:48 PM: tsc and the three whole-night files (unit) on a merge of 3022cca13 with the side branch's tip.
cd /tmp/wtJ; rm -f /tmp/don/merge.log /tmp/don/merge.done; git checkout -q --detach $1 || { echo NOCHECKOUT > /tmp/don/merge.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $1 pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ
echo "tree $(git rev-parse HEAD) stray $(git status --short | grep -v '^??' | wc -l) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12)" > /tmp/don/merge.log
echo "tsc start $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/don/merge.log; npx tsc --noEmit >> /tmp/don/merge.log 2>&1; echo "tsc exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/don/merge.log
for f in table.dealjoin shop.economy-stress hands.playthrough; do s=$(date +%s); npx vitest run --project unit tests/$f.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' | grep -aE "Test Files|Tests |Duration|^ +× |FAIL|No test files" | cut -c1-200 >> /tmp/don/merge.log; echo "$f exit ${PIPESTATUS[0]} wall $(( $(date +%s) - s )) s $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/don/merge.log; done
git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/don/merge.done
