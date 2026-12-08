#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; B=/tmp/don29/A/probe; O=/tmp/mouth-proof/don29/five; mkdir -p $O
python3 $W/pipeline/mouth/bake.py --man donnie --glb $B/fivewhite.rough.glb --face aaWidest --out $B/fivewhite.rough.aaWidest.glb > $B/fivewhite.note 2>&1
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat --serve $B/fivewhite.rough.aaWidest.glb --as aaWidestfive --out $O > $O/log.txt 2>&1
python3 $W/pipeline/mouth/bake.py --man donnie --glb /tmp/don29/A/donnie-head.rough.glb --face aaWidest --out $B/plain.rough.aaWidest.glb > $B/plain.note 2>&1
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat --serve $B/plain.rough.aaWidest.glb --as aaWidestplain --out $O > $O/log2.txt 2>&1
echo d > /tmp/mi/d5.done
