#!/bin/bash
# fit_a_trial_film.sh K: the join's fit on a TRIAL film head file /dev/shm/t/K.film.glb (never a head file of the repo), as the
# fitted files of the earlier trials were made: the join tree's (/tmp/w/jn) pipeline/mouth/fit_mouth.py --man donnie --tier film
# --from trial, then pipeline/mouth/teeth_nodes.py --material donnie_clay_teeth. Writes /dev/shm/f/K.f.film.glb (fit),
# K.n.film.glb (the fitted file the page draws), K.fit.film.json and K.nodes.film.json. It changes nothing in either tree.
K=${1:?K}; F=/dev/shm/f; cd /tmp/w/jn || exit 1
python3 -B pipeline/mouth/fit_mouth.py --man donnie --tier film --in /dev/shm/t/$K.film.glb --out $F/$K.f.film.glb --report $F/$K.fit.film.json --from trial > $F/$K.fit.film.log 2>&1 || { echo "fit exit $?"; exit 1; }
python3 -B pipeline/mouth/teeth_nodes.py $F/$K.f.film.glb $F/$K.n.film.glb --material donnie_clay_teeth --report $F/$K.nodes.film.json > $F/$K.nodes.film.log 2>&1 || { echo "nodes exit $?"; exit 1; }
echo "$K raw $(sha256sum /dev/shm/t/$K.film.glb | cut -c1-8) fitted $(sha256sum $F/$K.n.film.glb | cut -c1-8) $(wc -c < $F/$K.n.film.glb) B; join tree differ $(git -C /tmp/w/jn status --short | wc -l) skip-worktree $(git -C /tmp/w/jn ls-files -v | grep -c '^S')"
