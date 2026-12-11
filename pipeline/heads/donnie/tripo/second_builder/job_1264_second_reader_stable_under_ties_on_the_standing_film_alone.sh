#!/bin/bash
# job 1264 (second builder; B6221 (1), B6233 (3)): the second reader, stable under ties, BESIDE the sent reader, on the
# standing film alone (ecafd11e). The tool of job 1254, not changed. It reads; it writes no head file; the sent reader is not
# changed; no bar is reworded; no count already written is replaced. It judges nothing and calls nothing met.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b1264; mkdir -p $G; L=$G/job_1264.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8); main $(git rev-parse HEAD | cut -c1-9), $(git status --short | wc -l) files differing" > $L
python3 -B brandons_file_against_a_head_by_part_stable_under_ties.py --his /tmp/tripo/his.inframe.glb --head standing_film=/dev/shm/t/w7.film.glb --shuffle-seed 1 --sent-report brandons_file_against_a_head_by_part_standing_film_and_rough.json --says "Dec 11, job 1264: the second reader, stable under ties, beside the sent reader, on the standing film ecafd11e alone; read as in the file and with rows and triangles shuffled in memory; no file written; it judges nothing" --report $G/second_reader_stable_under_ties_standing_film.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L; grep -E '^standing' $G/count.log | cut -c1-420 >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
