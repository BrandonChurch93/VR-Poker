#!/bin/bash
# B4421: A (as it stands) and U (trial 2) drawn again on one tree with draw20 (normals made again on the moved and the added points alone).
cd /home/user/workspace/vr
D=/tmp/k/thirteen/u2; F=/tmp/k/thirteen/form
U='{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"edge":0.004,"rounds":3}}'
echo "START $(git rev-parse HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/chain5.log
run() { # name tier seat form
  FORM="$4" SEAT=$3 node $F/draw20.mjs $D/$1 $2 > $D/$1.log 2>&1; echo "$1 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/chain5.log; sleep 10; }
run A_rough_close rough "" ""
run U_rough_close rough "" "$U"
run A_rough_seat rough 1 ""
run U_rough_seat rough 1 "$U"
run A_film_close film "" ""
run U_film_close film "" "$U"
run A_film_seat film 1 ""
run U_film_seat film 1 "$U"
echo ALL >> $D/chain5.log
