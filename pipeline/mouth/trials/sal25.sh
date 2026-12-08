#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# sal25.sh <fit dir> <out name> [tiers]: B2666 (4): Sal's upper row against his upper lip at mouthUpperUp 0.1183 and at 0.5, level and with the head pitched 25
# degrees down. The fit's laugh with jawOpen 0.4435 and mouthUpperUpLeft/Right as named is baked into the head (bake.py --mix; the game left at rest), then the
# baked head is drawn over merge 31 (/tmp/wt26) from faceFrontNear (level, the eye 0.6 m from the upper teeth's middle, the picture the size of the 13.3 degree view from the seat's distance) and from
# faceFrontHighNear (the same eye lifted 25 degrees about the teeth: a level eye on a head pitched 25 degrees down): the part mask of each weight (u0118, u0500),
# the part mask with the lips' skin left out (nolips.py; the teeth do not move with the weight, so once), and the lit stills at 0.1183. uprow.py reads them.
D=$1; n=$2; tiers=${3:-rough film}; O=/tmp/mouth-proof/sal231/f124/$n; W=/home/user/workspace/VR-Poker; mkdir -p $O $D/nl
mix() { python3 -c "
import json; f=json.load(open('$W/pipeline/mouth/fit/sal.json'))['faces']['laugh']; f['jawOpen']=0.4435; f['mouthUpperUpLeft']=$1; f['mouthUpperUpRight']=$1; print(json.dumps(f))"; }
draw() { # <tier> <glb> <as>
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $1 --views faceFrontNear,faceFrontHighNear --faceTurn 0 --faceAim -0.0003,1.1795,-0.6449 --serve $2 --as $3 --out $O > $O/log.$3.$1.txt 2>&1 || echo FAILED $3 $1"; rm -f $2; }
for t in $tiers; do
  for u in 0.1183 0.5; do k=u$(python3 -c "print('%04d' % round($u*1000))")
    python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --mix "$(mix $u)" --out $D/nl/bake.$k.$t.glb > $D/nl/bake.$k.$t.note 2>&1
    python3 /tmp/mi/maskhead.py $D/nl/bake.$k.$t.glb $D/nl/m.$k.$t.glb > /dev/null; draw $t $D/nl/m.$k.$t.glb ${k}mask
    if [ $u = 0.1183 ]; then python3 /tmp/mi/nolips.py $D/nl/bake.$k.$t.glb $D/nl/n.$k.$t.glb; python3 /tmp/mi/maskhead.py $D/nl/n.$k.$t.glb $D/nl/nm.$k.$t.glb > /dev/null; rm -f $D/nl/n.$k.$t.glb; draw $t $D/nl/nm.$k.$t.glb nolipsmask; fi
    if [ $u = 0.1183 ]; then draw $t $D/nl/bake.$k.$t.glb $k; else rm -f $D/nl/bake.$k.$t.glb; fi
  done
  for v in faceFrontNear faceFrontHighNear; do for k in u0118 u0500; do python3 /tmp/mi/uprow.py $O/sal_${t}_${v}_${k}mask.png $O/sal_${t}_${v}_nolipsmask.png 0.3794 300,780 "L4 $t $v mouthUpperUp $k"; done; done
done
echo d > /tmp/mi/sal25.$n.done
