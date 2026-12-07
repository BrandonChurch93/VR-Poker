#!/bin/bash
# q16.sh: after q15.sh: Vince's trial WS4 on rough (fit, then C5.05's row)
while [ ! -f /tmp/mi/q15.done ]; do sleep 5; done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/WS4 /tmp/mi/vince.WS4.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/c505.sh WS4 /tmp/vin33/WS4/vince-head.rough.glb
echo d > /tmp/mi/q16.done
