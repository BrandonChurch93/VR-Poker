#!/bin/bash
# unit_four.sh <name> <list>: the unit's files in one run, B446's three each alone, then the hands' mouse-reach alone.
n=$1; L=/tmp/felt/g/ut_$n; rm -f $L.*
s=$(date +%s); xargs npx vitest run < $2 > $L.unit.log 2>&1; echo "unit exit $? wall $(( $(date +%s) - s )) s" >> $L.times
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts tests/hands.mouse-reach.test.ts; do
  s=$(date +%s); npx vitest run $f > $L.$(basename $f .test.ts).log 2>&1; e=$?
  echo "$f exit $e wall $(( $(date +%s) - s )) s" >> $L.times
done
git write-tree > $L.done
