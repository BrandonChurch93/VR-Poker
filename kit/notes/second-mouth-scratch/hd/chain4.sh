#!/bin/bash
C="--place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --first 4 --last 236"
cd /tmp/hd; bash still.sh /tmp/hd/stS uw5K rough laugh 2>&1 | tail -1 | cut -c1-100; echo PART0
cd /tmp/wtJ; xvfb-run -a node /tmp/hd/take_stills.mjs --root /tmp/wtJ --tier film --head /tmp/hd/uw5T.film.glb $C --out /tmp/take/uw5.film --from 64 --to 103 2>&1 | tail -1 | cut -c1-200
python3 /tmp/hd/take_row.py /tmp/take/uw5.film 1; TZ=America/Boise date '+%-I:%M:%S %p'; echo PART1
cd /tmp/hd; for t in rough film; do for k in br brA brU brG; do bash still.sh /tmp/hd/stS $k $t laugh 2>&1 | tail -1 | cut -c1-100; done; for k in br brA brU; do bash still_front.sh /tmp/hd/stF $k $t laugh 2>&1 | tail -1 | cut -c1-100; done; done; TZ=America/Boise date '+%-I:%M:%S %p'; echo PART2
cd /tmp/wtJ; xvfb-run -a node /tmp/hd/take_stills.mjs --root /tmp/wtJ --tier rough --head /tmp/hd/brT.rough.glb $C --out /tmp/take/br.rough --from 0 --to 232 2>&1 | tail -1 | cut -c1-200
python3 /tmp/hd/take_row.py /tmp/take/br.rough 1; TZ=America/Boise date '+%-I:%M:%S %p'; echo PART3
xvfb-run -a node /tmp/hd/take_stills.mjs --root /tmp/wtJ --tier film --head /tmp/hd/brT.film.glb $C --out /tmp/take/br.film --from 64 --to 103 2>&1 | tail -1 | cut -c1-200
python3 /tmp/hd/take_row.py /tmp/take/br.film 1; TZ=America/Boise date '+%-I:%M:%S %p'; echo ALLDONE
