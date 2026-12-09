#!/usr/bin/env bash
# rows.sh <name> <C8>: draw pair /dev/shm/vh/pairs/<name> alone at the laugh's still on the draw tree g2 (f4a01da7) and read every row of the lower lip's trials on it. Called by dx.sh and tr.sh.
N=$1; C8=$2; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=/dev/shm/vh/work2/$C8/lit_$N
LIP_CREST_BY_FACE=1 LIP_CREST_WORK=$W bash $T/lip_crest_lit.sh /dev/shm/vh/g2 $DR /dev/shm/vh/pairs/$N $O/lip_crest_lit.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.lit.log 2>&1; echo "lit exit $?" > /tmp/vh/rr/$N.lit
r() { local n=$1; shift; python3 -B "$@" > /tmp/vh/rr/$N.$n.log 2>&1; echo "$n exit $?" >> /tmp/vh/rr/$N.lit; }
r upper_lip_row $T/upper_lip_row.py $W /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$N.onf4a01da7.record.json
r opening_row $T/opening_row.py $W /tmp/vh/F2_laugh.png $O/opening_row.$C8.$N.onf4a01da7.record.json
r lower_lip_row $T/lower_lip_row.py $W /tmp/vh/F2_laugh.png $O/lower_lip_row.$C8.$N.onf4a01da7.record.json
r lower_lip_marks $T/lower_lip_marks.py $W $O/lower_lip_marks.$C8.$N.onf4a01da7.record.json
r opening_form_row $T/opening_form_row.py $W /tmp/vh/F2_laugh.png $O/opening_form_row.$C8.$N.onf4a01da7.record.json
r sliver_row $T/sliver_row.py /dev/shm/vh/pairs/$N $W $T/scratch/dark_line.onf4a01da7.json 0.4 440,720,430,500 $O/sliver_row.$C8.$N.onf4a01da7.record.json
r chin_line_row $T/chin_line_row.py $W /tmp/vh/F2_laugh.png $O/chin_line_row.$C8.$N.onf4a01da7.record.json
r lower_teeth_row $T/lower_teeth_row.py $W $O/lower_teeth_row.$C8.$N.onf4a01da7.record.json
python3 -B $T/scratch/faces_gap.py /dev/shm/vh/pairs/$N > /tmp/vh/rr/$N.gap.log 2>&1
rm -rf $T/__pycache__ $T/scratch/__pycache__ $T/facings_trial/__pycache__
