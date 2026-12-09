#!/bin/bash
# peakdraw.sh: B5024 (4). Sal, the laugh's peak (the game's take F1.03 frame 124, night.first), the join's pair (/tmp/salB/join: film blob c5fdc601, rough blob
# c647356e), film and rough, 13.3 and 26.3 degrees upright, each lit still with its flat part colours beside it (partsdraw.sh, proofP.mjs --parts, no lip loop).
# A print's draw only: no fit, no file changed.
for t in film rough; do
  echo "before $t: $(df -m /tmp | tail -1 | awk '{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg)"
  /tmp/mi/slot.sh bash /tmp/mi/partsdraw.sh take $t join_peak /tmp/salB/join seat6,seat mend
done
touch /tmp/salB/peak.done
