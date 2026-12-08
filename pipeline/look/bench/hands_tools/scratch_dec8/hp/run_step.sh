#!/bin/bash
# run_step.sh <tree> <commit> <name> <tier>
export VRPOKER_AGENT=hands_unit_twentyfive
cd $1 || exit 1
O=/tmp/wp/hp/t_steps/$3; mkdir -p $O
[ -z "$(git status --porcelain)" ] || { echo dirty > $O/err_$4; exit 1; }
git checkout -q --detach $2 || { echo nocheckout > $O/err_$4; exit 1; }
git rev-parse HEAD > $O/commit.txt
node pipeline/look/bench/hands_tools/fan_page.mjs --out $O --name fan_$4 --tier $4 --switch 1 --seed 1987 --tick 4700 > $O/$4.log 2>&1
git status --porcelain | wc -l > $O/changes_after_$4.txt
echo done > $O/done_$4
