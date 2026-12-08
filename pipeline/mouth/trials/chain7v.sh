#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain7v.sh: bar 7 again on the mended pair VT3m (VT3 with the piece's tangents square and extras.skinBehindTheLips numbered again), then Vince's head's own
# test file alone with its whole output, on VT3m and on the control (the unfitted pair of 85191cf93). One thing at a time, each through slot.sh.
V=/tmp/vin85
/tmp/mi/slot.sh /tmp/mi/gate_vince.sh VT3m $V/VT3m/vince-head.film.glb $V/VT3m/vince-head.rough.glb notsc > /tmp/mi/gate_vince.VT3m.log 2>&1
/tmp/mi/slot.sh /tmp/mi/gate_vince_one.sh VT3m $V/VT3m/vince-head.film.glb $V/VT3m/vince-head.rough.glb > /tmp/mi/gate_vince_one.VT3m.out 2>&1
/tmp/mi/slot.sh /tmp/mi/gate_vince_one.sh control $V/vince-head.film.glb $V/vince-head.rough.glb > /tmp/mi/gate_vince_one.control.out 2>&1
echo d > /tmp/mi/chain7v.done
