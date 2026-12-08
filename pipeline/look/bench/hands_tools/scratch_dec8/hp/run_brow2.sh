#!/bin/bash
export VRPOKER_AGENT=hands_unit_twentyfive
cd /tmp/wp/wt2
O=/tmp/wp/hp/t_brow2
[ -z "$(git status --porcelain)" ] || { echo "tree not clean" > $O/err; exit 1; }
git rev-parse HEAD > $O/commit.txt
for t in film rough; do
  (node pipeline/look/bench/hands_tools/head_press.mjs --tier $t --out $O/$t --hold 399 --places brow,crown > $O/$t.log 2>&1; echo $t > $O/$t.done) &
done
wait
git status --porcelain | wc -l > $O/changes_after.txt; git rev-parse HEAD > $O/commit_after.txt
echo done > $O/all.done
