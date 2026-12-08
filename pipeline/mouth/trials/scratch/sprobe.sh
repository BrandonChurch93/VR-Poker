#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# sprobe.sh <tier> <fit dir> <stills dir> <flag> <faces...>: Sal over merge 30 (/tmp/wt26): the green probe from the seat (26.3 degrees) and the front (13.3 degrees)
cd /tmp/wt26; W=/home/user/workspace/VR-Poker; t=$1; D=$2; O=$3; flag=$4; shift 4; B=$D/probe; mkdir -p $O $B
for f in "$@"; do
python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe > $B/probe.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat,front --serve $B/probe.$t.$f.glb --as ${f}probe --out $O > $O/logg.$t.$f.txt 2>&1 || echo "FAILED probe $f"
rm -f $B/probe.$t.$f.glb
done
echo d > $flag
