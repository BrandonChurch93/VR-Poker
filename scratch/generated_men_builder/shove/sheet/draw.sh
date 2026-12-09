#!/bin/bash
# draw.sh <tag P|Q> <tier>: one strip of the ride from the seat, in h19x as it stands.
cd /tmp/gen/h19x || exit 1
s=$(date +%s); timeout 900 node pipeline/look/bench/men_pace/zz_ridestrip.mjs --man Vince --row ante --since 3540 --offs 24,28,32,36,40 --seed 2 --tier $2 --aim -0.37,0.78,-0.03 --fov 18 --tag sh$1 > /tmp/gen/wr/shove/sheet/render.$1.$2.log 2>&1
echo "render $1 $2 exit $? $(( $(date +%s) - s )) s (ended $(TZ=America/Boise date +%H:%M:%S)); reach blob $(git -C /home/user/workspace/VR-Poker hash-object /tmp/gen/h19x/src/scenes/men/reach.ts)" | tee -a /tmp/gen/wr/shove/sheet/times
