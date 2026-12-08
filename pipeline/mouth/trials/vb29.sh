#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vb29.sh <tier> <head glb> <name>: Vince's laugh on the view of the light's sheet b29 (preset hand.before-draw, seed 1987, 1280 x 720, the seat's eye
# [0, 1.25, 0.898] on [-0.827, 1.26, 0], 13.3 degrees upright, line C6.21, tick 60 of the line, the voice at its peak), over merge 31, with the head named
# served in place of the tree's (the faces driven by the game). The still goes to /tmp/mouth-proof/vb29/<name>/. Run through slot.sh.
t=$1; g=$2; n=$3; O=/tmp/mouth-proof/vb29/$n; mkdir -p $O
/tmp/mi/guard.sh || exit 1
echo "head $g blob $(git -C /home/user/workspace/VR-Poker hash-object $g | cut -c1-8)"
(cd /tmp/wt26 && node pipeline/mouth/proofb29.mjs --man Vince --tiers $t --views cam --faces laugh --line C6.21 --head $g --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,13.3 --out $O > $O/log.$t.txt 2>&1) || echo "FAILED b29 $t"
ls -l $O/vince_${t}_cam_laugh.png | cut -c1-120
echo d > /tmp/mi/vb29.$n.$t.done
