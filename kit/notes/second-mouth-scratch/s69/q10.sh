#!/bin/bash
# SCRATCH q10.sh <log tag> <env...>: the page's rows on the tree's pair (06627542's heads = dd5f0699's), rough alone, with the clone's test file laid
rm -f /tmp/s69/q10.done; T=$1; shift
mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
ENVV="$*" bash /tmp/don/oneb.sh dd5f0699eda355794cf465bf0707a14cfb4d7435 /tmp/slit/pg_$T.log tests/world.donnie.mouthpage -t rough
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q10.done
