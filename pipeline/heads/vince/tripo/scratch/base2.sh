# base s on the join's base 2ac85fdf: what the page lays and where it holds the stick; c's laugh stills (for the outline); s's laugh rows; the fold row
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1 FAR_BAND_COPY=/tmp/vh/F2_laugh.png LIP_FOLD_SPEC=$(pwd)/pipeline/heads/vince/tripo/lip_fold_row.on2ac85fdf.json
export OUTLINE_LAUGH_SAYS="starts at tick 1,200, the still stands 60 ticks on; a blink of 0.057 stands in it (eyeBlinkLeft and Right 0.05721, read from the head on the page of the upper line's 2ac85fdf)"
C8=$(git rev-parse HEAD | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; G=/dev/shm/vh/g2; W=/dev/shm/vh/work2/$C8; mkdir -p $W; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
PAGE_WEIGHTS_WORK=$W/pw_s bash $T/page_weights.sh $G /tmp/vh/fl/sh/s $O/pick_as_drawn.$C8.s.on2ac85fdf.record.json > /tmp/vh/rr/s2.pw.log 2>&1; touch /tmp/vh/rr/s2_pw
LIP_CREST_WORK=/dev/shm/vh/work2/lit_c bash $T/lip_crest_lit.sh $G $DR /tmp/vh/fl/sh/m3 /dev/shm/vh/work2/lit_c.record.json > /tmp/vh/rr/c2.lit.log 2>&1; touch /tmp/vh/rr/s2_c
PAIR_AT=/tmp/vh/fl/sh/s C_WORK=/dev/shm/vh/work2/lit_c S_WORK=$W/lit_s bash /tmp/vh/rr/ph2.sh s laugh
python3 -B $T/lip_fold_row.py /tmp/vh/fl/sh/s $W/lit_s $O/lip_fold_row.$C8.s.on2ac85fdf.record.json > /tmp/vh/rr/s2.fold.log 2>&1; rm -rf $T/__pycache__; touch /tmp/vh/rr/s2_all
