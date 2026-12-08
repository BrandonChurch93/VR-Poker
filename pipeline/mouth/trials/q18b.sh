#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q18b.sh: after q17.sh: Sal's trial T12 on film (fit, plain and mask stills of the laugh and the widest speech, the rows)
while [ ! -f /tmp/mi/q17.done ]; do sleep 5; done
D=/tmp/mouth-proof/sal33/tongue; n=T12
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json film
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh $n film laugh speechWidest
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/trow3.py $D/$n film $v $f; python3 /tmp/mi/tlum.py $D/$n film $v $f; python3 /tmp/mi/plum.py $D/$n film $v $f; python3 /tmp/mi/tgap.py $D/$n film $v $f; done; done
echo d > /tmp/mi/q18.done
