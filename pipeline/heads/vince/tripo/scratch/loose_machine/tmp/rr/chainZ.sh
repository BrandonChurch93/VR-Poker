# trial z: lip_inner on base s with its step whole at jawOpen 0.5; made, the gate alone on it, then its rows (the far frame's band first)
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1 FAR_BAND_COPY=/tmp/vh/F2_laugh.png
L=z; J='{"atJawOpen": 0.5, "tuckUnderTheCrest": false, "facingYOver": -2, "collarShare": {"film": 1.0, "rough": 0.1}, "theLinesOwnRiseShare": {"film": 1.0, "rough": 0.0}}'
C8=$(git rev-parse HEAD | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; PR=/dev/shm/vh/pairs/$L; rm -rf $PR ${PR}b /tmp/vh/rr/${L}_*
python3 -B $T/lip_inner.py /tmp/vh/fl/sh/s $PR $O/lip_inner.$C8.$L.record.json "$J" > /tmp/vh/rr/$L.pre.log 2>&1
cp /tmp/vh/fl/sh/m3/fit_head.json $PR/; rm -rf $T/__pycache__
git hash-object $PR/vince-head.film.glb $PR/vince-head.rough.glb > /tmp/vh/rr/$L.gated.blobs
bash /tmp/vh/rr/ph.sh $L gate
if [ "$(cat /tmp/vh/rr/${L}_gate)" = five ]; then bash /tmp/vh/rr/ph.sh $L far; NOFLAT=1 bash /tmp/vh/rr/ph.sh $L laugh; bash /tmp/vh/rr/ph.sh $L rest; fi
touch /tmp/vh/rr/${L}_all
