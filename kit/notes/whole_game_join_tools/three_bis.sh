#!/bin/sh
# the three (B446) alone, one at a time, in /tmp/wt/bis on the sha in /tmp/T3.sha, beside the chain's unit steps
cd /tmp/wt/bis || exit 9
[ -z "$(git status --short)" ] || { echo "bis dirty" > /tmp/three_bis.done; exit 7; }
X=$(cat /tmp/T3.sha); git checkout -q --detach $X || { echo "checkout failed" > /tmp/three_bis.done; exit 8; }
: > /tmp/three_bis.log
for T in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts; do
  npx vitest run --project unit $T > /tmp/three_bis_one.log 2>&1; R=$?
  echo "$T on $X exit $R: $(sed 's/\x1b\[[0-9;]*m//g' /tmp/three_bis_one.log | grep -E 'Test Files|^ +Tests |Duration' | sed -E 's/\(transform[^)]*\)//' | sed 's/  */ /g' | tr '\n' ';' | cut -c1-200)" >> /tmp/three_bis.log
done
echo "ended $(TZ=America/Boise date +%H:%M:%S) on $(git rev-parse HEAD) status $(git status --short | wc -l)" > /tmp/three_bis.done
