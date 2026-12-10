#!/bin/bash
# job 1156 (second builder; my own list, the rough hairline): ONE forecast by counts, rule QH4 (rule QH3, then further passes, at most 8, until
# each seat cell has more room under its standing count than it has px within 0.01 mm outside its 3 mm line), against the five bars of 4:12 AM,
# not moved. Words pushed before this job. A count in memory alone on the standing rough 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b34; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh4.log
python3 -B hairline_held_move_held_from_the_seats_by_passes_until_each_cell_has_room.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 16 --further 8 --says "the rough hairline: ONE forecast by counts, rule QH4; a count in memory, no head file written" --out $G/hairline_qh4.json >> $G/hairline_qh4.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh4.log
rm -rf __pycache__
