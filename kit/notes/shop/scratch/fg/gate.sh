#!/bin/bash
cd /home/user/workspace/VR-Poker
for t in "shop:tests/shop." "dealjoin:tests/table.dealjoin.test.ts" "economy:tests/shop.economy-stress.test.ts" "playthrough:tests/hands.playthrough.test.ts"; do
  n=${t%%:*}; f=${t#*:}
  ( time npx vitest run $f ) > /tmp/fg/gate.$n.log 2>&1
  echo "$n exit $?" >> /tmp/fg/gate.steps
done
touch /tmp/fg/gate.done
