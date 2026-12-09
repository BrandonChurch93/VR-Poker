#!/bin/bash
# lip_lights_changed_stills_print_2.sh (behind B4789 (3)): as lip_lights_changed_stills_print.sh, for the four lights that cast no shadow
# (jobs_lip_lights_changed_film_2.txt): each held not seen alone, the standing film at rest and at the laugh; then the rows' print.
# Nothing is written into the tree: stills to /dev/shm/rr3/w, the prints to /dev/shm/g.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; G=/dev/shm/g
bash $S/stills_lights_changed_by_jobs.sh $S/jobs_lip_lights_changed_film_2.txt $W 4643
for f in rest laugh; do n=filmRestLit; [ $f = laugh ] && n=filmLaughLit; X=(); for k in man-fill-donnie neon fill lamp-bounce; do X+=(--still no-$k=$W/lc.film.$f.no-$k.png); done
  python3 -B $S/lip_rows_lum_on_stills.py --lum $G/lower_lip_lum_by_y.json --name $n --still lit=$W/w7F.film.$f.png "${X[@]}" --trace /tmp/rr/lip/w7.film.$f.json \
    --says "the standing film (ecafd11e, fitted 2da45963), gl, setCamera 26.3 from the seat; face: $f" --out $G/lip_rows_lum_on_stills_2.film.$f.json > $G/lip_rows_lum_on_stills_2.film.$f.txt 2>&1; echo "$f print 2 exit $?" >> $W/done.txt
done; rm -rf $S/__pycache__
