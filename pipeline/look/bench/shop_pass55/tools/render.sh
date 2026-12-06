#!/bin/bash
# render.sh <commit> <outdir>: the card in the hand, rough: the tag, the tile (the big view opens), BUY, BACK, both lenses
C=$1; O=$2; mkdir -p $O
cd /home/user/workspace/VR-Poker || exit 1
git merge --abort 2>/dev/null; git reset -q --hard
git checkout -q --detach $C || exit 1
[ "$(git rev-parse HEAD)" = "$C" ] || exit 1
[ -z "$(git status --short)" ] || { echo DIRTY; exit 1; }
S=$(date +%s)
VRPOKER_AGENT=shop_builder_thirtyone timeout 1200 node pipeline/look/bench/shop_tools/cardhands.mjs --tier rough --out $O --plays in-hand --whats tag,tile,buy,back --lens both > $O/cardhands.log 2>&1
echo "exit $? in $(( $(date +%s) - S )) s" >> $O/cardhands.log
git status --short | wc -l > $O/clean_after.txt
touch $O/done
