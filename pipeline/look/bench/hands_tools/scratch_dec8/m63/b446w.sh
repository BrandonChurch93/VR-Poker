#!/bin/bash
cd /tmp/wp/wt2
: > /tmp/wp/m63/b446w.txt
echo "head $(git rev-parse HEAD) dirty $(git status --porcelain | wc -l)" >> /tmp/wp/m63/b446w.txt
npx tsc --noEmit -p . > /tmp/wp/m63/b446w_tsc.log 2>&1; echo "tsc exit $? lines $(wc -l < /tmp/wp/m63/b446w_tsc.log)" >> /tmp/wp/m63/b446w.txt
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts tests/table.handsteps.test.ts; do s=$(date +%s%N); npx vitest run $f > /tmp/wp/m63/b446w_$(basename $f .test.ts).log 2>&1; echo "$f $(( ($(date +%s%N)-s)/1000000 )) ms: $(sed 's/\x1b\[[0-9;]*m//g' /tmp/wp/m63/b446w_$(basename $f .test.ts).log | grep -aE '^ +Tests ' | tr -s ' ' | cut -c1-60)" >> /tmp/wp/m63/b446w.txt; done
echo "B446DONE $(git status --porcelain | wc -l)" >> /tmp/wp/m63/b446w.txt
