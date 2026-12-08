#!/bin/bash
# SCRATCH q22 <tag> [-t tier]: the clone's test laid over 0ddba990 on the tree's pair
rm -f /tmp/s69/q22.done; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
T=$1; shift
ENVV="" bash /tmp/don/oneb.sh 0ddba990310509d2f92a19dfe76ac361edc92d29 /tmp/slit/pg_$T.log tests/world.donnie.mouthpage "$@"
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q22.done
