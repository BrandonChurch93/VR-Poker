#!/bin/bash
# trial_h1_build_fit_stills.sh (trial h1, B4840 (6); its bars stand in trial_h1_bars_written_before_the_first_draw.json, amended in
# 2c18ac9f0 before this draw): builds the trial's two files outside the tree, fits them as the join fits, and draws the stills its
# bars read. Nothing is landed, nothing is named.
#   h1 film:  lower_lip_top_up_at_the_smiles_shapes.py over the standing film  (/dev/shm/t/w7.film.glb,  ecafd11e), gaps from the
#             trace of the standing film's closed smile on gl (/tmp/rr/lipb/smile.tr.film.mouth.json), margin 0.5 mm.
#   h1 rough: the same over the standing rough (/dev/shm/t/w7.rough.glb, 0ede6f9a), gaps from /tmp/rr/lipb/smile.tr.rough.mouth.json.
# Files to /dev/shm/t and /dev/shm/f, stills to /dev/shm/rr3/w, a line a step to /dev/shm/g/trial_h1_build.txt.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; T=/dev/shm/t; F=/dev/shm/f; W=/dev/shm/rr3/w; G=/dev/shm/g/trial_h1_build.txt; : > $G
for t in film rough; do
  python3 -B $S/lower_lip_top_up_at_the_smiles_shapes.py --in $T/w7.$t.glb --out $T/h1.$t.glb --trace /tmp/rr/lipb/smile.tr.$t.mouth.json --margin-mm 0.5 --report $T/h1.$t.written.json >> $G 2>&1 || exit 1
done; rm -rf $S/__pycache__ $D/__pycache__
bash $S/fit_a_trial_rough.sh h1 >> $G 2>&1 || exit 1
bash $S/fit_a_trial_film.sh h1 >> $G 2>&1 || exit 1
SM='{"mouthSmileLeft":0.74,"mouthSmileRight":0.74,"cheekSquintLeft":0.48,"cheekSquintRight":0.48}'
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
HO='{"mouthSmileLeft":0.75,"mouthSmileRight":0.75,"cheekSquintLeft":0.5,"cheekSquintRight":0.5,"mouthLowerDownLeft":0.4,"mouthLowerDownRight":0.4,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.22,"mouthUpperUpRight":0.22}'
J=/dev/shm/g/trial_h1_stills.jobs.txt; : > $J
for t in film rough; do h=$F/h1.n.$t.glb
  { echo "h1F.$t.smile|$t|$h|gl|26.3|pageSmileDonnie01cede1a|$SM"; echo "h1F.$t.smile.ss|$t|$h|ss|26.3|pageSmileDonnie01cede1a|$SM"; echo "h1F.$t.laugh|$t|$h|gl|26.3|laughPeakA62f|$LA"; echo "h1F.$t.hold|$t|$h|gl|26.3|laughHold_k60|$HO"; echo "h1F.$t.rest|$t|$h|gl|26.3||"; } >> $J
done
bash $S/stills_by_jobs.sh $J $W 4643; echo "stills exit $?" >> $G
for t in film rough; do n=h1F.$t.laugh.front
  xvfb-run -a node $D/ring_still.mjs --root /tmp/w/j2 --tier $t --head $F/h1.n.$t.glb --place -0.2097,1.2973,0.6336 --aim 0.80525,1.2574,0.03177 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --face laughPeakA62f --shapes "$LA" --drawer gl --port 4643 --out $W/$n.png > $W/$n.log 2>&1 < /dev/null
  echo "$n exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G
done
echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G
