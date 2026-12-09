#!/bin/bash
# gate_r1_in_the_folder_and_on_the_joiners_tip.sh (trial r1's bar 11, B4934): one queue job, two parts, nothing landed by it.
# (1) the folder's suite as it stands (the standing pair), then with r1's ONE raw file (/dev/shm/t/r1.rough.glb) laid in the
#     folder beside the standing film as it stands, then the folder's own rough file put back by its explicit path;
# (2) the join's gates (tsc and the join's test files, with tests/faces.smile-scowl.test.ts) on the fitted r1 rough
#     (/dev/shm/f/r1.n.rough.glb) beside the standing fitted film (/dev/shm/f/w7.n.film.glb, 2da45963, copied to
#     /dev/shm/f/r1.n.film.glb so that the gate's script finds a pair under one name) in my scratch tree of the joiner's tip,
#     /tmp/w/jq.
cd /home/user/workspace/VR-Poker || exit 1
T=pipeline/heads/donnie/tripo; G=/dev/shm/g
[ "$(git status --short | wc -l)" = 0 ] || { echo "tree not clean" > $G/sr.r1.status.txt; exit 1; }
python3 -B $T/suite_rows.py --out $G/sr.r1.z0.json > $G/sr.r1.z0.txt 2>&1; x0=$?
cp /dev/shm/t/r1.rough.glb $T/donnie-head.rough.glb
python3 -B $T/suite_rows.py --out $G/sr.r1.json --before $G/sr.r1.z0.json > $G/sr.r1.txt 2>&1; x=$?
git checkout -- $T/donnie-head.rough.glb
rm -rf $T/__pycache__
{ echo "suite as it stands exit $x0, with r1 rough exit $x"; sha256sum $T/donnie-head.film.glb $T/donnie-head.rough.glb | cut -c1-8 | tr '\n' ' '; echo; echo "differ $(git status --short | wc -l)"; } > $G/sr.r1.status.txt
cp /dev/shm/f/w7.n.film.glb /dev/shm/f/r1.n.film.glb
bash $T/second_builder/gate_on_trial_named_in_a_tree.sh /tmp/w/jq r1 tests/faces.smile-scowl.test.ts
exit 0
