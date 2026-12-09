#!/bin/bash
# lift.sh: B4829 (2), Sal's one trial of rough.teethLift 2.5 -> 3.5, a trial of its own after the one fit: the fit branch's tool at 7076a4db7
# (/tmp/wtsr1/pipeline/mouth) and its recipe with that one key changed, over Sal's head's pair 12462df04 (/tmp/salB/in4). One fit at a time.
T=/tmp/wtsr1/pipeline/mouth; O=/tmp/salB/lift; H=12462df04b42f1ed643d1d90c858ee2ed434d1f0; I=/tmp/salB/in4; rm -f $O/lift.done
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | tail -1 | awk '{print $4}') $(date +%T)"
for t in rough film; do python3 $T/fit_mouth_first.py --man sal --tier $t --in $I/sal-head.$t.glb --out $O/pair/sal-head.$t.glb --fit $O/sal.lift.json --report $O/pair/sal.$t.json --from $H > $O/pair/fit.$t.log 2>&1; echo "lift $t rc $? $(date +%T) $(sha256sum $O/pair/sal-head.$t.glb | cut -c1-64) $(stat -c %s $O/pair/sal-head.$t.glb) B"; done
echo done > $O/lift.done
