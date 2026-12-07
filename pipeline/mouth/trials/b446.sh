#!/bin/bash
# b446.sh: B446's line: the three whole-night files, each run alone with its time, in /tmp/wt231 (the join's tip 0d91cf4e4 laid by files, Sal's fitted pair over it)
cd /tmp/wt231 || exit 1
for f in table.dealjoin shop.economy-stress hands.playthrough; do
  S=$(date +%s.%N); npx vitest run tests/$f.test.ts > /tmp/mi/b446.$f.log 2>&1; rc=$?
  echo "$f exit $rc wall $(python3 -c "import time,sys; print('%.1f' % (time.time()-float(sys.argv[1])))" $S) s | $(rg -a 'Tests |Test Files |Duration' /tmp/mi/b446.$f.log | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ' | tr '\n' ';')"
done
echo d > /tmp/mi/b446.done
