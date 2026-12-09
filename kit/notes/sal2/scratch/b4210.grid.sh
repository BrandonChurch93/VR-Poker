#!/bin/bash
# B4210 (2): trial 2 (scratch, never in src) from a grid of eyes about the seat's eye and from the goggles' two eyes.
# usage: grid.sh <tier> ; dirs g_<tier>_<name>
cd /home/user/workspace/vr
D=/tmp/k/thirteen/form
T=$1
FORM='{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"edge":0.004,"rounds":3}}'
run() { CAMS="{\"pos\":[$2,$3,0.9],\"target\":[0.03,1.16,-0.58],\"fov\":30}" FORM="$FORM" node $D/draw17.mjs $D/g_${T}_$1 $T > $D/g_${T}_$1.log 2>&1; echo "$1 $T done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/grid.$T.log; sleep 10; }
run eL -0.032 1.2
run eR 0.032 1.2
for y in 1.1 1.2 1.3; do for x in -0.15 0 0.15; do run x${x}_y${y} $x $y; done; done
echo ALL >> $D/grid.$T.log
