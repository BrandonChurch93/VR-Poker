#!/bin/bash
cd /home/user/workspace/VR-Poker
( time npx vitest run tests/shop. --reporter=default --reporter=json --outputFile.json=/tmp/fg/gate2.shop.json ) > /tmp/fg/gate2.shop.log 2>&1
echo "shop exit $?" >> /tmp/fg/gate2.steps
for t in "dealjoin:tests/table.dealjoin.test.ts" "economy:tests/shop.economy-stress.test.ts" "playthrough:tests/hands.playthrough.test.ts"; do
  n=${t%%:*}; f=${t#*:}
  ( time npx vitest run $f ) > /tmp/fg/gate2.$n.log 2>&1
  echo "$n exit $?" >> /tmp/fg/gate2.steps
done
touch /tmp/fg/gate2.done
