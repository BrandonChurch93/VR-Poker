#!/bin/bash
# draw2.sh <tag> <tier> <eye> <aim> <fov>: one strip of the ride from the pot's side, in h19x as it stands.
cd /tmp/gen/h19x || exit 1
s=$(date +%s); timeout 900 node pipeline/look/bench/men_pace/zz_ridestrip2.mjs --man Vince --row ante --since 3540 --offs 24,28,32,36,40 --seed 2 --tier $2 --eye $3 --aim $4 --fov $5 --tag $1 > /tmp/gen/wr/shove/sheet/render2.$1.$2.log 2>&1
echo "render2 $1 $2 eye $3 aim $4 fov $5 exit $? $(( $(date +%s) - s )) s (ended $(TZ=America/Boise date +%H:%M:%S)); reach blob $(git -C /home/user/workspace/VR-Poker hash-object /tmp/gen/h19x/src/scenes/men/reach.ts)" | tee -a /tmp/gen/wr/shove/sheet/times
