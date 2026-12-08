#!/bin/bash
rm -f /tmp/s69/gateH.done; cd /tmp/wtJ && git checkout -q --detach 087864dfe0d2b63f624fec887f8390f82f00e2cb && git -C /home/user/workspace/vr-poker archive 087864dfe0d2b63f624fec887f8390f82f00e2cb pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ; bash /tmp/don/gate_full.sh; echo GDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/gateH.done
