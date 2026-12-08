#!/bin/bash
# eyes.sh TIER PORT : the stills the eyes' page readings are read from, of this folder's TIER head file and its two marked copies, in the scratch tree as it stands
T=$1; P=$2; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=${ROOT:-/tmp/w/j2}; S=/tmp/rr/e; M=/tmp/rr/m; H=$D/donnie-head.$T.glb
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1280,720"
st() { n=$1; h=$2; shift; shift; node $D/ring_still.mjs --root $R --tier $T --head $h --out $S/$n.png --port $P "$@" > $S/$n.log 2>&1; echo "$T $n exit $? $(date -u +%T)" >> /tmp/rr/done.txt; }
stgl() { n=$1; h=$2; shift; shift; xvfb-run -a node $D/ring_still.mjs --root $R --tier $T --head $h --out $S/$n.png --port $P --drawer gl "$@" > $S/$n.log 2>&1; echo "$T $n exit $? $(date -u +%T)" >> /tmp/rr/done.txt; }
sp() { n=$1; shift; node $D/seat_pair.mjs --root $R --tier $T --port $P --out $S/$n "$@" > $S/$n.log 2>&1; echo "$T $n exit $? $(date -u +%T)" >> /tmp/rr/done.txt; }
st ring.$T $H
st n17.$T $H $SEAT --fov 17; st mk17.$T $M/mk.$T.glb $SEAT --fov 17; st wb17.$T $M/wb.$T.glb $SEAT --fov 17
st n26.$T $H $SEAT --fov 26.3; st wb26.$T $M/wb.$T.glb $SEAT --fov 26.3
stgl n13gl.$T $H $SEAT --fov 13.3; stgl n26gl.$T $H $SEAT --fov 26.3
stgl wb13gl.$T $M/wb.$T.glb $SEAT --fov 13.3; stgl wb26gl.$T $M/wb.$T.glb $SEAT --fov 26.3
sp cards17.$T --heads mk=$M/mk.$T.glb --page-eye-look --faces '{"rest":{}}'
sp cards26.$T --heads named=$H,wb=$M/wb.$T.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3
sp blink26.$T --heads named=$H,wb=$M/wb.$T.glb --eyes-at-rest --faces '{"blink":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' --fov 26.3
echo "eyes $T done $(date -u +%T)" >> /tmp/rr/done.txt
