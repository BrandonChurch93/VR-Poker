#!/bin/bash
# fitT.sh: Sal's FILM fitted over the head's film of 7396dda57 by a scratch copy of bd865c5d's tool with turnEdges, the recipe /tmp/salB/sal.turn.json. Nothing committed.
here=/tmp/salB/toolsT/pipeline/mouth; O=/tmp/salB/turn; rm -f $O/done
python3 $here/fit_mouth_first.py --man sal --tier film --in /tmp/mi/mover/unfit.film.glb --out $O/sal-head.film.glb --fit /tmp/salB/sal.turn.json --report $O/sal.film.json --from 7396dda57e > $O/fit.film.log 2>&1; echo "fit film rc $? $(date +%T)"
echo "sal film turn: $(sha256sum $O/sal-head.film.glb | cut -c1-64) $(stat -c %s $O/sal-head.film.glb) B"
touch $O/done
