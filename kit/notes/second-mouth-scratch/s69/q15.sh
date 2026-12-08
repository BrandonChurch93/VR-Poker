#!/bin/bash
# SCRATCH q15.sh <tag>: the page's rows on the pair of 91929f4d (= dd5f0699's heads), both tiers in one run, with the clone's test file laid
rm -f /tmp/s69/q15.done; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
ENVV="" bash /tmp/don/oneb.sh 91929f4d27b23aacb2cedaa030ba3fde687dec55 /tmp/slit/pg_$1.log tests/world.donnie.mouthpage
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q15.done
