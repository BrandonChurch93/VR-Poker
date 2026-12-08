#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; B=/tmp/vin29/H/probe; O=/tmp/mouth-proof/vin29/hidden.rough; mkdir -p $O
for f in aaWidest laugh rest smile; do
python3 $W/pipeline/mouth/bake.py --man vince --glb /tmp/vin29/H/hidden.rough.glb --face $f --out $B/hidden.rough.$f.glb > $B/hidden.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat,frontNear,right34Near,left34Wide --serve $B/hidden.rough.$f.glb --as ${f}hidden --out $O > $O/log.$f.txt 2>&1 || echo "FAILED $f"
done
echo d > /tmp/mi/vhid29.done
