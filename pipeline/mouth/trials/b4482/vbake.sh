#!/bin/bash
# vbake.sh <label> <head glb> <tier> <views> <mix json file> <name>: the lead's B4536: Vince with one mix baked into the head's rest place (bake.py --mix) and
# served in the head's place with the game left at rest (proofP.mjs --serve, as Sal's speechWidest in /tmp/mi/partsdraw.sh), light and preset as vparts.sh's;
# the lit still and its parts picture. For a pose the game's take does not hold still at a frame's number: the take of C6.10 at its frame 14 drew another
# face than the line's own curves at their frame 14 (the take's frame is not the curve's), so the pose is baked from the curves. The baked file is removed after.
l=$1; g=$2; t=$3; V=$4; M=$5; N=$6; O=/tmp/mouth-proof/vparts/$l; W=/home/user/workspace/VR-Poker; mkdir -p $O
python3 $W/pipeline/mouth/bake.py --man vince --glb $g --mix "$(cat $M)" --out /tmp/mi/vbake.$l.$t.glb > $O/bake.$t.note 2>&1 || { echo "FAILED bake $l $t"; exit 1; }
/tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt231 && node pipeline/mouth/proofP.mjs --man Vince --tiers $t --views $V --serve /tmp/mi/vbake.$l.$t.glb --as $N --line C6.21 --preset hand.before-draw --nocaptions --parts --out $O > $O/log.$t.txt 2>&1 || echo FAILED vbake $l $t"
rm -f /tmp/mi/vbake.$l.$t.glb
echo "$l $t baked $N done $(date +%T) $(df -m / | tail -1 | awk '{print $4}') MB"; ls $O | tr '\n' ' '
