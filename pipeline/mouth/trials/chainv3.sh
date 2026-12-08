#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainv3.sh (B2413 (1)): after chainv2: the row before the turn on the bench (rough, film); the fit VT1 (the tongue's normals toward the back of the mouth)
# on both tiers; the row after the turn in the game's room on b29's view and on the bench (plain stills; the masks of before, the positions being the same).
while [ ! -f /tmp/mi/chainv2.done ]; do sleep 3; done
/tmp/mi/slot.sh /tmp/mi/vbench.sh rough /tmp/vin85/WN WN > /tmp/mi/vbench.WN.rough.log 2>&1
/tmp/mi/slot.sh /tmp/mi/vbench.sh film /tmp/vin85/WNf WN > /tmp/mi/vbench.WN.film.log 2>&1
echo d > /tmp/mi/chainv3a.done
/tmp/mi/fitvin3.sh /tmp/vin85/VT1 /tmp/mi/vince.VT1.json rough film > /tmp/mi/fit.VT1.log 2>&1
grep -q FAILED /tmp/mi/fit.VT1.log && { echo "FIT FAILED"; echo d > /tmp/mi/chainv3.done; exit 1; }
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t /tmp/vin85/VT1/vince-head.$t.glb VT1 > /tmp/mi/vb29.VT1.$t.log 2>&1
  /tmp/mi/slot.sh /tmp/mi/vbench.sh $t /tmp/vin85/VT1 VT1 WN > /tmp/mi/vbench.VT1.$t.log 2>&1
  echo d > /tmp/mi/chainv3.$t.done
done
echo d > /tmp/mi/chainv3.done
