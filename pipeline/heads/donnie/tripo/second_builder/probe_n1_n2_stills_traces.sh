#!/bin/bash
# probes n1 and n2 (PRINTS, not trials, never landed): trial c1's fitted rough (n1) and trial b1's fitted rough (n2), each with
# its skin material's normal map taken off by probe_skin_without_its_normal_map.py (/dev/shm/t/n1.n.rough.glb, n2.n.rough.glb):
# stills at the carried hold and the page's closed smile (seat, 26.3, gl), then the traces of the picture-right corner's box:
# to say what the pale line's row reads with the strips mended and no normal map. Nothing in a tree changes.
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo || exit 1
bash second_builder/stills_by_jobs.sh second_builder/probe_n1_n2_stills_gl.jobs.txt /dev/shm/rr3/w 4643
W=/tmp/rr/n1; mkdir -p $W; D=/dev/shm/rr3/w
tr() { python3 -B trace_box.py --still $D/$1 --glb $2 --box $3 --out $W/$4 > $W/$4.log 2>&1; echo "trace $4 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $W/done.txt; }
for k in n1 n2; do
tr ${k}F.rough.hold.png /dev/shm/t/$k.n.rough.glb 855,525,894,559 $k.tr.rough.hold.json
tr ${k}F.rough.smile.png /dev/shm/t/$k.n.rough.glb 847,505,891,546 $k.tr.rough.smile.json
done
rm -rf __pycache__
