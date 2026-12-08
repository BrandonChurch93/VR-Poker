#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; B=/tmp/vin29/H/probe; O=/tmp/mouth-proof/vin29/trace
python3 $W/pipeline/mouth/bake.py --man vince --glb /tmp/vin29/H/vince-head.rough.glb --face aaWidest --out $B/plain.rough.aaWidest.glb > $B/plain.aaWidest.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat,frontNear --serve $B/plain.rough.aaWidest.glb --as aaWidestplain --out $O > $O/log.aawplain.txt 2>&1
python3 $W/pipeline/mouth/bake.py --man vince --glb /tmp/vin29/vince-head.rough.glb --face aaWidest --out $B/asbuilt.rough.aaWidest.glb > $B/asbuilt.aaWidest.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat --serve $B/asbuilt.rough.aaWidest.glb --as aaWidestasbuilt --out $O > $O/log.aawasbuilt.txt 2>&1
echo d > /tmp/mi/vaw.done
