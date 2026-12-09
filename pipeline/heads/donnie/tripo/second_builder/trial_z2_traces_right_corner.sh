#!/bin/bash
# trial z2's stills of the carried hold (gl): the trace of the picture-right corner's box, both tiers (for the pale line's row)
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo || exit 1
W=/tmp/rr/z2; mkdir -p $W
for t in rough film; do
  python3 -B trace_box.py --still /dev/shm/rr3/w/z2F.$t.hold.png --glb /dev/shm/f/z2.n.$t.glb --box 855,525,894,559 --out $W/z2.tr.$t.right.json > $W/z2.tr.$t.right.log 2>&1; echo "z2 trace $t right exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $W/done.txt
done
rm -rf __pycache__
