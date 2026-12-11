#!/bin/bash
# job 1170 (second builder; my own list, the rough hairline): A COUNT IN MEMORY: QH4's moved places with the moves of the 7 points of job
# 1163's list multiplied by 0.75, by 0.5 and by 0.25 (one count a factor), the places held as a float32 file holds them, against the five
# bars of 4:12 AM as they stand. Words pushed before this job. On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_7_shortened.log
python3 -B hairline_a_records_places_with_some_points_moves_shortened_against_the_five_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places qh4/hairline_qh4_float32.json --points 2550,2578,3894,3905,4124,4179,4222 --times 0.75,0.5,0.25 --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: QH4's moved places with the moves of the 7 points of job 1163's list shortened, counted against the five bars; a count in memory, no head file written" --out $G/hairline_7_shortened >> $G/hairline_7_shortened.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_7_shortened.log
rm -rf __pycache__
