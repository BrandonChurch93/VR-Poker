#!/bin/bash
cd /home/user/workspace/vr
D=/tmp/k/thirteen/form
until grep -q ALL $D/chain3.log 2>/dev/null; do sleep 2; done; sleep 10
run() { FORM="$4" SEAT=$3 node $D/draw18.mjs $D/$1 $2 > $D/$1.$2.log 2>&1; echo "$1 $2 done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/chain4.log; sleep 10; }
run fh film "" '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"hold":true,"edge":0.004,"rounds":3}}'
run h1 rough "" '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"hold":true,"edge":0.004,"rounds":3}}'
run sh rough 1 '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"hold":true,"edge":0.004,"rounds":3}}'
run fsh film 1 '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"hold":true,"edge":0.004,"rounds":3}}'
echo ALL >> $D/chain4.log
