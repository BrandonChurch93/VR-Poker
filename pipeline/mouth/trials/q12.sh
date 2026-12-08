#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q12.sh: after q11b.sh and before q8.sh: Vince's trial WS2 on rough (fit, then C5.05's row)
while [ ! -f /tmp/mi/q11.done ]; do sleep 5; done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/WS2 /tmp/mi/vince.WS2.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/c505.sh WS2 /tmp/vin33/WS2/vince-head.rough.glb
echo d > /tmp/mi/q12.done
