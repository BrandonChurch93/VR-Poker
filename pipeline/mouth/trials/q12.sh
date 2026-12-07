#!/bin/bash
# q12.sh: after q11b.sh and before q8.sh: Vince's trial WS2 on rough (fit, then C5.05's row)
while [ ! -f /tmp/mi/q11.done ]; do sleep 5; done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/WS2 /tmp/mi/vince.WS2.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/c505.sh WS2 /tmp/vin33/WS2/vince-head.rough.glb
echo d > /tmp/mi/q12.done
