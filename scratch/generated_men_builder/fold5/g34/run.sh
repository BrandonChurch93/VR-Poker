#!/bin/bash
# B446's three on h19f (merge 0e57a428), one at a time, then the three --check tools.
cd /tmp/gen/h19f || exit 1
O=/tmp/gen/wr/fold5/g34
for t in table.dealjoin shop.economy-stress hands.playthrough; do
  s=$(date +%s); echo "$t START $(TZ=America/Boise date +%H:%M:%S)" >> $O/times
  timeout 1500 npx vitest run tests/$t.test.ts > $O/$t.log 2>&1; e=$?
  echo "$t exit $e $(( $(date +%s) - s )) s (ended $(TZ=America/Boise date +%H:%M:%S))" >> $O/times
done
for t in siplooks clipsteps glassnight; do
  s=$(date +%s); echo "$t --check START $(TZ=America/Boise date +%H:%M:%S)" >> $O/times
  timeout 1500 npx tsx src/scenes/men/$t.tool.ts --check > $O/$t.log 2>&1; e=$?
  echo "$t --check exit $e $(( $(date +%s) - s )) s (ended $(TZ=America/Boise date +%H:%M:%S))" >> $O/times
done
touch $O/done
