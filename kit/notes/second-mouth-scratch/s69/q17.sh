#!/bin/bash
# SCRATCH q17.sh <piece.npz> names...: build each name's fit on rough with the named piece, then the page's rows on rough with the clone's test laid over 9d2a9c0231d4931c9ad3c3998964eeb7f7e57697 -> /tmp/slit/pg_<name>K.log
P=$1; shift; rm -f /tmp/s69/q17.done; for n in "$@"; do (cd /tmp/don && bash /tmp/don/build5.sh $n /tmp/don/t18/$n.fit.json $P); done > /tmp/s69/q17.build 2>&1
mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
for n in "$@"; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh 9d2a9c0231d4931c9ad3c3998964eeb7f7e57697 /tmp/slit/pg_${n}K.log tests/world.donnie.mouthpage -t rough; done
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q17.done
