#!/bin/bash
# job 1243 (second builder; B6176 (5), step 4 of the hairline's page): a read of the scratch rough of rule QH6 (cc88b043, in no commit, laid
# nowhere) beside the standing rough (0ede6f9a): the file's own bars, and every part's values by part by the two by-part readers as they
# stand, then the values that differ between the two heads. No head file written; nothing named, offered or placed.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b43; T=/dev/shm/t; mkdir -p $G; L=$G/job_1243.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB standing $(sha256sum $T/w7.rough.glb | cut -c1-8) trial $(sha256sum $T/qh6.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $L
SAYS="the scratch rough of rule QH6 (cc88b043) beside the standing rough (0ede6f9a); a read; nothing named, offered or placed"
python3 -B head_files_counts_against_the_files_bars.py --file standing=rough,$T/w7.rough.glb --file qh6=rough,$T/qh6.rough.glb --says "$SAYS" --out $G/qh6_files_counts_against_the_files_bars.json >> $L 2>&1; echo "counts exit $?" >> $L
python3 -B head_against_brandons_file_by_part.py --his /tmp/tripo/his.inframe.glb --head standing=$T/w7.rough.glb --head qh6=$T/qh6.rough.glb --says "$SAYS" --out $G/qh6_head_against_brandons_file_by_part.json > $G/qh6_head_against_brandons_file_by_part.log 2>&1; echo "our points to his exit $?" >> $L
python3 -B brandons_file_against_a_head_by_part.py --his /tmp/tripo/his.inframe.glb --head standing=$T/w7.rough.glb --head qh6=$T/qh6.rough.glb --says "$SAYS" --out $G/qh6_brandons_file_against_a_head_by_part.json > $G/qh6_brandons_file_against_a_head_by_part.log 2>&1; echo "his points to ours exit $?" >> $L
python3 -B values_that_differ_between_the_two_heads_of_a_by_part_report.py $G/qh6_head_against_brandons_file_by_part.json $G/qh6_brandons_file_against_a_head_by_part.json --out $G/qh6_values_that_differ_by_part.json >> $L 2>&1; echo "differ exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L
rm -rf __pycache__
