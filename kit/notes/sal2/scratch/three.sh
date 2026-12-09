#!/bin/bash
# SCRATCH B3765 (v): film stills from the seat, ages 56..70 every second, on three trees, one draw at a time.
cd /home/user/workspace/vr
for pair in "d:be543c54" "c:4d18d3204"; do
  n=${pair%%:*}; h=${pair##*:}
  git checkout -q --detach $h || { echo "checkout $h failed"; exit 1; }
  echo "== $n $(git rev-parse HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
  KEEP=56,58,60,62,64,66,68,70 AGES=72 node /tmp/k/thirteen/strip/draw6.mjs /tmp/k/thirteen/strip/v_$n film > /tmp/k/thirteen/strip/v_$n.log 2>&1
  echo "exit $? ; $(ls /tmp/k/thirteen/strip/v_$n | wc -l) files"
  sleep 10
done
git checkout -q scratch/merge-yaw
echo "DONE $(git rev-parse --abbrev-ref HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
