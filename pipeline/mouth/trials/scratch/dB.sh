#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; B=/tmp/don29/B/probe; O=/tmp/mouth-proof/don29/B; mkdir -p $O $B
for f in aaWidest laugh; do
python3 $W/pipeline/mouth/bake.py --man donnie --glb /tmp/don29/B/donnie-head.rough.glb --face $f --out $B/plain.rough.$f.glb > $B/plain.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat,frontNear --serve $B/plain.rough.$f.glb --as ${f}plain --out $O > $O/log.$f.txt 2>&1
done
echo d > /tmp/mi/dB.done
