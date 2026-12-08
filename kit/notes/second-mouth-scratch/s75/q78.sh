#!/bin/bash
# q78 (B3744, the cause of the 8 rough dots): the mask's still with one thing made to nothing at a time (the head's part 3, 4, 5; the teeth meshes), same far frame,
# the join's tree fbc3cc5d; then q77's four runs for the head's builder. Waits for q76.
until [ -s /tmp/s75/q76.done ]; do sleep 3; done
C=fbc3cc5d4f8665d14fc70ba468e4941b8058bd89; rm -f /tmp/s75/q78.done; : > /tmp/s75/q78.prog
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q78.done; exit 1; }
cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
H="nopart3=/tmp/far/jn.rough.nopart3.glb,nopart4=/tmp/far/jn.rough.nopart4.glb,nopart5=/tmp/far/jn.rough.nopart5.glb,noteeth=/tmp/far/jn.rough.noteeth.glb"
xvfb-run -a node pipeline/mouth/far_frame_j.mjs --man Donnie --tier rough --heads "$H" --seed 2 --tick 71 --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0 --out /tmp/far/out0 > /tmp/far/q78.rough.log 2>&1
echo "rough exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q78.prog
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e
echo "ALL stray $(git status --short | wc -l) $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q78.done
cp /tmp/s75/q78.done /tmp/s75/q76.done.q78; bash /tmp/s75/q77.sh
