#!/bin/bash
# chain8v.sh: bar 7 on VT3n (VT3m with the scowl in the fit's faces), then Vince's head's own test file alone with its whole output. Through slot.sh.
V=/tmp/vin85
/tmp/mi/slot.sh /tmp/mi/gate_vince.sh VT3n $V/VT3n/vince-head.film.glb $V/VT3n/vince-head.rough.glb notsc > /tmp/mi/gate_vince.VT3n.log 2>&1
/tmp/mi/slot.sh /tmp/mi/gate_vince_one.sh VT3n $V/VT3n/vince-head.film.glb $V/VT3n/vince-head.rough.glb > /tmp/mi/gate_vince_one.VT3n.out 2>&1
echo d > /tmp/mi/chain8v.done
