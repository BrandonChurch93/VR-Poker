#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainv4.sh (B2413 (1)): after chainv3: VT2 (the tongue's turn at a share of 0.6), the fit on both tiers, then for each tier the row in the game's room on
# b29's view (vshare.py over the mask of before, the positions being the same) and on the bench.
while [ ! -f /tmp/mi/chainv3.done ]; do sleep 3; done
/tmp/mi/fitvin3.sh /tmp/vin85/VT2 /tmp/mi/vince.VT2.json rough film > /tmp/mi/fit.VT2.log 2>&1
grep -q FAILED /tmp/mi/fit.VT2.log && { echo "FIT FAILED"; echo d > /tmp/mi/chainv4.done; exit 1; }
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t /tmp/vin85/VT2/vince-head.$t.glb VT2 > /tmp/mi/vb29.VT2.$t.log 2>&1
  python3 /tmp/mi/vshare.py /tmp/mouth-proof/vb29/VT2/vince_${t}_cam_laugh.png /tmp/mouth-proof/vb29/beforemask/vince_${t}_cam_laugh.png "VT2 $t, the game's room, b29's view 13.3 degrees upright" >> /tmp/mi/vb29.VT2.$t.log 2>&1
  /tmp/mi/slot.sh /tmp/mi/vbench.sh $t /tmp/vin85/VT2 VT2 WN > /tmp/mi/vbench.VT2.$t.log 2>&1
  echo d > /tmp/mi/chainv4.$t.done
done
echo d > /tmp/mi/chainv4.done
