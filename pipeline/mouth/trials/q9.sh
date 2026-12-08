#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q9.sh: after q6.sh: B2215 (3), the rows seen on the second mouth's two cells of sheet m6: Sal's heads of ddf252b93 (the light tongue) and ed5b61aca (T3 on his pair),
# rough (film in q10.sh, after q7.sh); plain and mask stills of the widest speech and the laugh, then trow3.py on them and on my lots T5 to T7
while [ ! -f /tmp/mi/q6.done ]; do sleep 5; done
for n in T5 T6 T7; do for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/trow3.py /tmp/mouth-proof/sal33/tongue/$n rough $v $f; done; done; done
for t in rough; do for n in ddf ed5; do
  /tmp/mi/guard.sh || exit 1
  /tmp/mi/ttrial.sh $n $t speechWidest laugh
  for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/trow3.py /tmp/mouth-proof/sal33/tongue/$n $t $v $f; done; done
done; echo $t > /tmp/mi/q9.$t.done; done
echo d > /tmp/mi/q9.done
