#!/bin/bash
# q14.sh: after q13.sh: Vince's trial WS3 on rough (fit, then C5.05's row)
while [ ! -f /tmp/mi/q13.done ]; do sleep 5; done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/WS3 /tmp/mi/vince.WS3.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/c505.sh WS3 /tmp/vin33/WS3/vince-head.rough.glb
echo d > /tmp/mi/q14.done
