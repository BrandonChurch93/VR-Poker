#!/usr/bin/env bash
# fs.sh: the fold's trial (lead's B4193 (4)): the placed pair with point 1776's move in jawOpen on rough taken from the side it lies on (scratch/fold_pair.py, mend side), film as it is; waits for the gate that runs, then made from the clean commit, drawn alone, rows, then the gate alone (gate4: the branch's test file laid over the merge).
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
until [ -e /tmp/vh/rr/gate4.u2.done ]; do sleep 5; done
N=fs; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; C8=$(git rev-parse HEAD | cut -c1-8)
DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=/dev/shm/vh/work2/$C8/lit_$N
date -u +%H:%M:%S > /tmp/vh/rr/$N.t0; git status --porcelain > /tmp/vh/rr/$N.status
rm -rf /dev/shm/vh/pairs/$N
python3 -B $T/scratch/fold_pair.py /dev/shm/vh/pairs/u $T/scratch/dark_line.onf4a01da7.json /dev/shm/vh/pairs/$N side $O/fold_pair.$C8.$N.record.json > /tmp/vh/rr/$N.tool.log 2>&1 || { echo "tool failed" > /tmp/vh/rr/$N.done; exit 1; }
cp /dev/shm/vh/pairs/u/fit_head.json /dev/shm/vh/pairs/$N/
LIP_CREST_BY_FACE=1 LIP_CREST_WORK=$W bash $T/lip_crest_lit.sh /dev/shm/vh/g2 $DR /dev/shm/vh/pairs/$N $O/lip_crest_lit.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.lit.log 2>&1; echo "lit exit $?" > /tmp/vh/rr/$N.lit
python3 -B $T/upper_lip_row.py $W /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.ul.log 2>&1; echo "upper_lip_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/opening_row.py $W /tmp/vh/F2_laugh.png $O/opening_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.op.log 2>&1; echo "opening_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_row.py $W /tmp/vh/F2_laugh.png $O/lower_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.llr.log 2>&1; echo "lower_lip_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_marks.py $W $O/lower_lip_marks.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.marks.log 2>&1; echo "lower_lip_marks exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/opening_form_row.py $W /tmp/vh/F2_laugh.png $O/opening_form_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.of.log 2>&1; echo "opening_form_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/sliver_row.py /dev/shm/vh/pairs/$N $W $T/scratch/dark_line.onf4a01da7.json 0.4 440,720,430,500 $O/sliver_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.sl.log 2>&1; echo "sliver_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/chin_line_row.py $W /tmp/vh/F2_laugh.png $O/chin_line_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.chin.log 2>&1; echo "chin_line_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/chin_line_row.py /dev/shm/vh/work2/9b9e5f10/lit_u /tmp/vh/F2_laugh.png $O/chin_line_row.$C8.u.onf4a01da7.record.json > /tmp/vh/rr/$N.chin_u.log 2>&1
python3 -B $T/scratch/faces_gap.py /dev/shm/vh/pairs/$N > /tmp/vh/rr/$N.gap.log 2>&1
rm -rf $T/__pycache__ $T/scratch/__pycache__; git status --porcelain > /tmp/vh/rr/$N.status.end; date -u +%H:%M:%S > /tmp/vh/rr/$N.drawn
date -u +%H:%M:%S > /tmp/vh/rr/gate4.$N.t0
bash /tmp/vh/rr/gate4.sh $N /dev/shm/vh/pairs/$N > /tmp/vh/rr/gate4.$N.out 2>&1
date -u +%H:%M:%S > /tmp/vh/rr/gate4.$N.t1; touch /tmp/vh/rr/$N.done
