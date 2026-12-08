#!/bin/bash
# look54.sh: B3607 (3), bar 3 by the repo's own tool (pipeline/mouth/look.py, the laugh) on the faces' owner's Sal head as is (F00, /tmp/fo) and with the
# two mouthLowerDown shapes held at 0.54 (F54, /tmp/fo54, bakeshape.py). One run at a time; outputs in /tmp/mi/lk54, nothing written in the tree.
cd /home/user/workspace/VR-Poker
for k in F00=/tmp/fo F54=/tmp/fo54; do l=${k%%=*}; D=${k##*=}
  for t in film rough; do
    /tmp/mi/guard.sh || exit 3
    python3 pipeline/mouth/look.py --man sal --tier $t --glb $D/sal-head.$t.glb --faces laugh --views seat,front --png /tmp/mi/lk54/$l$t --out /tmp/mi/lk54/$l.$t.look.json > /tmp/mi/lk54/$l.$t.log 2>&1 || echo FAILED $l $t
    echo "$l $t done $(date +%T)"
  done
done
