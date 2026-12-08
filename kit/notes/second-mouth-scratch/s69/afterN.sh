#!/bin/bash
# SCRATCH: on the test's commit ac1222c5748d2cf1084e1977d3fd47c7f3989143: the page's rows on both tiers, then the whole gate with the bytes row
rm -f /tmp/s69/afterN.done /tmp/s69/afterN.page
until [ -s /tmp/s69/q23.done ]; do sleep 5; done
ENVV="" bash /tmp/don/oneb.sh ac1222c5748d2cf1084e1977d3fd47c7f3989143 /tmp/slit/pg_treeN.log tests/world.donnie.mouthpage; echo PAGE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/afterN.page
cd /tmp/wtJ && git checkout -q --detach ac1222c5748d2cf1084e1977d3fd47c7f3989143 && git -C /home/user/workspace/vr-poker archive ac1222c5748d2cf1084e1977d3fd47c7f3989143 pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ; bash /tmp/don/gate_full.sh; cp /tmp/don/gate_donnie.json /tmp/don/gate_donnie_N.json; cp /tmp/don/gate.bytes.log /tmp/don/gate.bytes_N.log; cp /tmp/don/gate.out /tmp/don/gate_N.out
echo LDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/afterN.done
