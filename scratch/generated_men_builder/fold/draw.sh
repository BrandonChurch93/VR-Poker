#!/bin/bash
# draw.sh <tag> <tier> <man>: one strip of the fold from the seat, in h19f as it stands.
cd /tmp/gen/h19f || exit 1
S=/tmp/gen/wr/fold3/sheet
if [ "$3" = Vince ]; then SEED=2; SINCE=5596; AIM=-0.47,0.86,-0.12; else SEED=17; SINCE=5916; AIM=0.45,0.83,0.17; fi
s=$(date +%s); timeout 900 node pipeline/look/bench/men_pace/zz_foldstrip.mjs --man $3 --row fold --preset hand.whole --since $SINCE --offs 0,4,8,12,16 --seed $SEED --tier $2 --aim $AIM --fov 18 --tag $1 > $S/render.$1.$2.$3.log 2>&1
echo "render $1 $2 $3 exit $? $(( $(date +%s) - s )) s (ended $(TZ=America/Boise date +%H:%M:%S)); vince man $(git -C /home/user/workspace/VR-Poker hash-object /tmp/gen/h19f/src/scenes/vince/built/man.ts | cut -c1-8) donnie man $(git -C /home/user/workspace/VR-Poker hash-object /tmp/gen/h19f/src/scenes/donnie/built/man.ts | cut -c1-8)" | tee -a $S/times
