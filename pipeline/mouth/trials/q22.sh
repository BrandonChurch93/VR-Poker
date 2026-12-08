#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q22.sh: after q21.sh: Sal's trial T14 (the tongue's top: deeper groove to the last ring, dome) on rough: fit, stills, rows
while [ ! -f /tmp/mi/q21.done ]; do sleep 5; done
D=/tmp/mouth-proof/sal33/tongue; n=T14; t=rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json $t
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh $n $t laugh speechWidest
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/ttop.py $D/$n $t $v $f; python3 /tmp/mi/trow3.py $D/$n $t $v $f; python3 /tmp/mi/tlum.py $D/$n $t $v $f; python3 /tmp/mi/plum.py $D/$n $t $v $f; python3 /tmp/mi/tgap.py $D/$n $t $v $f; done; done
echo d > /tmp/mi/q22.done
