#!/bin/bash
# draw.sh <commit> <outdir> <what: back|each21|both>: rough tier, from a clean scratch commit.
#   back: the card in the hand two ticks after BACK, both lenses (cardhands.mjs); each21: one of each thing bought, from the seat (manybought.mjs)
C=$1; O=$2; W=$3; mkdir -p $O
cd /home/user/workspace/VR-Poker || exit 1
git merge --abort 2>/dev/null; git reset -q --hard
git checkout -q --detach $C || exit 1
[ "$(git rev-parse HEAD)" = "$C" ] || exit 1
[ -z "$(git status --short)" ] || { echo DIRTY; exit 1; }
if [ "$W" = back ] || [ "$W" = both ]; then
  S=$(date +%s); VRPOKER_AGENT=shop_builder_thirtyone timeout 1200 node pipeline/look/bench/shop_tools/cardhands.mjs --tier rough --out $O --plays in-hand --whats back --lens both > $O/cardhands.log 2>&1; echo "exit $? in $(( $(date +%s) - S )) s" >> $O/cardhands.log
fi
if [ "$W" = each21 ] || [ "$W" = both ]; then
  S=$(date +%s); VRPOKER_AGENT=shop_builder_thirtyone timeout 1500 node pipeline/look/bench/shop_tools/manybought.mjs --tier rough --things camera --one-of-each --out $O --name each21 > $O/each21.log 2>&1; echo "exit $? in $(( $(date +%s) - S )) s" >> $O/each21.log
fi
git status --short | wc -l > $O/clean_after.txt
touch $O/done
