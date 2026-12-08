#!/bin/bash
# SCRATCH: the whole gate with the bytes row on the knobs' commit
rm -f /tmp/s69/afterK.done; cd /tmp/wtJ && git checkout -q --detach 9d2a9c0231d4931c9ad3c3998964eeb7f7e57697 && git -C /home/user/workspace/vr-poker archive 9d2a9c0231d4931c9ad3c3998964eeb7f7e57697 pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ; bash /tmp/don/gate_full.sh; cp /tmp/don/gate_donnie.json /tmp/don/gate_donnie_K.json; cp /tmp/don/gate.bytes.log /tmp/don/gate.bytes_K.log
echo KDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/afterK.done
