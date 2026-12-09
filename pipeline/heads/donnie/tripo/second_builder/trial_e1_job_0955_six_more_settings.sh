#!/bin/bash
# trial e1 (B5258 (3): the amount that brings the opening's tallest column at the picture's left eye to the copy's 18), scratch,
# film alone, not placed: k 0.5, 0.4, 0.3, 0.2, 0.1, 0.0 from the standing film ecafd11e into /dev/shm/e1; the tool's prints; the
# eye's opening from the seat (mm); then each one's still at the laugh's peak, 26.3, gl, on /tmp/w/j2, read by
# dark_over_the_opening.py in the row's own boxes. No file of the repo is written.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; E=/dev/shm/e1; W=$E/st; cd $D || exit 1; G=""
FA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
: > $E/st2.jobs.txt; : > $E/prints2.txt
for k in 0.5 0.4 0.3 0.2 0.1 0.0; do n=k${k/./}
  python3 -B $S/trial_e1_film_lower_lid_cheek_squint_scaled.py --in /dev/shm/t/w7.film.glb --out $E/e1_$n.film.glb --k $k --poses $S/trial_e1_poses.json --report $E/trial_e1_print_$n.json >> $E/prints2.txt 2>&1; echo "$n exit $?" >> $E/log2.txt; G="$G --glb e1_$n=$E/e1_$n.film.glb"
  echo "e1.$n.film.laugh.26.3|film|$E/e1_$n.film.glb|gl|26.3|laughPeakA62f|$FA" >> $E/st2.jobs.txt
done
python3 -B $S/eye_opening_from_the_seat_by_shape.py --record /dev/shm/rr3/ws/w7S.film.laugh.png.record.json --glb standing=/dev/shm/t/w7.film.glb $G --out $E/trial_e1_eye_opening_laugh_26_3_six_more_settings.json > $E/eye2.txt 2>&1; echo "eye exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $E/log2.txt
rm -f $W/done.txt; bash $S/stills_by_jobs_2.sh $E/st2.jobs.txt $W 4643; cat $W/done.txt >> $E/log2.txt
for k in 05 04 03 02 01 00; do python3 -B dark_over_the_opening.py --picture $W/e1.k$k.film.laugh.26.3.png --boxes "left=700,378,764,414;right=834,378,916,414" --out $W/k$k.dark.json > /dev/null 2>&1; echo "dark k$k exit $?" >> $E/log2.txt; done
rm -rf $D/__pycache__ $S/__pycache__; echo "all done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $E/log2.txt
