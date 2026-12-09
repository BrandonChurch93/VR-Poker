#!/bin/bash
# trial_f1_build_fit_stills.sh (trial f1, B4789 (3); its bars stand in trial_f1_bars_written_before_the_first_draw.json): builds the trial's
# files outside the tree, fits them as the join fits, and draws the stills its bars read. Nothing is landed, nothing is named.
#   f1o rough: the carried trial e1d (/dev/shm/t/e1d.rough.glb, 230a6363) with the slit's end OPENED AGAIN as on the standing rough: the rows of
#              the triangles drawn in reader y1's two boxes (print 7275fd418) and their twins take the standing rough's rest place and normal.
#   f1a, f1b:  the lower lip's skin lower at mouthLowerDownLeft and mouthLowerDownRight, 3.0 mm and 1.5 mm: film over the standing film
#              (/dev/shm/t/w7.film.glb, ecafd11e), rough over f1o.
# Files to /dev/shm/t and /dev/shm/f, stills to /dev/shm/rr3/w, a line a step to /dev/shm/g/trial_f1_build.txt.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; T=/dev/shm/t; G=/dev/shm/g/trial_f1_build.txt; : > $G
python3 -B $S/rows_take_another_files_rest_place_and_normal.py --base $T/e1d.rough.glb --from $T/w7.rough.glb --rows 436,378,413,475,553,597,512,6620,554,595,6592,515,6492,6623,438,6632,6574 --twins --out $T/f1o.rough.glb --report $T/f1o.rough.written.json >> $G 2>&1 || exit 1
for v in a:3.0 b:1.5; do k=f1${v%%:*}; mm=${v#*:}
  python3 -B $S/lower_lip_skin_lower_at_the_laughs_shapes.py --in $T/w7.film.glb --out $T/$k.film.glb --mm $mm --report $T/$k.film.written.json >> $G 2>&1 || exit 1
  python3 -B $S/lower_lip_skin_lower_at_the_laughs_shapes.py --in $T/f1o.rough.glb --out $T/$k.rough.glb --mm $mm --report $T/$k.rough.written.json >> $G 2>&1 || exit 1
done; rm -rf $S/__pycache__ $D/__pycache__
for k in f1o f1a f1b; do bash $S/fit_a_trial_rough.sh $k >> $G 2>&1 || exit 1; done
for k in f1a f1b; do bash $S/fit_a_trial_film.sh $k >> $G 2>&1 || exit 1; done
bash $S/stills_by_jobs.sh $S/trial_f1_stills.jobs.txt /dev/shm/rr3/w 4643; echo "stills exit $?" >> $G
