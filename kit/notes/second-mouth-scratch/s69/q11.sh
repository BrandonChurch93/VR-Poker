#!/bin/bash
# SCRATCH q11.sh names...: the page's rows, rough alone, outline by the teeth_upper node, on heads already built in /tmp/hd; logs /tmp/slit/pg_<name>N.log
rm -f /tmp/s69/q11.done; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
for n in "$@"; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb DONNIE_MOUTHPAGE_OUTLINE=node" bash /tmp/don/oneb.sh f883e76f946b3118529322d2a11866d0a3b7e677 /tmp/slit/pg_${n}N.log tests/world.donnie.mouthpage -t rough; done
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q11.done
