#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vrow.sh <name> <dir of vince-head.<tier>.glb> [tiers]: B3571 (4), the stills for Vince's lower row's width over the mouth's width at the laugh: his laugh's
# peak (proofb29.mjs --faces laugh --line C6.21, preset hand.before-draw, 1,280 by 720) from his face's front (the seat's eye turned 16.3 degrees about the aim
# toward his left: 0.2188, 1.25, 0.6298; 13.3 degrees upright), on the tree VROWTREE (default /tmp/wt26, b09bcdfe5, the page's own light), twice a tier: the
# part mask's head (maskhead.py: skin grey, upper row red, lower row green) and the head as it is. Stills /tmp/mouth-proof/vrow/<name>/vince_<tier>_{mask,plain}.png.
# Views: env VROWVIEWS, words name:eye:lens (default front:0.2188,1.25,0.6298:13.3; the game's two: seat13:0,1.25,0.898:13.3 seat26:0,1.25,0.898:26.3);
# the stills are then vince_<tier>_<view>_{mask,plain}.png. One draw at a time through slot.sh; read by vwidth.py.
n=$1; D=$2; TIERS=${3:-rough film}; VIEWS=${VROWVIEWS:-front:0.2188,1.25,0.6298:13.3}; W=${VROWTREE:-/tmp/wt26}; O=/tmp/mouth-proof/vrow/$n; mkdir -p $O /tmp/vrow
for t in $TIERS; do g=/tmp/vrow/$n.mask.$t.glb; python3 /tmp/mi/maskhead.py $D/vince-head.$t.glb $g > /tmp/vrow/$n.mask.$t.note 2>&1 || { echo "FAILED mask $n $t"; continue; }
  echo "$n $t: head $D/vince-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/vince-head.$t.glb | cut -c1-8), tree $W"
  for vw in $VIEWS; do nm=${vw%%:*}; r=${vw#*:}; eye=${r%%:*}; fov=${r##*:}
  for k in mask plain; do h=$g; [ $k = plain ] && h=$D/vince-head.$t.glb; o=$O/$k.$t.$nm; mkdir -p $o
    /tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd $W && node pipeline/mouth/proofb29.mjs --man Vince --tiers $t --views cam --faces laugh --line C6.21 --head $h --preset hand.before-draw --w 1280 --h 720 --cam $eye,-0.827,1.26,0,$fov --out $o > $o/log.txt 2>&1 || echo FAILED vrow $n $t $nm $k"
    [ -e $o/vince_${t}_cam_laugh.png ] && mv $o/vince_${t}_cam_laugh.png $O/vince_${t}_${nm}_$k.png
  done; done; rm -f $g
done
echo d > /tmp/mi/vrow.$n.done  # the chain's own marker is the caller's
