#!/bin/bash
# SCRATCH threeI.sh <commit>: the joiner's three files (the lead's B446, as the joiner's mail 1532 says them), each alone in the unit project with its time, in /tmp/wtJ at <commit>; wtJ put back.
C=$1; rm -f /tmp/s75/threeI.done; cd /tmp/wtJ && git checkout -q --detach $C && git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ
: > /tmp/s75/threeI.out
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts; do
  a=$(date +%s); echo "== $f start $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/threeI.out
  npx vitest run --project unit $f --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' | rg "Test Files|Tests |Duration|^ +× |FAIL|Error" | head -20 >> /tmp/s75/threeI.out
  echo "== $f end $(TZ=America/Boise date '+%-I:%M:%S %p'), $(( $(date +%s) - a )) s" >> /tmp/s75/threeI.out
done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/threeI.done
