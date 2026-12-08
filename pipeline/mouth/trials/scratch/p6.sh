#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; O=/tmp/mouth-proof/sal25probe/x6; mkdir -p $O
python3 $W/pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.rough.glb --face laugh --out /tmp/sal/probe/probe6.rough.laugh.glb --probe --probe-under head > /tmp/sal/probe/probe6.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --serve /tmp/sal/probe/probe6.rough.laugh.glb --as laughprobeunderhead --out $O > $O/log1.txt 2>&1
echo d > /tmp/mi/p6.done
