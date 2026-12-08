#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# v6.sh <tier> <kind's name> <head glb or -> <cut|nocut>: B2434 (6), b29's reading drawn again: Vince at rest and at the laugh's peak on b29's view (preset
# hand.before-draw, seed 1987, 1280 x 720, the seat's eye [0, 1.25, 0.898] on [-0.827, 1.26, 0], 13.3 degrees upright, line C6.21) in the light's own tree
# (/tmp/wtlight, a thin clone of agent/b2388-vince-mouth-box at 2ed3193b5), with the head named served in place of the tree's (or the tree's own pair with -),
# and Vince's mouthBox of src/world/lights.ts as the cut left it (cut) or as it stood before the cut (nocut: the value the commit's own diff takes away).
# The tree's file is put back after the draw. Stills in /tmp/mouth-proof/v6/<kind>/. Run through slot.sh.
t=$1; k=$2; g=$3; c=$4; O=/tmp/mouth-proof/v6/$k; mkdir -p $O; cd /tmp/wtlight || exit 1
/tmp/mi/guard.sh || exit 1
git checkout -q src/world/lights.ts
if [ $c = nocut ]; then python3 - <<'P'
p='src/world/lights.ts'; s=open(p).read(); a='mouthBox: [0.0, -0.102, 0.010, 0.036, 0.012, 0.018],'; assert s.count(a)==1
open(p,'w').write(s.replace(a,'mouthBox: [0.0, -0.102, 0.055, 0.058, 0.032, 0.075],'))
P
fi
echo "kind $k $t: tree $(git rev-parse --short=9 HEAD), lights.ts $(git hash-object src/world/lights.ts | cut -c1-8) ($c): $(grep -n 'mouthBox: \[0.0, -0.102' src/world/lights.ts | cut -c1-80); head $([ $g = - ] && echo "the tree's own public/assets/men/vince-head.$t.glb blob $(git hash-object public/assets/men/vince-head.$t.glb | cut -c1-8)" || echo "$g blob $(git hash-object $g | cut -c1-8)")"
node pipeline/mouth/proofb29.mjs --man Vince --tiers $t --views cam --faces rest,laugh --line C6.21 $([ $g = - ] || echo --head $g) --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,13.3 --out $O > $O/log.$t.txt 2>&1 || echo "FAILED v6 $k $t"
git checkout -q src/world/lights.ts
ls -l $O/vince_${t}_cam_*.png | cut -c24-140
echo d > /tmp/mi/v6.$k.$t.done
