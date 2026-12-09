#!/bin/bash
# probe n0 (a PRINT, not a trial, never landed): the standing fitted rough with its skin material's normal map taken off
# (/dev/shm/t/n0.n.rough.glb, made by probe_skin_without_its_normal_map.py of /dev/shm/f/w7.n.rough.glb): its stills at the
# carried hold, the page's closed smile and at rest (seat, 26.3, gl), then the traces of the picture-right corner's box at the
# hold and at the smile: to say whether the pale line's px are drawn by the normal map. Nothing in a tree changes.
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo || exit 1
bash second_builder/stills_by_jobs.sh second_builder/probe_n0_stills_gl.jobs.txt /dev/shm/rr3/w 4643
W=/tmp/rr/n0; mkdir -p $W; D=/dev/shm/rr3/w
tr() { python3 -B trace_box.py --still $D/$1 --glb $2 --box $3 --out $W/$4 > $W/$4.log 2>&1; echo "n0 trace $4 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $W/done.txt; }
tr n0F.rough.hold.png /dev/shm/t/n0.n.rough.glb 855,525,894,559 n0.tr.rough.hold.json
tr n0F.rough.smile.png /dev/shm/t/n0.n.rough.glb 847,505,891,546 n0.tr.rough.smile.json
rm -rf __pycache__
