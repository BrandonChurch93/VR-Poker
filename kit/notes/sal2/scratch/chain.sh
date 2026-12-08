#!/bin/bash
cd /home/user/workspace/vr
D=/tmp/k/thirteen/form
run() { # dir tier seat form
  if [ -n "$4" ]; then FORM="$4" SEAT=$3 node $D/draw16.mjs $D/$1 $2 > $D/$1.$2.log 2>&1; else SEAT=$3 node $D/draw16.mjs $D/$1 $2 > $D/$1.$2.log 2>&1; fi
  echo "$1 $2 done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/chain.log; sleep 10; }
run fq film "" '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"edge":0.005,"rounds":4}}'
run sq rough 1 '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"edge":0.005,"rounds":4}}'
run st2 rough 1 '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115}'
run fsq film 1 '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"edge":0.005,"rounds":4}}'
run fst film 1 '{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115}'
run fsa film 1 ''
echo ALL >> $D/chain.log
