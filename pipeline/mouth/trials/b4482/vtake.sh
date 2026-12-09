#!/bin/bash
# vtake.sh <label> <head glb> <tier> <views> <line> <frame>: the lead's B4536: Vince in the game's own take of a baked line at one frame (proofP.mjs --take <line>
# --frames <frame>, preset hand.before-draw as vparts.sh's laugh has it) on the scratch tree /tmp/wt231, the lit still and its parts picture. For the pose of the
# lower row's greatest travel in his baked lines (lowtravel.py: C6.10 frame 14). The file's name ends _<line>_f<frame>.
l=$1; g=$2; t=$3; V=$4; L=$5; F=$6; O=/tmp/mouth-proof/vparts/$l; mkdir -p $O
/tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt231 && node pipeline/mouth/proofP.mjs --man Vince --tiers $t --views $V --take $L --frames $F --preset hand.before-draw --head $g --nocaptions --parts --out $O > $O/log.$t.take.txt 2>&1 || echo FAILED vtake $l $t"
echo "$l $t take done $(date +%T) $(df -m / | tail -1 | awk '{print $4}') MB"; ls $O | tr '\n' ' '
