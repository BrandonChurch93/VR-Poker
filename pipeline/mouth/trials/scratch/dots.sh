#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
W=/home/user/workspace/VR-Poker; cd /tmp/wt20
# R painted whole, laugh, seat and two eyes moved 2 cm
/tmp/mi/opening.sh rough /tmp/sal/R /tmp/mouth-proof/salR laugh seat,seatB,seatC
# the mouth as built in the head's own file, painted whole
B=/tmp/sal28/probe; mkdir -p $B /tmp/mouth-proof/sal28
python3 $W/pipeline/mouth/paint_parts.py --glb /tmp/sal28/sal-head.rough.glb --out $B/painted.rough.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.note 2>&1
python3 $W/pipeline/mouth/bake.py --man sal --glb $B/painted.rough.glb --face laugh --out $B/painted.rough.laugh.glb > $B/bake.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat,seatB,front --serve $B/painted.rough.laugh.glb --as laughbuilt --out /tmp/mouth-proof/sal28 > /tmp/mouth-proof/sal28/log.txt 2>&1
echo d > /tmp/mi/dots.done
