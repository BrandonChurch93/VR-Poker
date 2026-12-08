#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q7.sh: after q8.sh: B2178 (3), three draws: Vince's trial WN on the face views drawn a second and a third time (far sheet + blue body), the traces of the first
# draw used (a link); then the stills' sha256 of the three draws side by side
while [ ! -f /tmp/mi/q8.done ]; do sleep 5; done
export VFLAGS="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"
for d in 2 3; do
  for t in WN WNf; do mkdir -p /tmp/mouth-proof/vin33/$t/draw$d; [ -e /tmp/mouth-proof/vin33/$t/draw$d/trace ] || ln -s /tmp/mouth-proof/vin33/$t/trace /tmp/mouth-proof/vin33/$t/draw$d/trace; done
  /tmp/mi/vface.sh rough /tmp/vin33/WN /tmp/mouth-proof/vin33/WN/draw$d 6206 faceFront,faceLeft34,faceRight34 aaWidest laugh smile rest
  /tmp/mi/vface.sh film /tmp/vin33/WNf /tmp/mouth-proof/vin33/WNf/draw$d 24524 faceFront,faceLeft34,faceRight34 aaWidest laugh smile rest
done
for t in WN WNf; do cd /tmp/mouth-proof/vin33/$t; for f in farbody/vince_*_face*fb.png; do b=$(basename $f); echo "$t $b $(sha256sum $f | cut -c1-12) $(sha256sum draw2/farbody/$b | cut -c1-12) $(sha256sum draw3/farbody/$b | cut -c1-12)"; done; done
echo d > /tmp/mi/q7.done
