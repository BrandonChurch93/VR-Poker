#!/bin/bash
# q80 (B3766 (2)(a)): the flat pair's other half with the samples off (nomask), so that the dots are counted by the same rule as with them on. After q79.
until [ -s /tmp/s75/q79.done ]; do sleep 3; done
rm -f /tmp/s75/q80.done; C=fbc3cc5d4f8665d14fc70ba468e4941b8058bd89; cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q80.done; exit 1; }
cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
xvfb-run -a node pipeline/mouth/far_frame_j.mjs --man Donnie --tier rough --seed 2 --tick 71 --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0 --heads "nomask=/tmp/far/jn.rough.nomask.glb,nopiece=/tmp/far/jn.rough.nopiece.glb" --samples0 --out /tmp/far/out0s > /tmp/far/q80.s0.log 2>&1; X=$?
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e
echo "exit $X stray $(git status --short | wc -l) $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q80.done
