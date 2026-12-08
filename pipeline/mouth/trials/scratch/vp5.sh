#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; O=/tmp/mouth-proof/vin29/K2p5; mkdir -p $O
python3 $W/pipeline/mouth/bake.py --man vince --glb /tmp/vin29/K2/painted5.glb --face aaWidest --out /tmp/vin29/K2/p5.aaWidest.glb > /tmp/vin29/K2/p5.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat,right34Near --serve /tmp/vin29/K2/p5.aaWidest.glb --as aaWidestp5 --body /tmp/vin29/H/probe/vince-body.rough.glb --out $O > $O/log.txt 2>&1
echo d > /tmp/mi/vp5.done
