#!/bin/bash
# job 1151 (second builder; my own list, the rough hairline): ONE forecast by counts, rule QH3 (rule QH, then passes: the moves of the places
# that bring a seat cell over its standing count multiplied by 0.75, the holds again, at most 16 passes), against the five bars of 4:12 AM,
# not moved. Words pushed before this job. A count in memory alone on the standing rough 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b29; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh3.log
python3 -B hairline_held_move_held_from_the_seats_by_passes.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 16 --says "the rough hairline: ONE forecast by counts, rule QH3; a count in memory, no head file written" --out $G/hairline_qh3.json >> $G/hairline_qh3.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh3.log
rm -rf __pycache__
