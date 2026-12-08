#!/bin/bash
# fit_a_trial_rough.sh K: the join's fit on a TRIAL rough head file /dev/shm/t/K.rough.glb (never a head file of the repo), as the
# fitted files of the earlier trials were made: the join tree's (/tmp/w/jn) pipeline/mouth/fit_mouth.py --man donnie --tier rough
# --from trial, then pipeline/mouth/teeth_nodes.py --material donnie_clay_teeth. Writes /dev/shm/f/K.f.rough.glb (fit),
# K.n.rough.glb (the fitted file the page draws), K.fit.rough.json and K.nodes.rough.json. It changes nothing in either tree.
K=${1:?K}; F=/dev/shm/f; cd /tmp/w/jn || exit 1
python3 -B pipeline/mouth/fit_mouth.py --man donnie --tier rough --in /dev/shm/t/$K.rough.glb --out $F/$K.f.rough.glb --report $F/$K.fit.rough.json --from trial > $F/$K.fit.rough.log 2>&1 || { echo "fit exit $?"; exit 1; }
python3 -B pipeline/mouth/teeth_nodes.py $F/$K.f.rough.glb $F/$K.n.rough.glb --material donnie_clay_teeth --report $F/$K.nodes.rough.json > $F/$K.nodes.rough.log 2>&1 || { echo "nodes exit $?"; exit 1; }
echo "$K raw $(sha256sum /dev/shm/t/$K.rough.glb | cut -c1-8) fitted $(sha256sum $F/$K.n.rough.glb | cut -c1-8) $(wc -c < $F/$K.n.rough.glb) B; join tree differ $(git -C /tmp/w/jn status --short | wc -l) skip-worktree $(git -C /tmp/w/jn ls-files -v | grep -c '^S')"
