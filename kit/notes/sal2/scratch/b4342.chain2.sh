#!/bin/bash
# B4246: as it stands (A) and trial 2 (U, the form of sheet m305) drawn again on the tree the new form is drawn on.
cd /home/user/workspace/vr
D=/tmp/k/thirteen/wing; F=/tmp/k/thirteen/form
U='{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"edge":0.004,"rounds":3}}'
run() { # name tier seat form
  FORM="$4" SEAT=$3 node $F/draw19.mjs $D/$1 $2 > $D/$1.log 2>&1; echo "$1 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/chain2.log; sleep 10; }
run A_rough_close rough "" ""
run A_rough_seat rough 1 ""
run A_film_close film "" ""
run A_film_seat film 1 ""
run U_rough_close rough "" "$U"
run U_rough_seat rough 1 "$U"
run U_film_close film "" "$U"
run U_film_seat film 1 "$U"
echo ALL >> $D/chain2.log
