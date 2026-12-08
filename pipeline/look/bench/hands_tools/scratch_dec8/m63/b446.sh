#!/bin/bash
cd /home/user/workspace/VR-Poker
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/table.handsteps.test.ts; do s=$(date +%s%N); npx vitest run $f > /tmp/wp/m63/b446_$(basename $f .test.ts).log 2>&1; echo "$f $(( ($(date +%s%N)-s)/1000000 )) ms: $(sed 's/\x1b\[[0-9;]*m//g' /tmp/wp/m63/b446_$(basename $f .test.ts).log | grep -aE '^ +Tests ' | tr -s ' ' | cut -c1-60)" >> /tmp/wp/m63/b446.txt; done
for f in cuff-hem-edge cuff-stitch sleeve-rib-turn normal-sign work-held; do git show 574a9997:tests/hands.$f.test.ts > tests/hands.$f.test.ts; done
npx tsc --noEmit -p . > /tmp/wp/m63/five_tsc.log 2>&1; echo "tsc lines $(wc -l < /tmp/wp/m63/five_tsc.log)" >> /tmp/wp/m63/b446.txt
npx vitest run --project unit --project nights tests/hands.cuff-hem-edge.test.ts tests/hands.cuff-stitch.test.ts tests/hands.sleeve-rib-turn.test.ts tests/hands.work-held.test.ts tests/hands.normal-sign.test.ts > /tmp/wp/m63/five.log 2>&1
for f in cuff-hem-edge cuff-stitch sleeve-rib-turn normal-sign work-held; do rm -f tests/hands.$f.test.ts; done
echo "B446DONE $(git status --porcelain | wc -l)" >> /tmp/wp/m63/b446.txt
