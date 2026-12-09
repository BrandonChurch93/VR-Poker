#!/bin/bash
# name_five.sh <name>: the two files each proved on the other, then B446's three, each alone, with times.
n=$1; L=/tmp/felt/g/nf_$n; rm -f $L.*
for f in tests/hands.house-card.test.ts tests/table.rideover.test.ts tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts; do
  s=$(date +%s); npx vitest run $f > $L.$(basename $f .test.ts).log 2>&1; e=$?
  echo "$f exit $e wall $(( $(date +%s) - s )) s" >> $L.times
done
git write-tree > $L.done
