#!/bin/bash
# look.sh <tier> <outdir>: from the seat and at 3 times: the card on the felt, the card held (the grid), the card held (the big view)
T=$1; O=$2; mkdir -p $O; cd /home/user/workspace/VR-Poker || exit 1
[ -z "$(git status --short)" ] || { echo DIRTY; exit 1; }
git rev-parse HEAD > $O/commit.txt
run(){ S=$(date +%s); VRPOKER_AGENT=shop_builder_thirtyone timeout 2400 node pipeline/look/bench/shop_tools/seat3x.mjs --tier $T --out $O --jpeg "$@" > $O/log.$T.$1$3.txt 2>&1; echo "exit $? in $(( $(date +%s) - S )) s" >> $O/log.$T.$1$3.txt; }
run --name felt
run --preset shop.card.in-hand --frame 290 --name held_grid
run --preset shop.card.in-hand --frame 226 --name held_big
git status --short | wc -l > $O/clean_after.$T.txt
touch $O/done.$T
