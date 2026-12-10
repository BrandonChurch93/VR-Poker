#!/bin/bash
# job 1139 (second builder; my own list, the rough hairline): which places moved by rule QH bring the mirrored seat's px of ours nearer over 3 mm,
# and ONE forecast (rule QH2: those places' moves set to 0, the holds again) against the five bars of 4:12 AM, not moved. Words pushed before
# this job. A count in memory alone on the standing rough 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; mkdir -p /dev/shm/g/b23
cd $S
python3 -B hairline_held_move_by_places_from_the_mirrored_seat.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: which places moved by rule QH bring the mirrored seat's px, and one forecast (rule QH2); a count in memory alone; the standing rough 0ede6f9a; the bars are those of 4:12 AM, not moved; no build" --out /dev/shm/g/b23/hairline_held_move_by_places_from_the_mirrored_seat_standing_rough.json > /dev/shm/g/b23/hairline_by_places.log 2>&1
echo "exit $?" >> /dev/shm/g/b23/hairline_by_places.log
rm -rf __pycache__
