#!/bin/bash
# job 1154 (second builder; my own list): the rough ears: ONE forecast by counts, rule RH3 (rule RH, cap 1.50 mm, then at most 16 passes of holds from the seats), against the five bars of 4:26 AM, not moved.
# Words pushed before this job. A count in memory alone on the standing rough 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b32; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/ear_rh3.log
python3 -B ear_held_move_held_from_the_seats_by_passes_on_a_tier.py --cap 1.50 --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 16 --says "the rough ears: ONE forecast by counts, rule RH3; a count in memory, no head file written" --out $G/ear_rh3.json >> $G/ear_rh3.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/ear_rh3.log
rm -rf __pycache__
