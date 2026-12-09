#!/bin/bash
# trial_r1_build_fit_stills.sh (trial r1, B4934's next NOT MET row: the folder's row B2312 (6); its bars stand in
# trial_r1_bars_written_before_the_first_draw.json, committed in e55eca136 and mailed before this draw): builds the trial's ONE
# file, a ROUGH head file, outside the tree, fits it as the join fits, and draws the stills its bars read. No film file is written.
# Nothing is landed, nothing is named.
#   r1 rough: upper_lips_step_at_mouth_lower_down_carried_from_film_to_rough.py, IN the standing rough (/dev/shm/t/w7.rough.glb,
#             0ede6f9a), FILM the standing film (/dev/shm/t/w7.film.glb, ecafd11e), FILM-BEFORE the film file of 52097c355's parent
#             (git show 52097c355^:public/assets/men/donnie-head.film.glb, c79d6710), --face the laugh's peak.
# Beside it: the standing rough fitted once more under another name (w7again), so that the fit's report on the standing rough
# stands beside r1's (no report of it was kept); its fitted file must read 6d6ee6fb.
# Files to /dev/shm/t and /dev/shm/f, stills to /dev/shm/rr3/w, a line a step to /dev/shm/g/trial_r1_build.txt.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; T=/dev/shm/t; F=/dev/shm/f; W=/dev/shm/rr3/w; G=/dev/shm/g/trial_r1_build.txt; : > $G
SM='{"mouthSmileLeft":0.74,"mouthSmileRight":0.74,"cheekSquintLeft":0.48,"cheekSquintRight":0.48}'
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
HO='{"mouthSmileLeft":0.75,"mouthSmileRight":0.75,"cheekSquintLeft":0.5,"cheekSquintRight":0.5,"mouthLowerDownLeft":0.4,"mouthLowerDownRight":0.4,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.22,"mouthUpperUpRight":0.22}'
MI='{"mouthSmileLeft":0.875,"mouthSmileRight":0.875,"cheekSquintLeft":0.625,"cheekSquintRight":0.625,"mouthLowerDownLeft":0.7,"mouthLowerDownRight":0.7,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.235,"mouthUpperUpRight":0.235}'
git -C $D show 52097c355^:public/assets/men/donnie-head.film.glb > $T/film_before_u2.film.glb || exit 1; echo "film before: $(sha256sum $T/film_before_u2.film.glb | cut -c1-8)" >> $G
python3 -B $S/upper_lips_step_at_mouth_lower_down_carried_from_film_to_rough.py --in $T/w7.rough.glb --film $T/w7.film.glb --film-before $T/film_before_u2.film.glb --face "$LA" --out $T/r1.rough.glb --report $T/r1.rough.written.json >> $G 2>&1 || exit 1
rm -rf $S/__pycache__ $D/__pycache__
bash $S/fit_a_trial_rough.sh r1 >> $G 2>&1 || exit 1
cp $T/w7.rough.glb $T/w7again.rough.glb && bash $S/fit_a_trial_rough.sh w7again >> $G 2>&1 || exit 1
J=/dev/shm/g/trial_r1_stills.jobs.txt; : > $J; h=$F/r1.n.rough.glb
{ echo "r1F.rough.rest|rough|$h|gl|26.3||"; echo "r1F.rough.smile|rough|$h|gl|26.3|pageSmileDonnie01cede1a|$SM"; echo "r1F.rough.laugh|rough|$h|gl|26.3|laughPeakA62f|$LA"; echo "r1F.rough.laugh.ss|rough|$h|ss|26.3|laughPeakA62f|$LA"
  echo "r1F.rough.hold|rough|$h|gl|26.3|laughHold_k60|$HO"; echo "r1F.rough.mid|rough|$h|gl|26.3|laughMidwayHoldAndPeak|$MI"; } >> $J
bash $S/stills_by_jobs.sh $J $W 4643; echo "stills exit $?" >> $G
n=r1F.rough.laugh.front
xvfb-run -a node $D/ring_still.mjs --root /tmp/w/j2 --tier rough --head $h --place -0.2097,1.2973,0.6336 --aim 0.80525,1.2574,0.03177 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --face laughPeakA62f --shapes "$LA" --drawer gl --port 4643 --out $W/$n.png > $W/$n.log 2>&1 < /dev/null
echo "$n exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G
echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G
