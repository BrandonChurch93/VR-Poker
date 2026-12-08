#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# dots2.sh <pair dir> <stills dir> <face> : the piece painted whole and unpainted, as fitted and with the low right wall moved 5 mm, five eyes round the seat
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; src=$1; O=$2; f=$3; B=$src/probe; mkdir -p $B $O
V=seat,seatB,seatC,seatD,seatE
[ -f $B/painted.rough.glb ] || python3 $W/pipeline/mouth/paint_parts.py --glb $src/sal-head.rough.glb --out $B/painted.rough.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.rough.note 2>&1
python3 $W/pipeline/mouth/bake.py --man sal --glb $B/painted.rough.glb --face $f --out $B/painted.rough.$f.glb > $B/painted.rough.$f.note 2>&1
python3 $W/pipeline/mouth/bake.py --man sal --glb $src/sal-head.rough.glb --face $f --out $B/plain.rough.$f.glb > $B/plain.rough.$f.note 2>&1
python3 /tmp/mi/movelow.py $B/painted.rough.$f.glb $B/paintedmoved.rough.$f.glb 5 > $B/moved.note
python3 /tmp/mi/movelow.py $B/plain.rough.$f.glb $B/plainmoved.rough.$f.glb 5 >> $B/moved.note
for k in painted plain paintedmoved plainmoved; do node pipeline/mouth/proof.mjs --man Sal --tiers rough --views $V --serve $B/$k.rough.$f.glb --as $f$k --out $O > $O/log.$f.$k.txt 2>&1 || echo "FAILED $k"; done
echo d > /tmp/mi/dots2.done
