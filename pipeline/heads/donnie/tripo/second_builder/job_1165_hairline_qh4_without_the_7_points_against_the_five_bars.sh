#!/bin/bash
# job 1165 (second builder; my own list, the rough hairline): A COUNT IN MEMORY: QH4's moved places without the 7 points of job 1163's list
# (and the points that share their places), against the five bars of 4:12 AM as they stand. Words pushed before this job.
# On the standing rough 0ede6f9a; no head file written; no build; no bar moved; no rule worded here.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_without_7.log
python3 -B hairline_a_records_places_without_some_points_against_the_five_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_float32.json --without 2550,2578,3894,3905,4124,4179,4222 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: QH4's moved places without the 7 points of job 1163's list, counted against the five bars; a count in memory, no head file written" --out $G/hairline_without_7.json >> $G/hairline_without_7.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_without_7.log
rm -rf __pycache__
