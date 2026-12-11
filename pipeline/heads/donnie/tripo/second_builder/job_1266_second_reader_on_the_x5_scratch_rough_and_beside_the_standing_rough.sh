#!/bin/bash
# job 1266 (second builder; B6221 (1), B6233 (1) and (3)): the second reader, stable under ties, on the x5 SCRATCH rough alone
# (/dev/shm/t/x5.rough.glb, a8b7eb27, in no commit, named and offered to no one), then its values beside the standing
# rough's of job 1265, by rule and part. The question it counts: of the 15 values of the lids and the ears that the sent
# reader read otherwise on x5 than on the standing rough (job 1257), how many differ by the rule that holds ties steady.
# It reads; it writes no head file; no reader is changed; no bar reworded; no written count replaced.
# A read on a scratch file: it calls nothing MET and places nothing.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b1266; mkdir -p $G; L=$G/job_1266.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB x5 $(sha256sum /dev/shm/t/x5.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8); main $(git rev-parse HEAD | cut -c1-9), $(git status --short | wc -l) files differing" > $L
python3 -B brandons_file_against_a_head_by_part_stable_under_ties.py --his /tmp/tripo/his.inframe.glb --head x5_scratch_rough=/dev/shm/t/x5.rough.glb --shuffle-seed 1 --sent-report qh4/x5_brandons_file_against_a_head_by_part.json --says "Dec 11, job 1266: the second reader, stable under ties, beside the sent reader, on the x5 scratch rough a8b7eb27 alone; read as in the file and with rows and triangles shuffled in memory; no file written; a read on a scratch file; it judges nothing" --report $G/second_reader_stable_under_ties_x5_scratch_rough.json > $G/count.log 2>&1
echo "reader exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L; grep -E '^x5' $G/count.log | cut -c1-420 >> $L
python3 -B second_reader_two_heads_values_that_differ_by_rule_and_part.py reader_ties/second_reader_stable_under_ties_standing_rough.job_1265.json $G/second_reader_stable_under_ties_x5_scratch_rough.json --out $G/second_reader_standing_rough_beside_x5_by_rule_and_part.json > $G/beside.log 2>&1
echo "beside exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; grep -E 'values that differ between' $G/beside.log | cut -c1-330 >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
