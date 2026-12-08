#!/bin/bash
# vl4.sh <tier> <head glb> <name> <vincemouth: 0|1> <fov>: B3159 (5): Vince's laugh on b29's view drawn on the light's trial tree /tmp/wtL (f214057cc, parent
# 3ddfc329e), with his switch off (?vincemouth=0: the tree's light as 3ddfc329e's) or on (the page's default). Stills in /tmp/mouth-proof/vl4/<name>_<fov>/.
t=$1; g=$2; n=$3; vm=$4; fov=$5; O=/tmp/mouth-proof/vl4/${n}_$fov; mkdir -p $O
/tmp/mi/guard.sh || exit 1
echo "head $g blob $(git -C /home/user/workspace/VR-Poker hash-object $g | cut -c1-8) vincemouth $vm fov $fov"
(cd /tmp/wtL && node pipeline/mouth/proofb29.mjs --man Vince --tiers $t --views cam --faces laugh --line C6.21 --head $g --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,$fov $([ "$vm" = 0 ] && echo --vincemouth 0) --out $O > $O/log.$t.txt 2>&1) || echo "FAILED vl4 $t $n"
ls -l $O/vince_${t}_cam_laugh.png | cut -c1-120
