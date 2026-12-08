#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainvc.sh <name>: B2566 (5): a kind fitted in /tmp/vin85/<name> drawn in the light's own tree with the light's cut (v6.sh ... cut: /tmp/wtlight, a thin clone
# of agent/b2388-vince-mouth-box at 2ed3193b5, Vince's mouthBox as the cut left it), b29's view, 13.3 degrees upright, rest and the laugh's peak, both tiers,
# plain and as the part mask (maskhead.py). Stills in /tmp/mouth-proof/v6/<name>cut and /tmp/mouth-proof/v6/<name>cutmask. Then rows A to D and SHARE on the
# laugh (tplace.py, vlow.py, vshare.py) and the red pieces at rest and at the laugh (redrow.py), to stand beside the same kind's rows over merge 31 without the cut.
n=$1; D=/tmp/vin85/$n
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/v6.sh $t ${n}cut $D/vince-head.$t.glb cut > /tmp/mi/vc.$n.$t.log 2>&1
  python3 /tmp/mi/maskhead.py $D/vince-head.$t.glb $D/mask.$t.glb > $D/mask.$t.note 2>&1
  /tmp/mi/slot.sh /tmp/mi/v6.sh $t ${n}cutmask $D/mask.$t.glb cut > /tmp/mi/vc.${n}mask.$t.log 2>&1; rm -f $D/mask.$t.glb
done
for t in rough film; do P=/tmp/mouth-proof/v6/${n}cut/vince_${t}_cam; M=/tmp/mouth-proof/v6/${n}cutmask/vince_${t}_cam
  python3 /tmp/mi/vlow.py ${P}_laugh.png ${M}_laugh.png "$n $t room, the light's cut"; python3 /tmp/mi/tplace.py ${P}_laugh.png ${M}_laugh.png "$n $t room, the light's cut"; python3 /tmp/mi/vshare.py ${P}_laugh.png ${M}_laugh.png "$n $t room, the light's cut" | cut -c1-400
  for f in rest laugh; do python3 /tmp/mi/redrow.py ${P}_$f.png ${M}_$f.png 420,400,800,620 "$n $t room, the light's cut, $f"; done
done
echo d > /tmp/mi/chainvc.$n.done
