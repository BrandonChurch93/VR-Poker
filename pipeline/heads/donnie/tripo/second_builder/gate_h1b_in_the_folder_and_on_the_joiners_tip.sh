#!/bin/bash
# gate_h1b_in_the_folder_and_on_the_joiners_tip.sh (trial h1b's bar 8, B4934): one queue job, two parts, nothing landed by it.
# (1) the folder's suite as it stands (the standing pair), then with h1b's two raw files (/dev/shm/t/h1b.film.glb and
#     /dev/shm/t/h1b.rough.glb) laid in the folder, then the folder's own two files put back by their explicit paths;
# (2) the join's gates (tsc and the join's test files, with tests/faces.smile-scowl.test.ts) on the fitted pair h1b
#     (/dev/shm/f/h1b.n.rough.glb and /dev/shm/f/h1b.n.film.glb) laid in my scratch tree of the joiner's tip, /tmp/w/jq.
cd /home/user/workspace/VR-Poker || exit 1
T=pipeline/heads/donnie/tripo; G=/dev/shm/g
[ "$(git status --short | wc -l)" = 0 ] || { echo "tree not clean" > $G/sr.h1b.status.txt; exit 1; }
python3 -B $T/suite_rows.py --out $G/sr.h1b.z0.json > $G/sr.h1b.z0.txt 2>&1; x0=$?
cp /dev/shm/t/h1b.film.glb $T/donnie-head.film.glb; cp /dev/shm/t/h1b.rough.glb $T/donnie-head.rough.glb
python3 -B $T/suite_rows.py --out $G/sr.h1b.json --before $G/sr.h1b.z0.json > $G/sr.h1b.txt 2>&1; x=$?
git checkout -- $T/donnie-head.film.glb $T/donnie-head.rough.glb
rm -rf $T/__pycache__
{ echo "suite as it stands exit $x0, with h1b exit $x"; sha256sum $T/donnie-head.film.glb $T/donnie-head.rough.glb | cut -c1-8 | tr '\n' ' '; echo; echo "differ $(git status --short | wc -l)"; } > $G/sr.h1b.status.txt
bash $T/second_builder/gate_on_trial_named_in_a_tree.sh /tmp/w/jq h1b tests/faces.smile-scowl.test.ts
exit 0
