#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q3b.sh: after q2.sh: Donnie's rough head of merge 31 traced at rest from the four old views (B2178 (2): where the eye stands by his face); then Vince's trial WN
# on the face views (far sheet + blue body), rough four faces, film widest speech and laugh; then C5.05's row on WN
while [ ! -f /tmp/mi/q2.done ]; do sleep 5; done
/tmp/mi/guard.sh || exit 1
mkdir -p /tmp/mouth-proof/don33/trace
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Donnie --tier rough --view seat,front,left34,right34 --serve /tmp/wt26/public/assets/men/donnie-head.rough.glb --points 6664 --out /tmp/mouth-proof/don33/trace --as rest > /tmp/mouth-proof/don33/trace/log.txt 2>&1) || echo "FAILED Donnie's trace"
echo d > /tmp/mi/q3b.don.done
export VFLAGS="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"
/tmp/mi/vface.sh rough /tmp/vin33/WN /tmp/mouth-proof/vin33/WN 6206 faceFront,faceLeft34,faceRight34 aaWidest laugh smile rest
/tmp/mi/vface.sh film /tmp/vin33/WNf /tmp/mouth-proof/vin33/WNf 24524 faceFront,faceLeft34,faceRight34 aaWidest laugh
echo d > /tmp/mi/q3.done
/tmp/mi/c505.sh WN /tmp/vin33/WN/vince-head.rough.glb
echo d > /tmp/mi/q4.done
