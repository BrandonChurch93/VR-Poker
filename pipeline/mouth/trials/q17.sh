#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q17.sh: after q16.sh: B2237 (3), the bench's flag --noChain on Vince's WN rough, the smile: faceLeft34 and seat, drawn without the flag, with it, and without it
# again (the control); chainrow.py reads the three
while [ ! -f /tmp/mi/q16.done ]; do sleep 5; done
W=/home/user/workspace/VR-Poker; D=/tmp/vin33/WN; O=/tmp/mouth-proof/vin33/WN/chain; mkdir -p $O $D/b
cp $W/pipeline/mouth/proof.mjs /tmp/wt26/pipeline/mouth/proof.mjs.new && mv /tmp/wt26/pipeline/mouth/proof.mjs.new /tmp/wt26/pipeline/mouth/proof.mjs
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face smile --out $D/b/chain.smile.glb > $D/b/chain.smile.note 2>&1
F="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"
for k in off1 on off2; do
  /tmp/mi/guard.sh || exit 1
  x=""; [ $k = on ] && x="--noChain"
  (cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers rough --views faceLeft34,seat --serve $D/b/chain.smile.glb --as chain$k --out $O $F $x > $O/log.$k.txt 2>&1) || echo "FAILED $k"
  grep -h "noChain" $O/log.$k.txt
done
ls $O | tr '\n' ' '; echo
for v in faceLeft34 seat; do python3 /tmp/mi/chainrow.py $O/vince_rough_${v}_chainoff1.png $O/vince_rough_${v}_chainon.png $O/vince_rough_${v}_chainoff1.png $O/vince_rough_${v}_chainoff2.png; done
echo d > /tmp/mi/q17.done
