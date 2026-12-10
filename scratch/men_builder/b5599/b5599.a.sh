#!/bin/bash
# B5599 (2)(a): tsc, then the joiner's three files, each alone, on the checkout's HEAD.
cd /home/user/workspace/VR-Poker
H=out/work/men/holds
echo "HEAD $(git rev-parse HEAD)" > $H/b5599.a.raw.txt
echo "TSC START $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $H/b5599.a.raw.txt
npx tsc --noEmit -p . >> $H/b5599.a.raw.txt 2>&1
echo "TSC EXIT $? END $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $H/b5599.a.raw.txt
for f in tests/table.dealjoin tests/shop.economy-stress tests/hands.playthrough; do
  echo "FILE $f START $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $H/b5599.a.raw.txt
  NO_COLOR=1 npx vitest run --project unit $f >> $H/b5599.a.raw.txt 2>&1
  echo "FILE $f EXIT $? END $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $H/b5599.a.raw.txt
done
echo "ALL END $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $H/b5599.a.raw.txt
