#!/bin/bash
export VRPOKER_AGENT=hands_unit_twentyfive
cd /tmp/wp/wt2
O=/tmp/wp/hp/t_fan3/trial
git rev-parse HEAD > $O/commit.txt
for t in rough film; do
  (node pipeline/look/bench/hands_tools/fan_page.mjs --out $O --name fan_$t --tier $t --switch 1 --seed 1987 --tick 4700 > $O/$t.log 2>&1) &
done
wait
git status --porcelain | wc -l > $O/changes_after.txt
echo done > $O/all.done
