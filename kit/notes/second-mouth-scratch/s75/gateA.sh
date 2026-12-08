#!/bin/bash
rm -f /tmp/s75/gateA.done; cd /tmp/wtJ && git checkout -q --detach 58b12ff70cbb0849e740947b6d8d8dd54df16788 && git -C /home/user/workspace/vr-poker archive 58b12ff70cbb0849e740947b6d8d8dd54df16788 pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ; bash /tmp/don/gate_full.sh; echo GDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/gateA.done
