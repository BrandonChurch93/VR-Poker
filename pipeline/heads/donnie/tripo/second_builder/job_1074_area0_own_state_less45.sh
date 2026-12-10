#!/bin/bash
# After B5822 (2): the page's own seat state; a scratch copy without the 45 triangles all four reads name. Scratch stills (gl), not a proof.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b4; W=/dev/shm/rr3/a0; L=$G/a0own45.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
B=$G/triangles_of_area_0_at_rest_what_stands_behind_their_px
cd $S && python3 -B rough_scratch_copy_with_named_triangles_drawing_nothing.py --in /dev/shm/t/w7.rough.glb --json ${B}_standing_rough.json --json ${B}_at_0p9_standing_rough.json --json ${B}_by_weight_standing_rough.json --json ${B}_at_the_pages_own_seat_state_standing_rough.json --out /dev/shm/sh/a0/rough.less45.glb > $G/a0.less45.json 2>> $L
say "copy $(sha256sum /dev/shm/sh/a0/rough.less45.glb | cut -c1-8) triangles $(python3 -c "import json;print(json.load(open('$G/a0.less45.json'))['trianglesMadeToDrawNothing'])")"
J=$G/a0jobs.own45.txt; : > $J
echo "own.less45.13|rough|/dev/shm/sh/a0/rough.less45.glb|gl|13.3||" >> $J; echo "own.less45.26|rough|/dev/shm/sh/a0/rough.less45.glb|gl|26.3||" >> $J
rm -f $W/done.txt; ROOT=/tmp/w/j2 bash $S/stills_by_jobs_2.sh $J $W 4641
cat $W/done.txt >> $L; say "j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
cd $S && python3 -B stills_px_that_differ_with_their_places.py --split 777 --pair own26less45=$W/own.with.26.png,$W/own.less45.26.png --says "the page's own seat state; 26.3, gl, rough 0ede6f9a against the copy without the 45" --out $G/a0.own45.px26.json >> $L 2>&1
python3 -B stills_px_that_differ_with_their_places.py --split 754 --pair own13less45=$W/own.with.13.png,$W/own.less45.13.png --says "the page's own seat state; 13.3, gl, rough 0ede6f9a against the copy without the 45" --out $G/a0.own45.px13.json >> $L 2>&1
rm -rf $D/__pycache__ $S/__pycache__; say done
