#!/bin/bash
# SCRATCH q28.sh: the page's rows on rough for the notches' trials n4 n5 n6 (the clone's test with the taper's row laid over ac1222c5)
C=ac1222c5748d2cf1084e1977d3fd47c7f3989143; rm -f /tmp/s69/q28.done; exec > /tmp/s69/q28.out 2>&1
mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
for n in "$@"; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_${n}R.log tests/world.donnie.mouthpage -t rough; echo "$n $(cat /tmp/slit/pg_${n}R.log.done)"; done
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q28.done
