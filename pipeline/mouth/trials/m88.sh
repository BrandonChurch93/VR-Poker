#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# m88.sh: B2984 (5): the faces' owner's cell A of m88 (jawOpen 0.24, mouthSmileLeft/Right 0.90, mouthUpperUpLeft/Right 0.20 on 9795b8123's pair) held in /tmp
# copies of Sal's two head files by holdtarget.py (/tmp/salm88/pose.<tier>.glb), and the same copies through maskhead.py (mask, noskin); each drawn with the
# game's rest face over merge 31 from the front (13.3 degrees upright), one draw at a time through slot.sh. Stills /tmp/mouth-proof/m88/<kind>/.
O=/tmp/mouth-proof/m88
for t in rough film; do for k in pose mask noskin; do mkdir -p $O/$k
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front --faces rest --head /tmp/salm88/$k.$t.glb --out $O/$k > $O/log.$k.$t.txt 2>&1 || echo FAILED $k $t"
  [ -f $O/$k/sal_${t}_front_rest.png ] && mv $O/$k/sal_${t}_front_rest.png $O/$k/sal_${t}_front13.3_m88A.png; echo "$k $t drawn $(date +%T)"
done; done
echo d > /tmp/mi/m88.done
