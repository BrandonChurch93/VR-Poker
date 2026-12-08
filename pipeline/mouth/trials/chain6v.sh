#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain6v.sh: after Vince's film draw (chainv5.sh): B2434 (5)'s bar 7 (the fitted pair VT3 and the control with the unfitted pair of 85191cf93, on merge 31's
# tree), B2483 (2)'s four stills from the seat at 70 degrees (no turn and VT3, both tiers), B2438 (3)'s control (VT3 film with the material's specular share
# at 0, on b29's view). One thing at a time, each through slot.sh.
V=/tmp/vin85
until [ -f /tmp/mi/chainv5.done ]; do sleep 5; done
/tmp/mi/slot.sh /tmp/mi/gate_vince.sh VT3 $V/VT3/vince-head.film.glb $V/VT3/vince-head.rough.glb > /tmp/mi/gate_vince.VT3.log 2>&1
/tmp/mi/slot.sh /tmp/mi/gate_vince.sh control $V/vince-head.film.glb $V/vince-head.rough.glb notsc > /tmp/mi/gate_vince.control.log 2>&1
(cd /tmp/wt26 && git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb)
echo g > /tmp/mi/chain6.gate.done
/tmp/mi/slot.sh /tmp/mi/vb70.sh rough $V/WN/vince-head.rough.glb before
/tmp/mi/slot.sh /tmp/mi/vb70.sh rough $V/VT3/vince-head.rough.glb VT3
/tmp/mi/slot.sh /tmp/mi/vb70.sh film $V/WNf/vince-head.film.glb before
/tmp/mi/slot.sh /tmp/mi/vb70.sh film $V/VT3/vince-head.film.glb VT3
echo s > /tmp/mi/chain6.b70.done
/tmp/mi/slot.sh /tmp/mi/vb29.sh film $V/VT3s0/vince-head.film.glb VT3s0
echo d > /tmp/mi/chain6.done
