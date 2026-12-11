#!/bin/bash
# job 1255 (second builder; B6233 (1), the lead, 6:54 AM MT, Dec 11: "yes, one build job of the rough hairline by x5, on scratch in shared
# memory, words, bars and forecast pushed first"). Words, bars and forecast: ROUGH_HAIRLINE_ONE_BUILD_WORDS_BARS_FORECAST.md, pushed before.
#   0. x5's places as a float32 record, by the record maker as it stands, in three steps from QH4's float32 record: 2509, 3909, 4124, 4134
#      times 0; 4179 times 0.3; 4222 and 2550 times 0.25; 4247 and every other point keep QH4's place bit for bit.
#   1. THE WRITE: that record's places into a scratch copy of the standing rough (0ede6f9a): /dev/shm/t/x5.rough.glb. First without --out
#      (what a write would change), then with it. No file of the repo changes; no film byte changes; nothing is named, offered or laid.
#   2. THE FIVE BARS of 4:12 AM, Dec 10, and the line over 1 mm, read on the written file by the file reader, each tool as it stands.
# It stops under the disk floor (2,000 MB free on /). Records and logs to /dev/shm/g/b55.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b55; T=/dev/shm/t; mkdir -p $G; L=$G/job_1255.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
[ -e $T/x5.rough.glb ] && { echo "not run: $T/x5.rough.glb stands already" > $L; exit 4; }
cd $S; M=hairline_a_float32_records_places_with_some_points_moves_times_a_factor.py; rm -f $G/x5_step_a.json $G/x5_step_b.json $G/hairline_x5_float32.json
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum $T/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) QH4 places $(sha256sum qh4/hairline_qh4_float32.json | cut -c1-8)" > $L
python3 -B $M --in $T/w7.rough.glb --like qh4/hairline_qh4_float32.json --points 2509,3909,4124,4134 --times 0 --out $G/x5_step_a.json --says "x5, step a: QH4 with 2509, 3909, 4124, 4134 times 0; a record, no head file" >> $L 2>&1 || { echo "record a exit $?" >> $L; rm -rf __pycache__; exit 1; }
python3 -B $M --in $T/w7.rough.glb --like $G/x5_step_a.json --points 4179 --times 0.3 --out $G/x5_step_b.json --says "x5, step b: step a with 4179 times 0.3; a record, no head file" >> $L 2>&1 || { echo "record b exit $?" >> $L; rm -rf __pycache__; exit 1; }
python3 -B $M --in $T/w7.rough.glb --like $G/x5_step_b.json --points 4222,2550 --times 0.25 --out $G/hairline_x5_float32.json --says "rule x5 of job 1245 as a float32 record: QH4 with 2509, 3909, 4124, 4134 times 0; 4179 times 0.3; 4222 and 2550 times 0.25; 4247 times 1; a record, no head file" >> $L 2>&1 || { echo "record c exit $?" >> $L; rm -rf __pycache__; exit 1; }
echo "x5 places $(sha256sum $G/hairline_x5_float32.json | cut -c1-8)" >> $L
W=hairline_places_of_a_record_into_a_scratch_copy_of_the_rough.py
python3 -B $W --in $T/w7.rough.glb --places $G/hairline_x5_float32.json >> $L 2>&1 || { echo "dry write exit $?" >> $L; rm -rf __pycache__; exit 1; }
python3 -B $W --in $T/w7.rough.glb --places $G/hairline_x5_float32.json --out $T/x5.rough.glb --record $G/x5.rough.written.json --says "the rough hairline: rule x5's places written into a scratch copy of the standing rough; laid nowhere; named to no one" >> $L 2>&1 || { echo "write exit $?" >> $L; rm -rf __pycache__; exit 1; }
echo "written $(sha256sum $T/x5.rough.glb | cut -c1-8) $(wc -c < $T/x5.rough.glb) B; standing $(wc -c < $T/w7.rough.glb) B" >> $L
python3 -B hairline_five_bars_on_a_written_rough_against_the_standing.py --his /tmp/tripo/his.inframe.glb --in $T/w7.rough.glb --trial $T/x5.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: the five bars read by the file reader on the written scratch file of rule x5; laid nowhere; named to no one" --out $G/hairline_bars_on_x5.json >> $L 2>&1
echo "bars exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
