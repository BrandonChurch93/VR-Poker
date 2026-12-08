#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
W=/home/user/workspace/VR-Poker; B=/tmp/sal/P/probe; cd /tmp/wt20; O=/tmp/mouth-proof/salP/x8; mkdir -p $O
cp /tmp/sal/P/sal-head.rough.glb $B/p0.glb
i=0; for pc in "1 1,0,0" "2 0,1,0" "3 0,0,1" "4 1,1,0" "5 1,0,1"; do set -- $pc; python3 $W/pipeline/mouth/paint_parts.py --glb $B/p$i.glb --out $B/p$((i+1)).glb --parts $1 --colour $2 > /dev/null; i=$((i+1)); done
python3 $W/pipeline/mouth/bake.py --man sal --glb $B/p5.glb --face laugh --out $B/fivecolours.rough.laugh.glb > $B/fivecolours.note 2>&1; rm -f $B/p[0-5].glb
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat --serve $B/fivecolours.rough.laugh.glb --as laughfivecolours --out $O > $O/log.txt 2>&1
echo d > /tmp/mi/x8.done
