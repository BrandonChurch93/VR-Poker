#!/bin/bash
export VRPOKER_AGENT=hands_unit_twentyfive
cd /tmp/wp/wt2
O=/tmp/wp/hp/t_fan2
for k in new old; do
  git checkout -q agent/blender-hands-read-sal-fan-$k || { echo "checkout $k" > $O/err; exit 1; }
  [ -z "$(git status --porcelain)" ] || { echo "tree not clean $k" > $O/err; exit 1; }
  mkdir -p $O/$k; git rev-parse HEAD > $O/$k/commit.txt
  for t in film rough; do
    (node pipeline/look/bench/hands_tools/fan_page.mjs --out $O/$k --name fan_$t --tier $t --switch 1 --seed 1987 --tick 4700 > $O/$k/$t.log 2>&1) &
  done
  wait
  git status --porcelain | wc -l > $O/$k/changes_after.txt
  echo done > $O/$k.done
done
echo done > $O/all.done
