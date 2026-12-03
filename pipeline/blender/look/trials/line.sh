#!/bin/bash
# one line of reads for each tag (head_builder_twelve): bash pipeline/blender/look/trials/line.sh <tag> ...  (heads out/work/h10/<tag>/, built with STILLS=none so the dump is there)
#   folds at rest, the smile's and face C's stretch p99 and folds (the cheek's box), the pouch, the groove, the gap and the pupil by row from the player's eye
. pipeline/blender/look/trials/mixes.sh
for t in "$@"; do G=out/work/h10/$t/sal-head.film.glb
 f=$(python3 pipeline/blender/look/trials/fold.py $G "X:$X" "C:$C" | grep -E "^  [XC]:|folds in the box|rest:" | sed -E 's/.*in the box p99 ([0-9.]+).*/p99 \1/; s/.*over 40 deg: ([0-9]+), over 60: ([0-9]+), over 90: ([0-9]+); edges that sharpened by over 25 deg from rest: ([0-9]+).*/folds \1\/\2\/\3 sharpened \4/; s/.*rest: .*edges over 40 deg: ([0-9]+), over 60: ([0-9]+), over 90: ([0-9]+)/rest \1\/\2\/\3/' | tr '\n' ' ')
 p=$(python3 pipeline/blender/look/trials/rest_eye.py $t | grep -E "^  $t " | head -1 | awk -F'|' '{print "pouch" $4 "| groove" $5}')
 u=$(python3 pipeline/blender/look/trials/undereye.py $G "rest:$R" "X:$X" "C:$C" "S:$S" "B:$B" --view=0,0.139,0.990 | tail -n +2 | awk '{printf "%s gap %s pupil %s; ", $1,$2,$10}')
 echo "$t | $f| $p | $u"
done
