#!/bin/bash
# SCRATCH: on the merge commit: the whole gate, my unit rows with their prints, the page's rows on both tiers
rm -f /tmp/s69/afterI.done; cd /tmp/wtJ && git checkout -q --detach b44645cab610560f67240da3ebf4e0914d4c53cb && git -C /home/user/workspace/vr-poker archive b44645cab610560f67240da3ebf4e0914d4c53cb pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ; bash /tmp/don/gate_full.sh; cp /tmp/don/gate_donnie.json /tmp/don/gate_donnie_I.json
echo GATE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/afterI.gate
bash /tmp/s69/rows_unit.sh b44645cab610560f67240da3ebf4e0914d4c53cb after
ENVV="" bash /tmp/don/oneb.sh b44645cab610560f67240da3ebf4e0914d4c53cb /tmp/slit/pg_mergeI.log tests/world.donnie.mouthpage
echo ADONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/afterI.done
