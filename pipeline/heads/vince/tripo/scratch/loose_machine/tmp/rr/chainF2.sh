# trial ff: lip_unfold on base s, film alone (rough byte for byte s); made, the gate alone on it, then its rows
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1 FAR_BAND_COPY=/tmp/vh/F2_laugh.png
L=ff; J='{"ringsMost": 6, "alongTheSkin": 0.3, "rounds": 1500, "tiers": ["film"]}'
C8=$(git rev-parse HEAD | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; PR=/dev/shm/vh/pairs/$L; W=/dev/shm/vh/work/$C8; rm -rf $PR ${PR}b /tmp/vh/rr/${L}_*
python3 -B $T/lip_unfold.py /tmp/vh/fl/sh/s $PR $O/lip_unfold.$C8.$L.record.json "$J" /dev/shm/vh/work/8b3461e8/lit_s > /tmp/vh/rr/$L.pre.log 2>&1
cp /tmp/vh/fl/sh/m3/fit_head.json $PR/; rm -rf $T/__pycache__
git hash-object $PR/vince-head.film.glb $PR/vince-head.rough.glb > /tmp/vh/rr/$L.gated.blobs
bash /tmp/vh/rr/ph.sh $L gate
if [ "$(cat /tmp/vh/rr/${L}_gate)" = five ]; then bash /tmp/vh/rr/ph.sh $L laugh
 python3 -B $T/lip_fold_row.py $PR $W/lit_$L $O/lip_fold_row.$C8.$L.record.json > /tmp/vh/rr/$L.fold.log 2>&1; rm -rf $T/__pycache__; touch /tmp/vh/rr/${L}_fold
 bash /tmp/vh/rr/ph.sh $L rest; bash /tmp/vh/rr/ph.sh $L far; fi
touch /tmp/vh/rr/${L}_all
