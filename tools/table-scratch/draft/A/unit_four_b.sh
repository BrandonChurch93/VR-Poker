#!/bin/bash
# unit_four_b.sh <name> <list>: the hands' mouse-reach alone first, then the unit's files in one run, then B446's three each alone.
n=$1; L=/tmp/felt/g/ut_$n; rm -f $L.*
f=tests/hands.mouse-reach.test.ts; s=$(date +%s); npx vitest run $f > $L.$(basename $f .test.ts).log 2>&1; e=$?
echo "$f exit $e wall $(( $(date +%s) - s )) s" >> $L.times
s=$(date +%s); xargs npx vitest run < $2 > $L.unit.log 2>&1; echo "unit exit $? wall $(( $(date +%s) - s )) s" >> $L.times
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts; do
  s=$(date +%s); npx vitest run $f > $L.$(basename $f .test.ts).log 2>&1; e=$?
  echo "$f exit $e wall $(( $(date +%s) - s )) s" >> $L.times
done
git write-tree > $L.done
