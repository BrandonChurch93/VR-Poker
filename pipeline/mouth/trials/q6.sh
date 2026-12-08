#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q6.sh: after q5.sh: Sal's trials T6 and T7 on rough (T5 + the tongue's normals turned with the hollow's by oneLight, share 1.0 and 0.5, and its colour
# toward a dark red by tongueShade's tint): fit, plain and mask stills of the widest speech and the laugh, the tongue's lum
while [ ! -f /tmp/mi/q5.done ]; do sleep 5; done
for n in T6 T7; do
  /tmp/mi/guard.sh || exit 1
  /tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json rough
  /tmp/mi/guard.sh || exit 1
  /tmp/mi/ttrial.sh $n rough speechWidest laugh
  for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/tlum.py /tmp/mouth-proof/sal33/tongue/$n rough $v $f; done; done
done
echo d > /tmp/mi/q6.done
