#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q4.sh: after q3.sh: C5.05's row on Vince's trial WN
while [ ! -f /tmp/mi/q3.done ]; do sleep 5; done
/tmp/mi/c505.sh WN /tmp/vin33/WN/vince-head.rough.glb
echo d > /tmp/mi/q4.done
