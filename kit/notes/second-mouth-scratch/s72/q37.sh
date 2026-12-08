#!/bin/bash
# SCRATCH q37.sh <name>: the unit rows of mouth-rim, mouth-rows, mouth-neck on rough with the trial head laid, then the page rows from the face's front, at 0.8 and at 0.6
n=$1; rm -f /tmp/s72/q37.done
rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$n.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb
bash /tmp/don/one.sh 769825d709f83b6e47d0c60064ce136063d85c6f /tmp/slit/unit_$n.log tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck -t rough >/dev/null 2>&1; rm -rf /tmp/lay
bash /tmp/s72/q36.sh /tmp/layF F $n; bash /tmp/s72/q36.sh /tmp/lay08 08 $n; bash /tmp/s72/q36.sh - "" $n; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s72/q37.done
