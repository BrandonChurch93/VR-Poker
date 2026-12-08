#!/bin/bash
export VRPOKER_AGENT=hands_unit_twentyfive
cd /tmp/wp/wt2
O=/tmp/wp/hp/t_skinb
git rev-parse HEAD > $O/commit.txt; git status --porcelain > $O/changes.txt
node pipeline/look/bench/hands_tools/head_press.mjs --tier film --out $O/film --hold 399 --places brow > $O/film.log 2>&1
echo done > $O/all.done
