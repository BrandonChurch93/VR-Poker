#!/bin/bash
# trial e1 (B4732, not landed; rough alone, the picture-right corner alone): bash trial_e1_fit_still_trace.sh K FACE [BOX]
# The join's fit on /dev/shm/t/K.rough.glb (if /dev/shm/f/K.n.rough.glb is not there yet), then ONE still of the fitted trial
# (seat, 26.3, gl; FACE = hold, smile, rest or aa; the line of second_builder/trial_e1_stills_gl.jobs.txt with K put for e1),
# then, if BOX is given, the trace of that box on it. One still is one draw of the six. Nothing in a tree changes.
K=$1; F=$2; BOX=$3; cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo || exit 1
[ -s /dev/shm/f/$K.n.rough.glb ] || bash second_builder/fit_a_trial_rough.sh $K || exit 1
W=/tmp/rr/$K; mkdir -p $W; D=/dev/shm/rr3/w
grep "^e1F.rough.$F|" second_builder/trial_e1_stills_gl.jobs.txt | sed "s/e1F/${K}F/; s#/dev/shm/f/e1\.n#/dev/shm/f/$K.n#" > $W/$K.$F.jobs.txt
[ "$(wc -l < $W/$K.$F.jobs.txt)" = 1 ] || exit 1
bash second_builder/stills_by_jobs.sh $W/$K.$F.jobs.txt $D 4643; e=$?
[ -n "$BOX" ] && { python3 -B trace_box.py --still $D/${K}F.rough.$F.png --glb /dev/shm/f/$K.n.rough.glb --box $BOX --out $W/$K.tr.rough.$F.json > $W/$K.tr.rough.$F.log 2>&1; e=$?; }
echo "$K $F draw exit $e $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $W/done.txt; rm -rf __pycache__
