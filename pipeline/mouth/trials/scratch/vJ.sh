#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; B=/tmp/vin29/J/probe; O=/tmp/mouth-proof/vin29/Jbody; mkdir -p $O $B
G=/tmp/vin29/J/vince-head.rough.glb
for f in aaWidest laugh jawOpen1; do
python3 $W/pipeline/mouth/bake.py --man vince --glb $G --face $f --out $B/plain.rough.$f.glb > $B/plain.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat,frontNear,right34Near --serve $B/plain.rough.$f.glb --as ${f}body --body /tmp/vin29/H/probe/vince-body.rough.glb --out $O > $O/log.$f.txt 2>&1
done
echo d > /tmp/mi/vJ.done
