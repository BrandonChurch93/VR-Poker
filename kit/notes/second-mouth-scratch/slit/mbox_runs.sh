#!/bin/bash
# SCRATCH: B3074 (1): tests/world.donnie.mouthbox in the browser project, alone, three times: 4d0d1f05 as it is; 4d0d1f05 with the new reader laid; the join's tip be27df5d1 with the new reader laid
rm -f /tmp/slit/mbox_runs.done; rm -rf /tmp/lay
bash /tmp/don/oneb.sh 4d0d1f05 /tmp/slit/mb_old_4d0d.log tests/world.donnie.mouthbox
mkdir -p /tmp/lay/tests; cp /tmp/slit/mouthbox.new.ts /tmp/lay/tests/world.donnie.mouthbox.test.ts
bash /tmp/don/oneb.sh 4d0d1f05 /tmp/slit/mb_new_4d0d.log tests/world.donnie.mouthbox
bash /tmp/don/oneb.sh be27df5d1 /tmp/slit/mb_new_join.log tests/world.donnie.mouthbox
rm -rf /tmp/lay; echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/slit/mbox_runs.done
