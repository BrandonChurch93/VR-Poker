#!/usr/bin/env bash
# wa.sh: as wk.sh with the rise in two stages on film (knots 0, 4 mm 0.6, 6 mm 0.6, 8.5 mm 1); pair wk = the placed pair with the lower lip's step (slide 4 mm into the two smile shapes on both tiers; rough's rim 3.5 mm less far down with the jaw); made from the clean commit, drawn alone, rows, then the gate alone.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
N=wa; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; C8=$(git rev-parse HEAD | cut -c1-8)
DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=/dev/shm/vh/work2/$C8/lit_$N
date -u +%H:%M:%S > /tmp/vh/rr/$N.t0; git status --porcelain > /tmp/vh/rr/$N.status
python3 -B $T/lower_lip_full.py /dev/shm/vh/pairs/u /dev/shm/vh/pairs/$N $O/lower_lip_full.$C8.$N.record.json '{"rimUpAtJawOpenM":{"film":0.0,"rough":0.0035},"lineEnvelope":{"film":"window","rough":"knots"},"riseKnots":{"film":[[0,0],[0.004,0.6],[0.006,0.6],[0.0085,1]],"rough":null}}' > /tmp/vh/rr/$N.tool.log 2>&1 || { echo "tool failed" > /tmp/vh/rr/$N.done; exit 1; }
cp /dev/shm/vh/pairs/u/fit_head.json /dev/shm/vh/pairs/$N/
LIP_CREST_BY_FACE=1 LIP_CREST_WORK=$W bash $T/lip_crest_lit.sh /dev/shm/vh/g2 $DR /dev/shm/vh/pairs/$N $O/lip_crest_lit.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.lit.log 2>&1; echo "lit exit $?" > /tmp/vh/rr/$N.lit
python3 -B $T/upper_lip_row.py $W /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.ul.log 2>&1; echo "upper_lip_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/opening_row.py $W /tmp/vh/F2_laugh.png $O/opening_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.op.log 2>&1; echo "opening_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_row.py $W /tmp/vh/F2_laugh.png $O/lower_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.llr.log 2>&1; echo "lower_lip_row exit $?" >> /tmp/vh/rr/$N.lit
ST=$(python3 -c "import json;s=json.load(open('$O/far_band_row.7ef2f6f4.dl.onf4a01da7.laugh.record.json'))['stills']['theLaughsStill'];print(json.dumps([{'name':'theLaughsStill',**{k:s[k] for k in ('says','lit','paint','paintSkin') if k in s}}]))")
FAR_BAND_COPY=/tmp/vh/F2_laugh.png python3 -B $T/far_band_row.py $W /dev/shm/vh/pairs/$N f4a01da7e6992fd37b5ecf7b2c5b51cafe4bcb6c $O/far_band_row.$C8.$N.onf4a01da7.laugh.record.json "$ST" > /tmp/vh/rr/$N.fb.log 2>&1; echo "far_band_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_marks.py $W $O/lower_lip_marks.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.marks.log 2>&1; echo "lower_lip_marks exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/opening_form_row.py $W /tmp/vh/F2_laugh.png $O/opening_form_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.of.log 2>&1; echo "opening_form_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/sliver_row.py /dev/shm/vh/pairs/$N $W $T/scratch/dark_line.onf4a01da7.json 0.4 440,720,430,500 $O/sliver_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.sl.log 2>&1; echo "sliver_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/scratch/faces_gap.py /dev/shm/vh/pairs/$N > /tmp/vh/rr/$N.gap.log 2>&1
rm -rf $T/__pycache__ $T/scratch/__pycache__; date -u +%H:%M:%S > /tmp/vh/rr/$N.drawn
date -u +%H:%M:%S > /tmp/vh/rr/gate3.$N.t0
bash /tmp/vh/rr/gate3.sh $N /dev/shm/vh/pairs/$N > /tmp/vh/rr/gate3.$N.out 2>&1
date -u +%H:%M:%S > /tmp/vh/rr/gate3.$N.t1; touch /tmp/vh/rr/$N.done
