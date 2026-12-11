#!/bin/bash
# job 1247 (second builder; B6186 (5), on paper alone; the risk I named: x5's factors were chosen from counts on the line's own four reads):
# COUNTS IN MEMORY of x5, x2 and QH6 (all at 0.5) on TWO READS THEY WERE NOT CHOSEN ON: the seat's record o2S.film.open with its camera's
# fovDeg alone set to 18.6 and to 37.2 (copies made here on /dev/shm; the seat, the aim and the head's place as recorded), and each mirrored.
# These two reads are NOT the line's and are in no bar. No head file written; the closed QH6 file is NOT read; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b47; mkdir -p $G; L=$G/job_1247.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; P=qh4/hairline_qh4_float32.json
python3 -B - <<'PY'
import json
for fov, n in ((18.6, 'fov_18p6'), (37.2, 'fov_37p2')):
    R = json.load(open('/dev/shm/rr3/st/o2S.film.open.png.record.json')); R['camera']['fovDeg'] = fov; R['madeBy'] = 'job 1247: o2S.film.open.png.record.json with camera.fovDeg alone set to %s; no still was drawn at it' % fov
    json.dump(R, open('/dev/shm/g/b47/o2S.film.open.%s.made.record.json' % n, 'w'))
PY
R="--rule x5=2509:0,3909:0,4124:0,4134:0,4179:0.3,4222:0.25,2550:0.25,4247:1 --rule x2=2509:0,3909:0,4124:0,4134:0,4179:0.25,4222:0.25,2550:0.25,4247:1 --rule all_0p5_QH6=2509:0.5,3909:0.5,4124:0.5,4134:0.5,4179:0.5,4222:0.5,2550:0.5,4247:0.5"
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $L
python3 -B hairline_a_records_places_with_a_factor_for_each_named_place_against_the_line_and_the_five_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P $R --record $G/o2S.film.open.fov_18p6.made.record.json --record $G/o2S.film.open.fov_37p2.made.record.json --says "x5, x2 and QH6 on two reads they were not chosen on (fov 18.6 and 37.2 from the same seat, and mirrored); these reads are not the line's and are in no bar; the bars red printed here are by THESE reads and are not the hairline's bars" --out $G/hairline_x5_on_two_reads_it_was_not_chosen_on.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L; grep '^SUMMARY' $G/count.log >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
