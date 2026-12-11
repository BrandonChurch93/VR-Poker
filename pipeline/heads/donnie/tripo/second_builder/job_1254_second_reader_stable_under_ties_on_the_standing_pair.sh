#!/bin/bash
# job 1254 (second builder; B6221 (1)): the second reader, stable under ties, BESIDE the sent reader, on the standing pair alone
# (rough 0ede6f9a, film ecafd11e). It reads; it writes no head file; the sent reader is not changed; no bar reworded; no written count replaced.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b54; mkdir -p $G; L=$G/job_1254.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $L
python3 -B brandons_file_against_a_head_by_part_stable_under_ties.py --his /tmp/tripo/his.inframe.glb --head standing_rough=/dev/shm/t/w7.rough.glb --head standing_film=/dev/shm/t/w7.film.glb --shuffle-seed 1 --sent-report brandons_file_against_a_head_by_part_standing_film_and_rough.json --says "Dec 11, job 1254: the second reader, stable under ties, beside the sent reader, on the standing rough 0ede6f9a and the standing film ecafd11e; each read as in the file and with rows and triangles shuffled in memory; no file written; it judges nothing" --report $G/second_reader_stable_under_ties_standing_pair.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L; grep -E '^standing' $G/count.log | cut -c1-420 >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
