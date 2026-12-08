#!/bin/bash
cd /home/user/workspace/vr
D=/tmp/k/thirteen/form
sleep 9
CAMS='{"pos":[0.2,1.25,0.9],"target":[0.03,1.16,-0.58],"fov":30}' FORM='{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"edge":0.004,"rounds":3}}' node $D/draw17.mjs $D/c1x rough > $D/c1x.rough.log 2>&1; sleep 10
CAMS='{"pos":[0.2,1.25,0.9],"target":[0.03,1.16,-0.58],"fov":30}' FORM='{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115}' node $D/draw17.mjs $D/t1x rough > $D/t1x.rough.log 2>&1
echo ALL >> $D/chain3.log
