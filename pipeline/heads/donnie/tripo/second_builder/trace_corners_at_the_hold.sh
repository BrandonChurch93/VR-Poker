#!/bin/bash
# trace_corners_at_the_hold.sh K [STILLS_NAME [DRAWER]]: trace_box.py of the two boxes by the mouth's corners (picture right
# 850,512,888,542; picture left 706,512,744,542) on the laugh's hold stills (26.3) of the fitted files /dev/shm/f/K.n.{film,rough}.glb,
# the stills /dev/shm/rr3/w/STILLS_NAME.{film,rough}.hold.png (STILLS_NAME defaults to KF). Out: /tmp/rr/pit/K.tr.{film,rough}.{right,left}.json.
# With DRAWER ss: the stills STILLS_NAME.{film,rough}.hold.ss.png, out K.tr.{film,rough}.{right,left}.ss.json.
# One heavy job: run it through the queue. It changes nothing in the tree.
cd "$(dirname "$0")/.." || exit 1
K=$1; S=${2:-${K}F}; X=""; [ "$3" = ss ] && X=.ss; W=/tmp/rr/pit; mkdir -p $W
for t in film rough; do
  for c in right=850,512,888,542 left=706,512,744,542; do
    n=${c%%=*}; b=${c#*=}
    python3 -B trace_box.py --still /dev/shm/rr3/w/$S.$t.hold$X.png --glb /dev/shm/f/$K.n.$t.glb --box $b --out $W/$K.tr.$t.$n$X.json > $W/$K.tr.$t.$n$X.log 2>&1; echo "$K trace $t $n$X exit $?" >> $W/done.txt
  done
done
rm -rf __pycache__
