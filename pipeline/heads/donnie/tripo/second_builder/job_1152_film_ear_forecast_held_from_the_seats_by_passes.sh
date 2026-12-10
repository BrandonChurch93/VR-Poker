#!/bin/bash
# job 1152 (second builder; my own list, the film ears): ONE forecast by counts, rule RHF3 (rule RHF, cap 1.00 mm, then passes: the moves of
# the places that bring a seat cell over its standing count multiplied by 0.75, the holds again, at most 16 passes), against the five bars of
# 4:20 AM, not moved. Words pushed before this job. A count in memory alone on the standing film ecafd11e; no head file written; no film byte
# changes; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b30; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/ear_rhf3.log
python3 -B ear_held_move_held_from_the_seats_by_passes_on_a_tier.py --cap 1.00 --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 16 --says "the film ears: ONE forecast by counts, rule RHF3; a count in memory, no head file written, no film byte changes" --out $G/ear_rhf3.json >> $G/ear_rhf3.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/ear_rhf3.log
rm -rf __pycache__
