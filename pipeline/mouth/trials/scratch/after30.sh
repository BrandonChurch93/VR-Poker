#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# after VT30's chain: the seat's stills of VT30 (26.3 degrees upright), then the widest spoken shape of VT28, VT29, VT30 on the bench
until [ -f /tmp/mi/chainvl.VT30.done ]; do sleep 4; done
for t in rough film; do /tmp/mi/slot.sh /tmp/mi/vb29s.sh $t /tmp/vin85/VT30/vince-head.$t.glb VT30; done
/tmp/mi/vaa.sh VT30 VT28 VT29
echo d > /tmp/mi/after30.done
