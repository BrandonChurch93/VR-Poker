#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
until [ -f /tmp/mi/bytes015.done ]; do sleep 3; done
bash /tmp/mi/chainvlt.sh VT31 "rough film" > /tmp/mi/chainvl.VT31.out 2>&1
for t in rough film; do /tmp/mi/slot.sh /tmp/mi/vb29s.sh $t /tmp/vin85/VT31/vince-head.$t.glb VT31; done
bash /tmp/mi/chainvlt.sh VT32 "rough film" > /tmp/mi/chainvl.VT32.out 2>&1
for t in rough film; do /tmp/mi/slot.sh /tmp/mi/vb29s.sh $t /tmp/vin85/VT32/vince-head.$t.glb VT32; done
echo d > /tmp/mi/after31.done
