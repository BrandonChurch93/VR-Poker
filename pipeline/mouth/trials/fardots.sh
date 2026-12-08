#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fardots.sh <name> <Man> <his rough head .glb> [x,y]: B3571 (5), the stills for the dots' row: the far frame of the engine's own night (far_frame_man.mjs
# in /tmp/wt26, b09bcdfe5: seed 2, tick 3,998, preset night.open, the seat's eye 0,1.25,0.898 aimed so that the man's mouth falls on px x,y (default 640,400;
# Vince's own far frame is 768,461), 13.3 degrees upright, 1,280 by 720), rough, three times: the head as it is (plain), the part mask's head (maskhead.py),
# and the head with the piece's triangles made empty (pipeline/mouth/no_piece.py). Stills /tmp/mouth-proof/fardots/<name>/{plain,mask,nopiece}/. One draw
# at a time through slot.sh; read by fardots.py.
n=$1; M=$2; H=$3; AT=${4:-640,400}; m=$(echo $M | tr A-Z a-z); O=/tmp/mouth-proof/fardots/$n; mkdir -p $O /tmp/fardots
python3 /tmp/mi/maskhead.py $H /tmp/fardots/$n.mask.glb > /tmp/fardots/$n.mask.note 2>&1 || echo "FAILED mask $n"
(cd /home/user/workspace/VR-Poker/pipeline/mouth && python3 no_piece.py $H /tmp/fardots/$n.nopiece.glb > /tmp/fardots/$n.nopiece.note 2>&1) || echo "FAILED nopiece $n"
echo "$n: $M, head $H blob $(git -C /home/user/workspace/VR-Poker hash-object $H | cut -c1-8), mouth at px $AT"
for k in ${FARKINDS:-plain mask nopiece}; do h=$H; [ $k != plain ] && h=/tmp/fardots/$n.$k.glb
  /tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt26 && node pipeline/mouth/far_frame_man.mjs --man $M --tier ${FARTIER:-rough} --head $h --seed 2 --tick ${FARTICK:-3998} --preset night.open --w 1280 --h 720 --from ${FARFROM:-0,1.25,0.898} --at $AT --fovs 13.3 --out $O/$k > $O/log.$k.txt 2>&1 || echo FAILED fardots $n $k"
done; rm -f /tmp/fardots/$n.mask.glb /tmp/fardots/$n.nopiece.glb
echo d > /tmp/mi/fardots.$n.done
