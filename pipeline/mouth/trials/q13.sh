#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q13.sh: after q12.sh and before q8.sh: Sal's trial T10 on rough (fit, stills, rows), then the knobs-off check again (WN's rough bytes)
while [ ! -f /tmp/mi/q12.done ]; do sleep 5; done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/T10 /tmp/mi/sal.T10.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh T10 rough laugh speechWidest
D=/tmp/mouth-proof/sal33/tongue
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/trow3.py $D/T10 rough $v $f; python3 /tmp/mi/tlum.py $D/T10 rough $v $f; python3 /tmp/mi/plum.py $D/T10 rough $v $f; python3 /tmp/mi/tgap.py $D/T10 rough $v $f; done; done
/tmp/mi/guard.sh || exit 1
rm -rf /tmp/vin33/WNchk; /tmp/mi/fitvin2.sh /tmp/vin33/WNchk /home/user/workspace/VR-Poker/pipeline/mouth/fit/trials/vince.WN.json rough; echo "WN was $(sha256sum /tmp/vin33/WN/vince-head.rough.glb | cut -c1-64)"
echo d > /tmp/mi/q13.done
