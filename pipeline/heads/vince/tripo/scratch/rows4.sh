# rows4.sh <letter>: as rows2.sh, with the boxes and the cut cut again by the face's own place (B3669 (1))
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1 LIP_CREST_BY_FACE=1 OUTLINE_BY_FACE=1 FAR_BAND_COPY=/tmp/vh/F2_laugh.png LIP_FOLD_SPEC=$(pwd)/pipeline/heads/vince/tripo/lip_fold_row.on2ac85fdf.json
export OUTLINE_LAUGH_SAYS="starts at tick 1,200, the still stands 60 ticks on; a blink of 0.057 stands in it (eyeBlinkLeft and Right 0.05721, read from the head on the page of the upper line's 2ac85fdf)"
L=$1; C8=$(git rev-parse HEAD | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; W=/dev/shm/vh/work2/$C8
PAIR_AT=/dev/shm/vh/pairs/$L C_WORK=/dev/shm/vh/work2/lit_c S_WORK=/dev/shm/vh/work2/2142e9cc/lit_s bash /tmp/vh/rr/ph2.sh $L laugh
python3 -B $T/lip_fold_row.py /dev/shm/vh/pairs/$L $W/lit_$L $O/lip_fold_row.$C8.$L.on2ac85fdf.record.json > /tmp/vh/rr/$L.fold.log 2>&1; rm -rf $T/__pycache__; touch /tmp/vh/rr/${L}_rows
