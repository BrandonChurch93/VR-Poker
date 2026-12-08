#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q15.sh: after q14.sh: Sal's trials T11 and T12 on rough (fit, stills, rows)
while [ ! -f /tmp/mi/q14.done ]; do sleep 5; done
D=/tmp/mouth-proof/sal33/tongue
for n in T11 T12; do
  /tmp/mi/guard.sh || exit 1
  /tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json rough
  /tmp/mi/guard.sh || exit 1
  /tmp/mi/ttrial.sh $n rough laugh speechWidest
  for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/trow3.py $D/$n rough $v $f; python3 /tmp/mi/tlum.py $D/$n rough $v $f; python3 /tmp/mi/plum.py $D/$n rough $v $f; python3 /tmp/mi/tgap.py $D/$n rough $v $f; done; done
  echo d > /tmp/mi/q15.$n.done
done
echo d > /tmp/mi/q15.done
