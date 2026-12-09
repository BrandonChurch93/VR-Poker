#!/bin/bash
# lip_lights_changed_stills_print.sh (behind B4789 (3)): the standing film at rest and at the laugh with the lights changed one at a time
# (jobs_lip_lights_changed_film.txt), then lip_rows_lum_on_stills.py's print of the lower lip's rows on each beside the lit still.
# Nothing is written into the tree: stills to /dev/shm/rr3/w, the prints to /dev/shm/g.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/dev/shm/rr3/w; G=/dev/shm/g
bash $S/stills_lights_changed_by_jobs.sh $S/jobs_lip_lights_changed_film.txt $W 4643
for f in rest laugh; do n=filmRestLit; [ $f = laugh ] && n=filmLaughLit
  python3 -B $S/lip_rows_lum_on_stills.py --lum $G/lower_lip_lum_by_y.json --name $n --still lit=$W/w7F.film.$f.png --still noShadows=$W/lc.film.$f.noshadows.png --still noTopLight=$W/lc.film.$f.notop.png --still noLamp=$W/lc.film.$f.nolamp.png --trace /tmp/rr/lip/w7.film.$f.json \
    --says "the standing film (ecafd11e, fitted 2da45963), gl, setCamera 26.3 from the seat; face: $f" --out $G/lip_rows_lum_on_stills.film.$f.json > $G/lip_rows_lum_on_stills.film.$f.txt 2>&1; echo "$f print exit $?" >> $W/done.txt
done; rm -rf $S/__pycache__
