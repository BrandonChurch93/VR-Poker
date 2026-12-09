#!/bin/bash
# the standing fitted rough's closed-smile still (w7F.rough.smile.png, gl, 26.3): a trace of the picture-left corner's box, for
# trial b1's choice of strips (B4655). Reads only; nothing in a tree changes.
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo || exit 1
W=/tmp/rr/b1; mkdir -p $W
python3 -B trace_box.py --still /dev/shm/rr3/w/w7F.rough.smile.png --glb /dev/shm/f/w7.n.rough.glb --box 700,500,755,550 --out $W/w7.tr.rough.smile.left.json > $W/w7.tr.rough.smile.left.log 2>&1; echo "trace exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $W/done.txt
rm -rf __pycache__
