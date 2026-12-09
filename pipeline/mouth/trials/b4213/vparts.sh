#!/bin/bash
# vparts.sh <label> <head glb> <tier> <views> [faces]: B4213 (2): Vince's laugh's peak (proofP.mjs --faces $F --line C6.21, preset hand.before-draw) on the scratch
# tree /tmp/wt231 (the line's light with his switch at lights.ts 1269: on for a head without mouthInside, off with it), the lit still and its parts picture.
l=$1; g=$2; t=$3; V=$4; F=${5:-laugh}; O=/tmp/mouth-proof/vparts/$l; mkdir -p $O
/tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt231 && node pipeline/mouth/proofP.mjs --man Vince --tiers $t --views $V --faces $F --line C6.21 --preset hand.before-draw --head $g --nocaptions --parts --out $O > $O/log.$t.txt 2>&1 || echo FAILED vparts $l $t"
echo "$l $t done $(date +%T) $(df -m / | tail -1 | awk '{print $4}') MB"; ls $O | tr '\n' ' '
