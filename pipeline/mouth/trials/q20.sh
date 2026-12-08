#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q20.sh: after q19.sh: Sal's trial T13 (T12 with film's own hollow floor and tongue colour): rough fitted to see its bytes stand as T12's, then film fitted, drawn and read
while [ ! -f /tmp/mi/q19.done ]; do sleep 5; done
D=/tmp/mouth-proof/sal33/tongue; n=T13
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json rough
echo "rough T13 $(sha256sum /tmp/sal33/T13/sal-head.rough.glb | cut -c1-16) T12 $(sha256sum /tmp/sal33/T12/sal-head.rough.glb | cut -c1-16)"
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json film
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh $n film laugh speechWidest
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/trow3.py $D/$n film $v $f; python3 /tmp/mi/tlum.py $D/$n film $v $f; python3 /tmp/mi/plum.py $D/$n film $v $f; python3 /tmp/mi/tgap.py $D/$n film $v $f; done; done
echo d > /tmp/mi/q20.done
