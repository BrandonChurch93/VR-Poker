#!/bin/bash
# trial e1 (B5072's one proposal), PRINTS ALONE: the film's cheekSquintRight at the lower lid of eyeball_R scaled by k 0.9, 0.8,
# 0.7, 0.6 (whole 24, reach 32, under 3), each from the standing film ecafd11e into /dev/shm/e1; then the eye's opening from the
# seat at the laugh's peak on all of them. Scratch; no file of the repo is written.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; E=/dev/shm/e1; cd $D || exit 1; G=""
for k in 0.9 0.8 0.7 0.6; do n=k${k/./}
  python3 -B $S/trial_e1_film_lower_lid_cheek_squint_scaled.py --in /dev/shm/t/w7.film.glb --out $E/e1_$n.film.glb --k $k --poses $S/trial_e1_poses.json --report $E/trial_e1_print_$n.json >> $E/prints.txt 2>&1; echo "$n exit $?" >> $E/log.txt; G="$G --glb e1_$n=$E/e1_$n.film.glb"
done
python3 -B $S/eye_opening_from_the_seat_by_shape.py --record /dev/shm/rr3/ws/w7S.film.laugh.png.record.json --glb standing=/dev/shm/t/w7.film.glb $G --out $E/trial_e1_eye_opening_laugh_26_3_four_settings.json > $E/eye.txt 2>&1; echo "eye exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $E/log.txt
rm -rf $D/__pycache__ $S/__pycache__
