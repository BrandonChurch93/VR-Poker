#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# spaint.sh <tier> <fit dir> <stills dir> <flag> <faces...>: Sal over merge 30 (/tmp/wt26): the piece painted magenta, plain, and with the green probe
cd /tmp/wt26; W=/home/user/workspace/VR-Poker; t=$1; D=$2; O=$3; flag=$4; shift 4; B=$D/probe; mkdir -p $O $B
[ -f $B/painted.$t.glb ] || python3 $W/pipeline/mouth/paint_parts.py --glb $D/sal-head.$t.glb --out $B/painted.$t.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.$t.note 2>&1
for f in "$@"; do
python3 $W/pipeline/mouth/bake.py --man sal --glb $B/painted.$t.glb --face $f --out $B/painted.$t.$f.glb > $B/painted.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat,seatB,seatD,seatC --serve $B/painted.$t.$f.glb --as ${f}painted --out $O > $O/logp.$f.txt 2>&1 || echo "FAILED painted $f"
[ -f $B/plain.$t.$f.glb ] || python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face $f --out $B/plain.$t.$f.glb > $B/plain.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat,seatB,seatD,seatC,front --serve $B/plain.$t.$f.glb --as ${f}plain --out $O > $O/log.$f.txt 2>&1 || echo "FAILED plain $f"
python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe > $B/probe.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat,front --serve $B/probe.$t.$f.glb --as ${f}probe --out $O > $O/logg.$f.txt 2>&1 || echo "FAILED probe $f"
done
echo d > $flag
