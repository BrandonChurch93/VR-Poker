#!/bin/bash
# draw.sh <commit> <outdir> [aim x,y,z]: the one-of-each take and the ball's own take from the seat, rough tier;
# with an aim the ball's take is drawn once more with a second picture aimed at that place.
C=$1; O=$2; AIM=${3:-}; mkdir -p $O
cd /home/user/workspace/VR-Poker || exit 1
git merge --abort 2>/dev/null; git reset -q --hard
git checkout -q --detach $C || exit 1
[ "$(git rev-parse HEAD)" = "$C" ] || exit 1
[ -z "$(git status --short)" ] || { echo DIRTY; exit 1; }
run(){ n=$1; shift; S=$(date +%s); VRPOKER_AGENT=shop_builder_thirtyone timeout 1500 node pipeline/look/bench/shop_tools/manybought.mjs --tier rough "$@" --out $O --name $n > $O/$n.log 2>&1; echo "exit $? in $(( $(date +%s) - S )) s" >> $O/$n.log; }
if [ -z "$AIM" ]; then
  run each21 --things camera --one-of-each
  run ball --things ball
else
  run ballaim --things ball --aim-at $AIM --fov 20
fi
git status --short | wc -l > $O/clean_after${AIM:+_aim}.txt
touch $O/done${AIM:+_aim}
