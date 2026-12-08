#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# b1992.sh: Sal's built film head (7a367962 / 29a6c6cd, blob 73d3d72b) over merge 31, laugh's peak, from the front (13.3 degrees upright): plain and a mask by part
cd /tmp/wt26; W=/home/user/workspace/VR-Poker; D=/tmp/sal33/Z9; B=/tmp/sal33/b1992; O=/tmp/mouth-proof/sal33/b1992; mkdir -p $B $O
python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.film.glb --face laugh --out $B/plain.film.laugh.glb > $B/plain.note 2>&1
python3 /tmp/mi/maskhead.py $B/plain.film.laugh.glb $B/mask.film.laugh.glb > $B/mask.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers film --views front,seat --serve $B/plain.film.laugh.glb --as laughplain --out $O > $O/log.plain.txt 2>&1 || echo "FAILED plain"
node pipeline/mouth/proof.mjs --man Sal --tiers film --views front,seat --serve $B/mask.film.laugh.glb --as laughmask --out $O > $O/log.mask.txt 2>&1 || echo "FAILED mask"
echo d > /tmp/mi/b1992.done
