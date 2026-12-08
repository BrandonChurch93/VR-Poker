#!/bin/bash
# SCRATCH: k0 = the tree's fit on rough's own piece; k1 = the same with the one point of the canine's tip at x 17.0 raised from y 0.08 to 0.98
rm -f /tmp/s69/q18.done; bash /tmp/s69/q17.sh /home/user/workspace/vr-poker/pipeline/mouth/built/piece.rough.npz k0; cp /tmp/s69/q17.build /tmp/s69/q17.build.k0
bash /tmp/s69/q17.sh /tmp/s69/piece.rough_k1.npz k1; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q18.done
