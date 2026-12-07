#!/bin/bash
# usage: run.sh <tier> <before|after> <port> <dump|seat|side>
tier=$1; which=$2; port=$3; mode=$4
out=/tmp/gen/neck/cc/$tier.$which.$mode; mkdir -p $out
FACES='{"lineE1_10_frame17":{"eyeSquintLeft":0.2,"eyeSquintRight":0.212,"mouthLeft":0.082,"mouthSmileLeft":0.624,"mouthSmileRight":0.624,"mouthFrownLeft":0.11,"mouthFrownRight":0.11,"browDownRight":0.271,"browInnerUp":0.388,"browOuterUpLeft":0.537,"browOuterUpRight":0.467,"cheekSquintLeft":0.773,"cheekSquintRight":0.773,"jawOpen":0.6784},"widestSpeech":{"viseme_aa":1,"jawOpen":0.749}}'
P8=rest,laugh,lineE1_10_frame17,widestSpeech,you,sal,you+widestSpeech,sal+widestSpeech
body=""; [ "$which" = before ] && body="--body /tmp/gen/neck/before/donnie-body.$tier.glb"
cd /tmp/gen/h19
common="--root /tmp/gen/h19 --tier $tier --head /tmp/gen/neck/heads_new/donnie-head.$tier.glb $body --out $out --port $port --stills $P8"
if [ "$mode" = dump ]; then
  node /tmp/gen/neck/hd/neck_probe.mjs $common --faces "$FACES" --dumps --dumps-of-stills-only --dumps-without-stills > $out/probe.log 2>&1
  echo "probe exit $?" >> $out/probe.log
  python3 /tmp/gen/neck/hd/collar_cut.py $out/dump.$tier $out/collar_cut.json --poses $P8 > $out/collar_cut.log 2>&1
  echo "collar_cut exit $?" >> $out/collar_cut.log
elif [ "$mode" = seat ]; then
  node /tmp/gen/neck/hd/neck_probe.mjs $common --faces "$FACES" --fov 26.3 > $out/probe.log 2>&1
  echo "probe exit $?" >> $out/probe.log
else
  node /tmp/gen/neck/hd/neck_probe.mjs $common --faces "$FACES" --fov 26.3 --place 0.827,1.205,1.22 --aim 0.827,1.205,0.0 > $out/probe.log 2>&1
  echo "probe exit $?" >> $out/probe.log
fi
date > $out/done
