#!/usr/bin/env bash
# redraw.sh <name>: the pair /dev/shm/vh/pairs/<name>, whose draw fell over, drawn again alone with every row (rows.sh) at the same commit; the fallen draw's logs kept as <name>.fell.*. Nothing may run beside it.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; R=/tmp/vh/rr; N=$1; C8=$(git rev-parse HEAD | cut -c1-8); rm -f $R/$N.redrawn
cp $R/$N.lit.log $R/$N.fell.lit.log; cp /dev/shm/vh/work2/$C8/lit_$N/film.paint.log $R/$N.fell.film.paint.log; rm -rf /dev/shm/vh/work2/$C8/lit_$N; rm -f /tmp/vh/rr/out/*.$C8.$N.onf4a01da7.record.json
git status --porcelain > $R/$N.restatus; bash $R/rows.sh $N $C8; date -u +%H:%M:%S > $R/$N.redrawn
