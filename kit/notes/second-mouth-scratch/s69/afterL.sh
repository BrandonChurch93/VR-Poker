#!/bin/bash
# SCRATCH: on the test's commit 0ddba990310509d2f92a19dfe76ac361edc92d29: the page's rows on both tiers, then the whole gate with the bytes row
rm -f /tmp/s69/afterL.done /tmp/s69/afterL.page
ENVV="" bash /tmp/don/oneb.sh 0ddba990310509d2f92a19dfe76ac361edc92d29 /tmp/slit/pg_treeL.log tests/world.donnie.mouthpage; echo PAGE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/afterL.page
cd /tmp/wtJ && git checkout -q --detach 0ddba990310509d2f92a19dfe76ac361edc92d29 && git -C /home/user/workspace/vr-poker archive 0ddba990310509d2f92a19dfe76ac361edc92d29 pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ; bash /tmp/don/gate_full.sh; cp /tmp/don/gate_donnie.json /tmp/don/gate_donnie_L.json; cp /tmp/don/gate.bytes.log /tmp/don/gate.bytes_L.log
echo LDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/afterL.done
