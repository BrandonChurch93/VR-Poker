#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# opening.sh <tier> <dir of the fitted pair> <stills dir> <face> <views> : the same face with the piece painted magenta, for green.py --opening
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; t=$1; src=$2; O=$3; f=$4; v=$5
B=$src/probe; mkdir -p $O/$t $B
[ -f $B/painted.$t.glb ] || python3 $W/pipeline/mouth/paint_parts.py --glb $src/sal-head.$t.glb --out $B/painted.$t.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.$t.note 2>&1
python3 $W/pipeline/mouth/bake.py --man sal --glb $B/painted.$t.glb --face $f --out $B/painted.$t.$f.glb > $B/painted.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers $t --views $v --serve $B/painted.$t.$f.glb --as ${f}painted --out $O/$t > $O/$t/log.$f.painted.txt 2>&1 || echo "FAILED $t $f"
echo done > /tmp/mi/opening.$t.$f.done
