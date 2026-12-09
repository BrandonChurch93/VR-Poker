#!/bin/bash
# trial c1 (B4673, not landed; rough alone): the join's fit on /dev/shm/t/c1.rough.glb, then its stills at the carried hold, the
# page's closed smile, at rest and at the widest speech shape (viseme_aa 1) (seat, 26.3, gl), then the traces of the picture-right
# corner's box at the hold and at the smile on the fitted trial: for the bars of trial_c1_bars_written_before_the_build.json.
# One job after another; nothing in a tree changes.
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo || exit 1
bash second_builder/fit_a_trial_rough.sh c1 || exit 1
bash second_builder/stills_by_jobs.sh second_builder/trial_c1_stills_gl.jobs.txt /dev/shm/rr3/w 4643
W=/tmp/rr/c1; mkdir -p $W; D=/dev/shm/rr3/w
tr() { python3 -B trace_box.py --still $D/$1 --glb $2 --box $3 --out $W/$4 > $W/$4.log 2>&1; echo "c1 trace $4 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $W/done.txt; }
tr c1F.rough.hold.png /dev/shm/f/c1.n.rough.glb 855,525,894,559 c1.tr.rough.hold.json
tr c1F.rough.smile.png /dev/shm/f/c1.n.rough.glb 847,505,891,546 c1.tr.rough.smile.json
rm -rf __pycache__
