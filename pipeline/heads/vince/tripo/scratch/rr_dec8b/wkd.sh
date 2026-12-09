#!/usr/bin/env bash
# wkd.sh <name>: draw pair <name> alone at the laugh's still and read its rows (no tool, no gate): for a pair whose draw fell over.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
N=$1; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; C8=$(git rev-parse HEAD | cut -c1-8)
DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=/dev/shm/vh/work2/$C8/lit_$N
rm -f /tmp/vh/rr/$N.drawdone; git status --porcelain > /tmp/vh/rr/$N.status
LIP_CREST_BY_FACE=1 LIP_CREST_WORK=$W bash $T/lip_crest_lit.sh /dev/shm/vh/g2 $DR /dev/shm/vh/pairs/$N $O/lip_crest_lit.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.lit.log 2>&1; echo "lit exit $?" > /tmp/vh/rr/$N.lit
python3 -B $T/upper_lip_row.py $W /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.ul.log 2>&1; echo "upper_lip_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/opening_row.py $W /tmp/vh/F2_laugh.png $O/opening_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.op.log 2>&1; echo "opening_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_row.py $W /tmp/vh/F2_laugh.png $O/lower_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.llr.log 2>&1; echo "lower_lip_row exit $?" >> /tmp/vh/rr/$N.lit
ST=$(python3 -c "import json;s=json.load(open('$O/far_band_row.7ef2f6f4.dl.onf4a01da7.laugh.record.json'))['stills']['theLaughsStill'];print(json.dumps([{'name':'theLaughsStill',**{k:s[k] for k in ('says','lit','paint','paintSkin') if k in s}}]))")
FAR_BAND_COPY=/tmp/vh/F2_laugh.png python3 -B $T/far_band_row.py $W /dev/shm/vh/pairs/$N f4a01da7e6992fd37b5ecf7b2c5b51cafe4bcb6c $O/far_band_row.$C8.$N.onf4a01da7.laugh.record.json "$ST" > /tmp/vh/rr/$N.fb.log 2>&1; echo "far_band_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_marks.py $W $O/lower_lip_marks.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.marks.log 2>&1; echo "lower_lip_marks exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/scratch/faces_gap.py /dev/shm/vh/pairs/$N > /tmp/vh/rr/$N.gap.log 2>&1
rm -rf $T/__pycache__ $T/scratch/__pycache__; touch /tmp/vh/rr/$N.drawdone
