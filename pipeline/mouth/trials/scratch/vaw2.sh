#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; B=/tmp/vin29/H/probe; O=/tmp/mouth-proof/vin29/trace
python3 $W/pipeline/mouth/bake.py --man vince --glb $B/painted.rough.glb --face aaWidest --out $B/painted.rough.aaWidest.glb > $B/painted.aaWidest.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat --serve $B/painted.rough.aaWidest.glb --as aaWidestpainted --out $O > $O/log.aawpainted.txt 2>&1
echo d > /tmp/mi/vaw2.done
