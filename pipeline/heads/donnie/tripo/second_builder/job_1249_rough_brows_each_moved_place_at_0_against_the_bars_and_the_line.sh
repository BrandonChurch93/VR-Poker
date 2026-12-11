#!/bin/bash
# job 1249 (second builder; own list, line 2's cheapest step, said to the lead at 6:04 and 6:22 AM): COUNTS IN MEMORY on the standing
# rough 0ede6f9a: base rule N at share 1.0 held to 3.00 mm; then each of its moved places at 0, the rest as the base; beside bars 1, 2, 3, 4,
# 6 (counted lines) and the line over 1 mm. No head file written; no build; no bar moved; bars 5 and 7 and the px over 8 are not read.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b49; mkdir -p $G; L=$G/job_1249.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $L
python3 -B brow_a_factor_for_each_moved_place_against_bars_2_3_4_6_and_the_line_over_1_mm.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --base N:1.0 --cap 3.0 --each-at 0 --says "Dec 11, job 1249: counts in memory on the standing rough 0ede6f9a; base rule N at share 1.0 held to 3.00 mm; each moved place at 0, the rest as the base; no head file written; no build; no bar moved" --out $G/rough_brows_each_moved_place_at_0.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L; grep -c '^SUMMARY' $G/count.log >> $L; tail -1 $G/count.log >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
