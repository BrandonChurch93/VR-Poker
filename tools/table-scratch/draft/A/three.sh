#!/bin/bash
# The three whole-night files of B446, each alone, in the tree it is run in. $1 = a name for the logs.
n=$1; rm -f /tmp/felt/g/three_$n.*
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts; do
  s=$(date +%s); npx vitest run $f > /tmp/felt/g/three_$n.$(basename $f .test.ts).log 2>&1; e=$?
  echo "$f exit $e wall $(( $(date +%s) - s )) s" >> /tmp/felt/g/three_$n.times
done
git rev-parse HEAD > /tmp/felt/g/three_$n.done
