#!/bin/bash
# vbakenm.sh <label> <head glb WITH the mark> <tier> <views> <mix json file> <name>: b4482/vbake.sh with one step more (B4615 (1)): bake.py reads the mark
# extras.mouthInside to find the piece's points, so the mix is baked into the marked head first and the mark is taken off the baked copy (nomark.py) before
# it is served. Everything else as vbake.sh. Both /tmp copies are removed after.
l=$1; g=$2; t=$3; V=$4; M=$5; N=$6; O=/tmp/mouth-proof/vparts/$l; W=/home/user/workspace/VR-Poker; mkdir -p $O
python3 $W/pipeline/mouth/bake.py --man vince --glb $g --mix "$(cat $M)" --out /tmp/mi/vbake.$l.$t.m.glb > $O/bake.$t.note 2>&1 || { echo "FAILED bake $l $t"; exit 1; }
python3 $W/pipeline/mouth/trials/b4615/nomark.py /tmp/mi/vbake.$l.$t.m.glb /tmp/mi/vbake.$l.$t.glb >> $O/bake.$t.note 2>&1 || { echo "FAILED nomark $l $t"; exit 1; }
/tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt231 && node pipeline/mouth/proofP.mjs --man Vince --tiers $t --views $V --serve /tmp/mi/vbake.$l.$t.glb --as $N --line C6.21 --preset hand.before-draw --nocaptions --parts --out $O > $O/log.$t.txt 2>&1 || echo FAILED vbake $l $t"
rm -f /tmp/mi/vbake.$l.$t.glb /tmp/mi/vbake.$l.$t.m.glb
echo "$l $t baked $N done $(date +%T) $(df -m / | tail -1 | awk '{print $4}') MB"; ls $O | tr '\n' ' '
