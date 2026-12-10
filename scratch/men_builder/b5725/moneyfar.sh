#!/bin/bash
# B5725 (3)(a): which commit moved Vince's 369 of 663 (tests/men.moneyfar, yaw 0); reading only, the checkout goes back after.
cd /home/user/workspace/VR-Poker
H=out/work/men/holds
echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')" > $H/b5725.moneyfar.bisect.raw.txt
git bisect start --term-old=was369 --term-new=other >> $H/b5725.moneyfar.bisect.log 2>&1
git bisect other c999a1d6401ee5ef13dd1ec9f42d5b4d0ad87b55 >> $H/b5725.moneyfar.bisect.log 2>&1
git bisect was369 0b29ce4b >> $H/b5725.moneyfar.bisect.log 2>&1
git bisect run out/work/men/b5725.moneyfar.step.sh >> $H/b5725.moneyfar.bisect.log 2>&1
git bisect log > $H/b5725.moneyfar.bisect.gitlog.txt 2>&1
git bisect reset >> $H/b5725.moneyfar.bisect.log 2>&1
git checkout -q scratch/men_builder-b5552-merge
echo "ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p') on $(git rev-parse HEAD) $(git symbolic-ref --short HEAD)" > $H/b5725.moneyfar.done.txt
