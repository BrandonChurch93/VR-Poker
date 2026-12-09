#!/usr/bin/env bash
# nl.sh <name> <from pair>: the look that lights the laugh with its own normals (scratch/laugh_normals_look.py) on a pair, made from the clean commit, drawn alone at the laugh's still, the rows read. No gate: it is not a pair for the line.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
N=$1; FROM=$2; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; C8=$(git rev-parse HEAD | cut -c1-8)
DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=/dev/shm/vh/work2/$C8/lit_$N
date -u +%H:%M:%S > /tmp/vh/rr/$N.t0; git status --porcelain > /tmp/vh/rr/$N.status
python3 -B $T/scratch/laugh_normals_look.py $FROM $T/scratch/dark_line.onf4a01da7.json /dev/shm/vh/pairs/$N > /tmp/vh/rr/$N.tool.log 2>&1 || { echo "tool failed" > /tmp/vh/rr/$N.done; exit 1; }
cp $FROM/fit_head.json /dev/shm/vh/pairs/$N/
LIP_CREST_BY_FACE=1 LIP_CREST_WORK=$W bash $T/lip_crest_lit.sh /dev/shm/vh/g2 $DR /dev/shm/vh/pairs/$N $O/lip_crest_lit.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.lit.log 2>&1; echo "lit exit $?" > /tmp/vh/rr/$N.lit
python3 -B $T/upper_lip_row.py $W /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.ul.log 2>&1; echo "upper_lip_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/opening_row.py $W /tmp/vh/F2_laugh.png $O/opening_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.op.log 2>&1; echo "opening_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_row.py $W /tmp/vh/F2_laugh.png $O/lower_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.llr.log 2>&1; echo "lower_lip_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_marks.py $W $O/lower_lip_marks.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.marks.log 2>&1; echo "lower_lip_marks exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/opening_form_row.py $W /tmp/vh/F2_laugh.png $O/opening_form_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.of.log 2>&1; echo "opening_form_row exit $?" >> /tmp/vh/rr/$N.lit
rm -rf $T/__pycache__ $T/scratch/__pycache__; date -u +%H:%M:%S > /tmp/vh/rr/$N.drawn; touch /tmp/vh/rr/$N.done
