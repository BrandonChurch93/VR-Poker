#!/bin/bash
# trace_at_the_carried_hold.sh [ss]: trace_box.py on the stills of the hold the lead carried by B4383 (1) (jawOpen 0.60, mouthUpperUp
# 0.22; /dev/shm/rr3/w/k60F.{film,rough}.hold[.ss].png of the fitted files /dev/shm/f/w7.n.{film,rough}.glb), for B4412's print of
# the rows read with no jaw: the two corner boxes where the corners stand with that jaw (picture right 855,525,895,560; picture
# left 712,525,752,560) on both tiers, and on film (gl alone) the saw-tooth row's own box 715,520,750,540.
# Out: /tmp/rr/k60/k60.tr.{film,rough}.{right,left,saw}[.ss].json. One heavy job: through the queue. It changes nothing in the tree.
cd ${T:-"$(dirname "$0")/.."} || exit 1
X=""; [ "$1" = ss ] && X=.ss; W=/tmp/rr/k60; mkdir -p $W
for t in film rough; do
  for c in right=855,525,895,560 left=712,525,752,560 saw=715,520,750,540; do
    n=${c%%=*}; b=${c#*=}; [ $n = saw ] && { [ $t = rough ] || [ -n "$X" ]; } && continue
    python3 -B trace_box.py --still /dev/shm/rr3/w/k60F.$t.hold$X.png --glb /dev/shm/f/w7.n.$t.glb --box $b --out $W/k60.tr.$t.$n$X.json > $W/k60.tr.$t.$n$X.log 2>&1; echo "k60 trace $t $n$X exit $?" >> $W/done.txt
  done
done
rm -rf __pycache__
