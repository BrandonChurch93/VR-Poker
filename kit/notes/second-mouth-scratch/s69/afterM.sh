#!/bin/bash
# SCRATCH: on the test's commit 90cbf5664b904fab92261fe5b3bb6f75070b0cd0: the page's rows on both tiers, then the whole gate with the bytes row
rm -f /tmp/s69/afterM.done /tmp/s69/afterM.page
cd /tmp/wtJ && git checkout -q --detach 90cbf5664b904fab92261fe5b3bb6f75070b0cd0 && git -C /home/user/workspace/vr-poker archive 90cbf5664b904fab92261fe5b3bb6f75070b0cd0 pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ; bash /tmp/don/gate_full.sh; cp /tmp/don/gate_donnie.json /tmp/don/gate_donnie_M.json; cp /tmp/don/gate.bytes.log /tmp/don/gate.bytes_M.log
echo LDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/afterM.done
