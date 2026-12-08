#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q3.sh: after q2.sh: Vince's trial WN drawn by his own face (faceFront, faceLeft34, faceRight34 at 13.3 degrees upright), far sheet + blue body, rough then film
while [ ! -f /tmp/mi/q2.done ]; do sleep 5; done
export VFLAGS="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"
/tmp/mi/vface.sh rough /tmp/vin33/WN /tmp/mouth-proof/vin33/WN 6206 faceFront,faceLeft34,faceRight34 aaWidest laugh smile rest
/tmp/mi/vface.sh film /tmp/vin33/WNf /tmp/mouth-proof/vin33/WNf 24524 faceFront,faceLeft34,faceRight34 aaWidest laugh
echo d > /tmp/mi/q3.done
