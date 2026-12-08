#!/bin/bash
rm -f /tmp/s72/q39.done; C=769825d709f83b6e47d0c60064ce136063d85c6f
for n in j1 j2; do rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$n.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb
  bash /tmp/don/one.sh $C /tmp/slit/unit_$n.log tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck -t rough >/dev/null 2>&1; rm -rf /tmp/lay; done
echo x > /tmp/s72/q31.done; bash /tmp/s72/q34.sh jn j1 j2 g1
bash /tmp/s72/q36.sh - "" j1 j2; bash /tmp/s72/q36.sh /tmp/lay08 08 j1 j2
echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s72/q39.done
