#!/bin/bash
# trial_f1_px_by_state.sh (trial f1, after its bars' reads): which points carry the hold's and the closed smile's pale-line px and the
# blot's shade on f1o, by px_by_the_state_of_their_points.py, with the standing rough's stills traced beside. Changes no head file.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; W=/dev/shm/rr3/w; F=/dev/shm/f; O=/tmp/rr/f1; G=/dev/shm/g/f1; cd $D || exit 1; L=$G/log2.txt; : > $L
t() { python3 -B trace_box.py --still $W/$1 --glb $F/$2 --box $3 --out $O/$4 > $O/$4.log 2>&1; echo "trace $4 exit $?" >> $L; }
t f1oF.rough.rest.png f1o.n.rough.glb 849,543,865,558 f1o.tr.rough.rest.json
t w7F.rough.rest.png w7.n.rough.glb 849,543,865,558 w7.tr.rough.rest.json
t w7F.rough.smile.png w7.n.rough.glb 847,505,891,546 w7.tr.rough.smile.json
t k60F.rough.hold.png w7.n.rough.glb 855,525,894,559 w7.tr.rough.hold.json
python3 -B second_builder/px_by_the_state_of_their_points.py --standing $F/w7.n.rough.glb --carried $F/e1d.n.rough.glb --kind $F/f1o.n.rough.glb \
  --line hold=$G/bar3_hold_row_f1o.json,$O/f1o.tr.rough.hold.json --other hold=$O/w7.tr.rough.hold.json \
  --line smile=$G/bar3_smile_row_f1o.json,$O/f1o.tr.rough.smile.json --other smile=$O/w7.tr.rough.smile.json \
  --shade restBlot=$W/f1oF.rough.rest.png,$O/f1o.tr.rough.rest.json,853,547,861,554 --other restBlot=$O/w7.tr.rough.rest.json \
  --shade smileBlot=$W/f1oF.rough.smile.png,$O/f1o.tr.rough.smile.json,869,526,875,531 --other smileBlot=$O/w7.tr.rough.smile.json \
  --says "trial f1 (not landed), kind f1o = e1d with the slit's end opened again, rough, gl, 26.3: the px of bar 3's rows and of bar 5's shade by the state of their triangle's points" \
  --out $G/px_by_the_state_of_their_points_f1o.json > $G/px_by_state_print.txt 2>&1; echo "px by state exit $?" >> $L
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
