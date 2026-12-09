#!/bin/bash
# gate_f1p_in_the_folder_and_on_the_joiners_tip.sh (B4904): one queue job, two parts, nothing landed by it.
# (1) the folder's suite as it stands (the standing pair), then with f1p's rough file (/dev/shm/t/f1p.rough.glb) laid in the
#     folder beside the standing film, then the folder's own file put back by its explicit path;
# (2) the join's gates (tsc and the join's test files, with tests/faces.smile-scowl.test.ts) on the fitted pair f1pw7
#     (/dev/shm/f/f1p.n.rough.glb and /dev/shm/f/w7.n.film.glb) laid in my scratch tree of the joiner's tip, /tmp/w/jq.
cd /home/user/workspace/VR-Poker || exit 1
T=pipeline/heads/donnie/tripo; G=/dev/shm/g
[ "$(git status --short | wc -l)" = 0 ] || { echo "tree not clean" > $G/sr.f1p.status.txt; exit 1; }
python3 -B $T/suite_rows.py --out $G/sr.z0.json > $G/sr.z0.txt 2>&1; x0=$?
cp /dev/shm/t/f1p.rough.glb $T/donnie-head.rough.glb
python3 -B $T/suite_rows.py --out $G/sr.f1p.json --before $G/sr.z0.json > $G/sr.f1p.txt 2>&1; x=$?
git checkout -- $T/donnie-head.rough.glb
rm -rf $T/__pycache__
{ echo "suite as it stands exit $x0, with f1p exit $x"; sha256sum $T/donnie-head.film.glb $T/donnie-head.rough.glb | cut -c1-8 | tr '\n' ' '; echo; echo "differ $(git status --short | wc -l)"; } > $G/sr.f1p.status.txt
bash $T/second_builder/gate_on_trial_named_in_a_tree.sh /tmp/w/jq f1pw7 tests/faces.smile-scowl.test.ts
exit 0
