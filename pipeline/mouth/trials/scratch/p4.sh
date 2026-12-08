#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; O=/tmp/mouth-proof/sal25probe/x4; mkdir -p $O
python3 $W/pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.rough.glb --face laugh --out /tmp/sal/probe/probe4.rough.laugh.glb --probe > /tmp/sal/probe/probe4.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat,left34,right34 --serve /tmp/sal/probe/probe4.rough.laugh.glb --as laughprobe4 --out $O > $O/log1.txt 2>&1
echo d > /tmp/mi/p4.done
