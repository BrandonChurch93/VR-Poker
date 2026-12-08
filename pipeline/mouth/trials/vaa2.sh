#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vaa.sh <kind> ...: B2964 (iii): the widest spoken shape (the recipe's face aaWidest: viseme_aa 1.0 with jawOpen 0.749) of a Vince trial on the bench's plain
# bake, faceFront, 13.3 degrees upright, --noChain, both tiers: bake.py bakes the face in, the game at rest draws it. Stills /tmp/mouth-proof/vbench/<kind>/
# vince_<tier>_faceFront13.3_aaWidest.png. One draw at a time through slot.sh.
W=/home/user/workspace/VR-Poker; O=/tmp/mouth-proof/vbench; VF="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768 --noChain"
for n in "$@"; do D=/tmp/vin85/$n; mkdir -p $O/$n $D/b
  for t in ${TIERS:-rough film}; do
    python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --mix '{"viseme_aa": 1.0, "jawOpen": 0.749}' --out $D/b/va.$t.glb > $D/b/va.$t.note 2>&1 || echo "FAILED bake $n $t"
    /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers $t --views faceFront --serve $D/b/va.$t.glb --as aaWidest --out $O/$n $VF > $O/$n/log.$t.aa.txt 2>&1 || echo FAILED aa $n $t"
    [ -f $O/$n/vince_${t}_faceFront_aaWidest.png ] && mv $O/$n/vince_${t}_faceFront_aaWidest.png $O/$n/vince_${t}_faceFront13.3_aaWidest.png; rm -f $D/b/va.$t.glb; echo "$n $t aaWidest drawn $(date +%T): $(tail -1 $D/b/va.$t.note | cut -c1-160)"
  done
done
echo d > /tmp/mi/vaa.done
