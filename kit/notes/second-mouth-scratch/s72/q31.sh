#!/bin/bash
# SCRATCH q31.sh <names...>: the page's rows on rough for the row's turn trials, the tip 769825d7's own test, each trial head laid by the test's own knob DONNIE_MOUTHPAGE_ROUGH
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s72/q31.done; exec > /tmp/s72/q31.out 2>&1
for n in "$@"; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_${n}R.log tests/world.donnie.mouthpage -t rough; echo "$n $(cat /tmp/slit/pg_${n}R.log.done)"; done
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s72/q31.done
