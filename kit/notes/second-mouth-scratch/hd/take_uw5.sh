#!/bin/bash
cd /tmp/wtJ
C="--place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --first 4 --last 236"
xvfb-run -a node /tmp/hd/take_stills.mjs --root /tmp/wtJ --tier rough --head /tmp/hd/uw5T.rough.glb $C --out /tmp/take/uw5.rough --from 0 --to 232 2>&1 | tail -1 | cut -c1-200
python3 /tmp/hd/take_row.py /tmp/take/uw5.rough 1; TZ=America/Boise date '+%-I:%M:%S %p'
for t in rough film; do xvfb-run -a node /tmp/hd/take_stills.mjs --root /tmp/wtJ --tier $t --head /tmp/hd/uw5.$t.glb $C --out /tmp/take/plain.uw5.$t --from 83 --to 90 --box 617,475,937,693 2>&1 | tail -1 | cut -c1-200; done
TZ=America/Boise date '+%-I:%M:%S %p'; echo ALLDONE
