#!/bin/bash
# draw6.sh <scratch> <tag> <dir to keep>: one strip of Vince's ante by drawn step from the pot's side, rough, in the scratch as it stands
# (the same eye, aim, tiles and tool as the sheet m447's: /tmp/gen/wr/follow2/sheet/draw4.sh). The tool is laid in the scratch and taken out after.
X=/tmp/gen/$1; cd $X || exit 1
S=/tmp/gen/wr/follow4/sheet
E=0.20,1.17,-0.02; A=-0.209,0.731,-0.005; F=50
T=pipeline/look/bench/men_pace/zz_ridestrip2.mjs
cp /tmp/gen/wr/shove/sheet/zz_ridestrip2.mjs $T.tmp~ && mv -f $T.tmp~ $T
s=$(date +%s); timeout 900 node $T --man Vince --row ante --since 3540 --offs 32,36,40,44,48,52,56,60 --seed 2 --tier rough --eye $E --aim $A --fov $F --w 480 --h 940 --tag $2 > $S/render.$2.log 2>&1
echo "render $2 in $1 eye $E aim $A fov $F exit $? $(( $(date +%s) - s )) s (ended $(TZ=America/Boise date +%H:%M:%S)); reach blob $(git -C /home/user/workspace/VR-Poker hash-object $X/src/scenes/men/reach.ts)" | tee -a $S/times
cp $X/out/work/men_pace/vince_row-ante_rough_strip3_$2.png $X/out/work/men_pace/vince_row-ante_rough_strip3_$2.json $3/
rm -f $T
