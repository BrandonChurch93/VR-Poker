#!/bin/bash
# SCRATCH try6.sh <names...>: the slits' row of the scratch tree (/tmp/slit/scratch2.commit) on rough with /tmp/hd/<name>.rough.glb laid in, one after another ("-" lays nothing)
C=$(cat /tmp/slit/scratch2.commit); rm -f /tmp/slit/try6.done
for N in "$@"; do rm -rf /tmp/lay; if [ "$N" != "-" ]; then mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$N.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb; fi
  bash /tmp/don/one.sh $C /tmp/slit/try7_$N.log tests/scene.donnie.mouth-inside.test.ts -t "inside his upper row"; rm -rf /tmp/lay; done
echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/slit/try6.done
