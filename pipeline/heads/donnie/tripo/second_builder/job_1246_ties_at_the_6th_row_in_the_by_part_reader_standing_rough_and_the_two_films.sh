#!/bin/bash
# job 1246 (second builder; my own list: a reader behind sent numbers holds an UNKNOWN): ties at the 6th row in
# brandons_file_against_a_head_by_part.py, by ties_at_the_6th_row_in_his_points_to_ours_by_part.py: (1) the standing rough alone; (2) the
# standing film and the scratch film a4ed93f6 (rows differ in the ears' rule alone), each alone and the two beside each other. The closed
# QH6 file is NOT read. A read on the scratch film calls nothing MET and places nothing. No head file written; nothing named or placed.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b46; T=/dev/shm/t; mkdir -p $G; L=$G/job_1246.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum $T/w7.rough.glb | cut -c1-8) film $(sha256sum $T/w7.film.glb | cut -c1-8) scratch film $(sha256sum $T/rhf6.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $L
python3 -B ties_at_the_6th_row_in_his_points_to_ours_by_part.py --his /tmp/tripo/his.inframe.glb --head standing_rough=$T/w7.rough.glb --says "the reader's ties on the standing rough alone" --report $G/ties_standing_rough.json > $G/ties_standing_rough.log 2>&1; echo "rough exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
python3 -B ties_at_the_6th_row_in_his_points_to_ours_by_part.py --his /tmp/tripo/his.inframe.glb --head standing_film=$T/w7.film.glb --head scratch_film=$T/rhf6.film.glb --says "the reader's ties on the standing film and on the scratch film a4ed93f6, and the two beside each other; a read on the scratch film calls nothing MET and places nothing" --report $G/ties_the_two_films.json > $G/ties_the_two_films.log 2>&1; echo "films exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L
cat $G/ties_standing_rough.log $G/ties_the_two_films.log | cut -c1-400 >> $L
rm -rf __pycache__
