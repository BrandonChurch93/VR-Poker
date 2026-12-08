#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainvt.sh <name> <wait-for marker>: a trial of Vince's tongue's turn (B2413 (1)): the fit /tmp/mi/vince.<name>.json on both tiers, then for each tier the row in
# the game's room on b29's view (vshare.py over the mask of before, the positions being the same) and on the bench's plain bake.
n=$1; while [ ! -f $2 ]; do sleep 3; done
/tmp/mi/fitvin3.sh /tmp/vin85/$n /tmp/mi/vince.$n.json rough film > /tmp/mi/fit.$n.log 2>&1
grep -q FAILED /tmp/mi/fit.$n.log && { echo "FIT FAILED"; echo d > /tmp/mi/chainvt.$n.done; exit 1; }
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t /tmp/vin85/$n/vince-head.$t.glb $n > /tmp/mi/vb29.$n.$t.log 2>&1
  python3 /tmp/mi/vshare.py /tmp/mouth-proof/vb29/$n/vince_${t}_cam_laugh.png /tmp/mouth-proof/vb29/beforemask/vince_${t}_cam_laugh.png "$n $t, the game's room, b29's view 13.3 degrees upright" >> /tmp/mi/vb29.$n.$t.log 2>&1
  /tmp/mi/slot.sh /tmp/mi/vbench.sh $t /tmp/vin85/$n $n WN > /tmp/mi/vbench.$n.$t.log 2>&1
  echo d > /tmp/mi/chainvt.$n.$t.done
done
echo d > /tmp/mi/chainvt.$n.done
