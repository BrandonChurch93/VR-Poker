#!/bin/bash
# the trace of the mouth's box of trial u1's raw film laugh still, then the dark run over the teeth by parts (the base's print: 462 px skin, 198 px lining)
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/u1; cd $D
python3 -B trace_box.py --still $R/u1.film.laugh.png --glb /dev/shm/t/u1.film.glb --box 700,515,885,615 --out $R/tr.u1.film.laugh.json > $R/tr.u1.log 2>&1; echo "trace exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/tr.done.txt
python3 -B dark_run_over_the_teeth_lit_and_unlit.py --trace $R/tr.u1.film.laugh.json --record $R/u1.film.laugh.png.record.json --glb /dev/shm/t/u1.film.glb --out $R/dark_run.u1.json > $R/dark_run.u1.log 2>&1; echo "dark run exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/tr.done.txt
python3 -B upper_lip_under_face_points.py --trace $R/tr.u1.film.laugh.json --glb /dev/shm/t/u1.film.glb --out $R/under_face.u1.json > $R/under_face.u1.log 2>&1; echo "points exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/tr.done.txt
echo done >> $R/tr.done.txt
