#!/bin/bash
# draw.sh <commit> <outdir>: from a clean scratch commit, the card from the seat at 3 times (seat3x.mjs):
#   rough: held (the grid), held (the big view), on the felt; then one of each thing bought (manybought.mjs, the frame's draws);
#   film: on the felt and held (the big view), two processes at a time.
C=$1; O=$2; mkdir -p $O
cd /home/user/workspace/VR-Poker || exit 1
git merge --abort 2>/dev/null; git reset -q --hard
git checkout -q --detach $C || exit 1
[ "$(git rev-parse HEAD)" = "$C" ] || exit 1
[ -z "$(git status --short)" ] || { echo DIRTY; exit 1; }
git rev-parse HEAD > $O/commit.txt
run(){ T=$1; shift; N=$1; shift; S=$(date +%s); VRPOKER_AGENT=shop_builder_thirtyone timeout 2400 node pipeline/look/bench/shop_tools/seat3x.mjs --tier $T --out $O --jpeg "$@" --name $N > $O/log.$T.$N.txt 2>&1; echo "exit $? in $(( $(date +%s) - S )) s" >> $O/log.$T.$N.txt; }
run rough held_grid --preset shop.card.in-hand --frame 290
run rough held_big --preset shop.card.in-hand --frame 226
run rough felt
S=$(date +%s); VRPOKER_AGENT=shop_builder_thirtyone timeout 1500 node pipeline/look/bench/shop_tools/manybought.mjs --tier rough --things camera --one-of-each --out $O --name each21 > $O/each21.log 2>&1; echo "exit $? in $(( $(date +%s) - S )) s" >> $O/each21.log
run film felt &
run film held_big --preset shop.card.in-hand --frame 226 &
wait
git status --short | wc -l > $O/clean_after.txt
touch $O/done
