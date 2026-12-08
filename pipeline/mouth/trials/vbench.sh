#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vbench.sh <tier> <fit dir> <name> [mask's name]: B2413 (1), Vince's laugh on the bench's plain bake at 13.3 degrees upright (faceFront, --noChain, the game
# at rest, the laugh baked in by bake.py): the plain still, the part mask's still (drawn here unless the fourth word names a lot whose mask is used: a lot
# with the same positions), and the row of vshare.py. Stills in /tmp/mouth-proof/vbench/<name>/. Run through slot.sh.
t=$1; D=$2; n=$3; mk=${4:-$n}; W=/home/user/workspace/VR-Poker; O=/tmp/mouth-proof/vbench; mkdir -p $O/$n $D/b
VF="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768 --noChain"
/tmp/mi/guard.sh || exit 1
echo "head $D/vince-head.$t.glb blob $(git -C $W hash-object $D/vince-head.$t.glb | cut -c1-8)"
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face laugh --out $D/b/vb.$t.glb > $D/b/vb.$t.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers $t --views faceFront --serve $D/b/vb.$t.glb --as laughplain --out $O/$n $VF > $O/$n/log.$t.plain.txt 2>&1) || echo "FAILED bench plain $t"
if [ $mk = $n ]; then python3 /tmp/mi/maskhead.py $D/b/vb.$t.glb $D/b/vbm.$t.glb > $D/b/vbm.$t.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers $t --views faceFront --serve $D/b/vbm.$t.glb --as laughmask --out $O/$n $VF > $O/$n/log.$t.mask.txt 2>&1) || echo "FAILED bench mask $t"; fi
rm -f $D/b/vb.$t.glb $D/b/vbm.$t.glb
python3 /tmp/mi/vshare.py $O/$n/vince_${t}_faceFront_laughplain.png $O/$mk/vince_${t}_faceFront_laughmask.png "$n $t, the bench's plain bake, faceFront 13.3 degrees upright" | cut -c1-700
echo d > /tmp/mi/vbench.$n.$t.done
