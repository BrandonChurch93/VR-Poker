#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# Donnie rough B: the piece painted magenta and plain, six faces, seat and frontNear
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; D=/tmp/don29/B; B=$D/probe; O=/tmp/mouth-proof/don29/Bpaint; mkdir -p $O $B
python3 $W/pipeline/mouth/paint_parts.py --glb $D/donnie-head.rough.glb --out $B/painted.rough.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.note 2>&1
for f in aaWidest frown jawOpen1 aa laugh PP; do
python3 $W/pipeline/mouth/bake.py --man donnie --glb $B/painted.rough.glb --face $f --out $B/painted.rough.$f.glb > $B/painted.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat,frontNear --serve $B/painted.rough.$f.glb --as ${f}painted --out $O > $O/logp.$f.txt 2>&1
[ -f $B/plain.rough.$f.glb ] || python3 $W/pipeline/mouth/bake.py --man donnie --glb $D/donnie-head.rough.glb --face $f --out $B/plain.rough.$f.glb > $B/plain.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat,frontNear --serve $B/plain.rough.$f.glb --as ${f}plain --out $O > $O/log.$f.txt 2>&1
done
echo d > /tmp/mi/dpaint.done
