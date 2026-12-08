#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# snop.sh <tier> <fit dir> <stills dir> <flag> <faces...>: Sal over merge 30: the still without the piece (no_piece.py), four eyes
cd /tmp/wt26; W=/home/user/workspace/VR-Poker; t=$1; D=$2; O=$3; flag=$4; shift 4; B=$D/probe; mkdir -p $O $B
for f in "$@"; do
python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face $f --out $B/nop0.$t.$f.glb > $B/nop0.$t.$f.note 2>&1
(cd $W/pipeline/mouth && python3 no_piece.py $B/nop0.$t.$f.glb $B/nop.$t.$f.glb) > $B/nop.$t.$f.note 2>&1; rm -f $B/nop0.$t.$f.glb
node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat,seatB,seatD,seatC --serve $B/nop.$t.$f.glb --as ${f}nopiece --out $O > $O/logn.$f.txt 2>&1 || echo "FAILED nopiece $f"
done
echo d > $flag
